#importing required libraries

from flask import Flask, request, render_template, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
from sklearn import metrics 
import warnings
import pickle
import os
import sys
import types
from datetime import date, datetime
from dateutil.parser import parse as date_parse
import json
from pathlib import Path

# Set working directory to the project root
project_root = os.path.dirname(os.path.abspath(__file__))
os.chdir(project_root)

from feature import FeatureExtraction


def _install_sklearn_pickle_compatibility():
    """Provide legacy sklearn module paths required by older pickles."""
    try:
        import sklearn.ensemble._gb as gb_module
    except Exception:
        return

    legacy_module_name = "sklearn.ensemble._gb_losses"
    if legacy_module_name in sys.modules:
        return

    legacy_module = types.ModuleType(legacy_module_name)
    legacy_module.BinomialDeviance = gb_module.HalfBinomialLoss
    legacy_module.MultinomialDeviance = gb_module.HalfMultinomialLoss
    legacy_module.LeastSquaresError = gb_module.HalfSquaredError
    legacy_module.ExponentialLoss = gb_module.ExponentialLoss
    sys.modules[legacy_module_name] = legacy_module


_install_sklearn_pickle_compatibility()

model_path = os.path.join(project_root, "pickle", "model.pkl")
with open(model_path, "rb") as f:
    gbc = pickle.load(f)

# Path to stats file
stats_file = os.path.join(project_root, "scan_stats.json")

def load_stats():
    """Load scan statistics from file."""
    if os.path.exists(stats_file):
        try:
            with open(stats_file, "r") as f:
                return json.load(f)
        except:
            pass
    return {"total_scans": 0, "safe_urls": 0, "flagged_urls": 0, "last_scan_time": "--:--"}

def save_stats(stats):
    """Save scan statistics to file."""
    try:
        with open(stats_file, "w") as f:
            json.dump(stats, f, indent=2)
    except:
        pass

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

def extract_metrics(url, obj):
    """Helper function to extract all metrics for a URL."""
    domain_age = 'Unknown'
    try:
        creation = obj.whois_response.creation_date
        if isinstance(creation, (list, tuple)) and len(creation) > 0:
            creation = creation[0]
        if isinstance(creation, str):
            creation = date_parse(creation)
        if isinstance(creation, datetime):
            today = date.today()
            months = (today.year - creation.year) * 12 + (today.month - creation.month)
            if months < 12:
                domain_age = f"{months} month(s)"
            else:
                years = months // 12
                domain_age = f"{years} year(s)"
    except Exception:
        domain_age = 'Unknown'

    https_status = 'Yes' if obj.urlparse and getattr(obj.urlparse, 'scheme', '').lower() == 'https' else 'No'
    
    try:
        length_score_map = {1: 'Short', 0: 'Medium', -1: 'Long'}
        length_score_val = obj.features[1] if len(obj.features) > 1 else obj.longUrl()
        length_score = length_score_map.get(length_score_val, 'Unknown')
        url_length = len(url)
    except:
        length_score = 'Unknown'
        url_length = len(url)
    
    try:
        keywords_to_check = ['login', 'secure', 'confirm', 'account', 'update', 'signin', 'bank', 'verify', 'billing', 'reset', 'auth']
        found = [k for k in keywords_to_check if k in url.lower()]
        suspicious_keywords = ', '.join(found) if found else 'None'
    except:
        suspicious_keywords = 'None'
    
    try:
        flags_count = sum(1 for v in obj.features if v == -1)
    except:
        flags_count = 0
    
    return {
        "domain_age": domain_age,
        "https_status": https_status,
        "length_score": f"{length_score} ({url_length} chars)",
        "suspicious_keywords": suspicious_keywords,
        "flags_count": int(flags_count)
    }

@app.route("/", methods=["GET", "POST"])
def index():
    # Load current stats
    stats = load_stats()
    
    if request.method == "POST":
        # Safely get the URL from the form, with error handling
        url = request.form.get("url", "").strip()
        
        if not url:
            return render_template("index.html", xx=-1, error="Please enter a valid URL", **stats)
        
        try:
            obj = FeatureExtraction(url)
            x = np.array(obj.getFeaturesList()).reshape(1,30) 

            y_pred = gbc.predict(x)[0]
            y_pro_phishing = gbc.predict_proba(x)[0,0]
            y_pro_non_phishing = gbc.predict_proba(x)[0,1]

            metrics_dict = extract_metrics(url, obj)

            # Update stats
            stats["total_scans"] += 1
            if y_pro_non_phishing >= 0.7:  # Safe URL (70% threshold)
                stats["safe_urls"] += 1
            else:  # Flagged/Phishing URL
                stats["flagged_urls"] += 1
            stats["last_scan_time"] = datetime.now().strftime("%H:%M")
            save_stats(stats)

            return render_template('index.html', xx=round(y_pro_non_phishing, 2), url=url,
                                   domain_age=metrics_dict["domain_age"],
                                   suspicious_keywords=metrics_dict["suspicious_keywords"],
                                   https_status=metrics_dict["https_status"],
                                   length_score=metrics_dict["length_score"],
                                   flags_count=metrics_dict["flags_count"],
                                   total_scans=stats["total_scans"],
                                   safe_urls=stats["safe_urls"],
                                   flagged_urls=stats["flagged_urls"],
                                   last_scan_time=stats["last_scan_time"])
        except Exception as e:
            return render_template("index.html", xx=-1, error=f"Error processing URL: {str(e)}", **stats)
    
    return render_template("index.html", xx=-1, 
                          total_scans=stats["total_scans"],
                          safe_urls=stats["safe_urls"],
                          flagged_urls=stats["flagged_urls"],
                          last_scan_time=stats["last_scan_time"])


@app.route("/api/scan", methods=["POST"])
def api_scan():
    """API endpoint for browser extension and external clients."""
    try:
        data = request.get_json()
        url = data.get("url", "").strip() if data else ""
        
        if not url:
            return jsonify({"error": "URL is required"}), 400
        
        # Load stats
        stats = load_stats()
        
        obj = FeatureExtraction(url)
        x = np.array(obj.getFeaturesList()).reshape(1, 30)
        
        y_pred = gbc.predict(x)[0]
        y_pro_phishing = float(gbc.predict_proba(x)[0, 0])
        y_pro_non_phishing = float(gbc.predict_proba(x)[0, 1])
        
        metrics_dict = extract_metrics(url, obj)
        
        # Update stats
        stats["total_scans"] += 1
        if y_pro_non_phishing >= 0.7:
            stats["safe_urls"] += 1
        else:
            stats["flagged_urls"] += 1
        stats["last_scan_time"] = datetime.now().strftime("%H:%M")
        save_stats(stats)
        
        return jsonify({
            "url": url,
            "safe": bool(y_pro_non_phishing >= 0.7),
            "threat_percentage": round(float((1 - y_pro_non_phishing) * 100), 1),
            "safe_probability": round(float(y_pro_non_phishing), 2),
            "domain_age": metrics_dict["domain_age"],
            "https_status": metrics_dict["https_status"],
            "length_score": metrics_dict["length_score"],
            "suspicious_keywords": metrics_dict["suspicious_keywords"],
            "flags_count": metrics_dict["flags_count"]
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True)
