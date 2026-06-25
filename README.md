# Phishing URL Detection

ML-powered phishing detection system with Flask web app, REST API, and browser extension. Achieves 97.4% accuracy using Gradient Boosting Classifier with 30 extracted URL features.

---

## 📖 What This Project Does (Simple Explanation)

### The Problem
When you click on a link, how do you know if it's safe or a phishing scam? Phishing websites try to steal your passwords, credit card info, or personal data by pretending to be legitimate sites (like fake bank websites, PayPal, or login pages).

### The Solution
This project uses **Machine Learning** to automatically detect if a URL is safe or dangerous. Think of it like a smart detective that analyzes clues in the URL to predict if it's a scam.

### How It Works (Step by Step)

**Step 1: You Submit a URL**
- Open the web app or browser extension
- Enter any website URL (e.g., `https://paypal-verify-account.com/login`)
- Click "Scan"

**Step 2: Feature Extraction (Finding Clues)**
The system examines 30 different characteristics of the URL:
- **Domain Age**: Is the website brand new? (Scammers often use fresh domains)
- **HTTPS**: Does it have a security certificate?
- **URL Length**: Is the URL suspiciously long?
- **Special Characters**: Does it have `@`, `//`, or lots of `-`?
- **Keywords**: Does it contain words like "verify", "login", "secure", "bank"?
- **Redirects**: Does it redirect you multiple times?

**Step 3: Machine Learning Prediction**
- The trained AI model (Gradient Boosting) looks at all 30 features
- Compares them to patterns learned from 10,000+ known phishing and safe URLs
- Calculates a **threat score** (0-100%)

**Step 4: Show Results**
- ✅ **SAFE** (threat ≤ 30%): "This URL looks legitimate"
- ⚠️ **PHISHING** (threat > 30%): "Warning! This might be a scam"
- Shows detailed analysis: domain age, HTTPS status, suspicious keywords, etc.

### Real-World Example

**Good URL:**
```
URL: https://github.com
✅ SAFE (5% threat)
- Domain age: 15 years
- HTTPS: Yes
- Suspicious keywords: None
- Flags: 0
```

**Bad URL:**
```
URL: https://paypal-verify-account-login.com/secure
⚠️ PHISHING (87% threat)
- Domain age: 2 months
- HTTPS: No
- Suspicious keywords: verify, account, login, secure
- Flags: 15
```

### Three Ways to Use It

1. **Web App**: Open browser → Go to localhost:5000 → Paste URL → Get instant results
2. **Browser Extension**: Right-click any link → "Scan with Phishing Detector" → See threat level
3. **API**: Developers can integrate scanning into their own apps

### Why It's Useful
- **Protects You**: Warns before clicking dangerous links
- **Fast**: Results in 1-2 seconds
- **Smart**: 97.4% accurate (trained on thousands of real phishing examples)
- **Easy**: No technical knowledge needed - just click and scan

### The Technology Behind It
- **Python Flask**: Backend server that processes requests
- **Machine Learning**: Gradient Boosting algorithm (like a smart decision tree)
- **BeautifulSoup**: Scrapes webpage content to analyze
- **Whois Lookup**: Checks domain age and registration info
- **Browser Extension**: Chrome/Edge addon for instant scanning

## 🚀 Quick Start

### Prerequisites
- Python 3.10+ 
- Modern browser (Chrome/Edge for extension)

### Installation & Run

# Create virtual environment (Python 3.10 recommended)
py -3.10 -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Run application
python app.py
```

Access at: `http://127.0.0.1:5000`

### Docker Deployment

```bash
docker build -t phishing-detector .
docker run -d -p 5000:5000 phishing-detector
```

### Browser Extension Setup

1. Ensure Flask server is running
2. Open `chrome://extensions/` (or `edge://extensions/`)
3. Enable **Developer mode**
4. Click **Load unpacked** → Select `extension` folder
5. Extension icon appears in toolbar

**Features:**
- Real-time URL scanning
- Right-click context menu
- Glass morphism UI
- Instant threat analysis

---

## 📁 Project Structure

```
Phishing-URL-Detection/
├── app.py                 # Flask backend
├── feature.py             # ML feature extraction (30 features)
├── pickle/model.pkl       # Trained Gradient Boosting model
├── templates/index.html   # Web interface
├── extension/             # Browser extension (Manifest V3)
├── phishing.csv           # Training dataset
├── requirements.txt       # Dependencies
├── Dockerfile            # Docker configuration
└── README.md
```

---

## 🎯 Features

### Web Application
- URL scanning with detailed analysis
- Statistics dashboard (total scans, safe/flagged URLs)
- Threat percentage visualization
- Security metrics (domain age, HTTPS, suspicious keywords)

### REST API

**Endpoint:** `POST /api/scan`

```bash
curl -X POST http://127.0.0.1:5000/api/scan \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com"}'
```

**Response:**
```json
{
  "url": "https://example.com",
  "safe": true,
  "threat_percentage": 15.3,
  "domain_age": "20 year(s)",
  "https_status": "Yes",
  "suspicious_keywords": "None",
  "flags_count": 2
}
```

**Detection Logic:**
- ✅ **SAFE**: Threat level ≤ 30%
- ⚠️ **PHISHING**: Threat level > 30%

---

## 🧠 ML Model Performance

| Model | Accuracy | F1 Score | Recall | Precision |
|-------|----------|----------|--------|-----------|
| **Gradient Boosting** | **97.4%** | 97.7% | 99.4% | 98.6% |
| CatBoost | 97.2% | 97.5% | 99.4% | 98.9% |
| XGBoost | 96.9% | 97.3% | 99.3% | 98.4% |
| Random Forest | 96.7% | 97.1% | 99.3% | 99.0% |
| SVM | 96.4% | 96.8% | 98.0% | 96.5% |

---

## 📊 Feature Extraction

**30 features extracted per URL:**

**Domain Features (10):**
- Domain age, DNS record, HTTPS status
- URL shortening detection
- Domain registration length

**URL Structure (12):**
- URL length, special character count
- @ symbol, redirect count
- Suspicious prefixes/suffixes

**Content Features (8):**
- Phishing keywords (login, verify, account, bank, etc.)
- Anchor URLs, external objects
- Form submission detection

**Key Indicators:**
- HTTPS presence
- Domain age < 6 months
- Suspicious keywords in URL
- Excessive redirects (> 2)
- Special characters (@, //, -)

---

## 🛠️ Technologies

- **Backend:** Flask 2.0.2, Python 3.10+
- **ML:** scikit-learn (Gradient Boosting), NumPy, Pandas
- **Frontend:** Tailwind CSS, Vanilla JavaScript
- **Extension:** Manifest V3, Chrome Extension API
- **Deployment:** Docker, Gunicorn
- **Web Scraping:** BeautifulSoup4, Requests
- **Domain Analysis:** python-whois

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Module Not Found
```bash
pip install -r requirements.txt --force-reinstall
```

### Extension Not Working
- Ensure Flask server is running on `http://127.0.0.1:5000`
- Check browser console (F12) for errors
- Reload extension in `chrome://extensions/`

---

## 📝 License

This project is open source and available under the MIT License.

## 👤 Author

**Vaibhav Bichave**
- GitHub: [@vaibhavbichave](https://github.com/vaibhavbichave)

---

## 🎓 Acknowledgments

Built using machine learning techniques for cybersecurity. Dataset sourced from publicly available phishing URL databases. Model trained on 10,000+ URLs with balanced safe/phishing samples.
