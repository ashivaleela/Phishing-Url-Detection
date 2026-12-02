const API_ENDPOINT = "http://127.0.0.1:5000/api/scan";

const elements = {
  urlInput: document.getElementById("urlInput"),
  scanBtn: document.getElementById("scanBtn"),
  inputSection: document.getElementById("inputSection"),
  resultSection: document.getElementById("resultSection"),
  errorSection: document.getElementById("errorSection"),
  resultBadge: document.getElementById("resultBadge"),
  scannedUrl: document.getElementById("scannedUrl"),
  threatPercent: document.getElementById("threatPercent"),
  threatBar: document.getElementById("threatBar"),
  statusText: document.getElementById("statusText"),
  metricAge: document.getElementById("metricAge"),
  metricHttps: document.getElementById("metricHttps"),
  metricLength: document.getElementById("metricLength"),
  metricFlags: document.getElementById("metricFlags"),
  keywords: document.getElementById("keywords"),
  errorText: document.getElementById("errorText"),
};

// Load last scanned URL from storage
chrome.storage.local.get("lastUrl", (data) => {
  if (data.lastUrl) {
    elements.urlInput.value = data.lastUrl;
  }
});

// Scan button click
elements.scanBtn.addEventListener("click", () => {
  let url = elements.urlInput.value.trim();
  if (!url) {
    showError("Please enter a valid URL");
    return;
  }
  if (!/^https?:\/\//i.test(url)) {
    url = "http://" + url;
    elements.urlInput.value = url;
  }
  scanUrl(url);
});

// Enter key in input
elements.urlInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    elements.scanBtn.click();
  }
});

async function scanUrl(url) {
  chrome.storage.local.set({ lastUrl: url });
  setLoading(true);
  hideOutput();

  try {
    const response = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || `Server error (${response.status})`);
    }
    displayResult(data);
  } catch (err) {
    const msg =
      err.message === "Failed to fetch"
        ? "Cannot connect to Flask server at http://127.0.0.1:5000. Make sure app.py is running."
        : err.message;
    showError(msg);
  } finally {
    setLoading(false);
  }
}

function setLoading(isLoading) {
  elements.scanBtn.disabled = isLoading;
  elements.scanBtn.innerHTML = isLoading
    ? '<span class="loader"></span> Scanning...'
    : "🔍 Scan URL";
}

function displayResult(data) {
  const isSafe = data.safe;
  const threatPct = data.threat_percentage;
  const safePct = 100 - threatPct;

  if (isSafe) {
    elements.resultBadge.textContent = "✅ SAFE";
    elements.resultBadge.className =
      "px-4 py-2 rounded-full font-bold text-sm text-white bg-green-500 shadow-lg";
    elements.threatPercent.textContent = `${safePct.toFixed(1)}%`;
    elements.threatBar.style.width = `${safePct}%`;
  } else {
    elements.resultBadge.textContent = "⚠️ PHISHING";
    elements.resultBadge.className =
      "px-4 py-2 rounded-full font-bold text-sm text-white bg-red-500 shadow-lg";
    elements.threatPercent.textContent = `${threatPct}%`;
    elements.threatBar.style.width = `${threatPct}%`;
  }

  elements.scannedUrl.textContent = data.url;

  if (threatPct < 30) {
    elements.threatBar.className =
      "h-4 bg-gradient-to-r from-green-400 to-green-600 transition-all duration-500 rounded-full";
  } else if (threatPct < 60) {
    elements.threatBar.className =
      "h-4 bg-gradient-to-r from-yellow-400 to-orange-500 transition-all duration-500 rounded-full";
  } else {
    elements.threatBar.className =
      "h-4 bg-gradient-to-r from-red-400 to-red-600 transition-all duration-500 rounded-full";
  }

  elements.statusText.textContent = isSafe ? "No Threats Detected" : "Threat Detected";
  elements.metricAge.textContent = data.domain_age ?? "--";
  elements.metricHttps.textContent = data.https_status ?? "--";
  elements.metricLength.textContent = data.length_score ?? "--";
  elements.metricFlags.textContent = data.flags_count ?? "--";
  elements.keywords.textContent = data.suspicious_keywords || "None";

  hideOutput();
  elements.resultSection.classList.remove("hidden");
}

function showError(message) {
  hideOutput();
  elements.errorText.textContent = message;
  elements.errorSection.classList.remove("hidden");
}

function hideOutput() {
  elements.resultSection.classList.add("hidden");
  elements.errorSection.classList.add("hidden");
}

// Check for URL from context menu on popup open
chrome.storage.local.get("contextUrl", (data) => {
  if (data.contextUrl) {
    elements.urlInput.value = data.contextUrl;
    chrome.storage.local.remove("contextUrl");
    scanUrl(data.contextUrl);
  }
});