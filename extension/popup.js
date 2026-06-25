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
  const url = elements.urlInput.value.trim();
  if (!url) {
    showError("Please enter a valid URL");
    return;
  }
  scanUrl(url);
});

// Enter key in input
elements.urlInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    elements.scanBtn.click();
  }
});

function scanUrl(url) {
  chrome.storage.local.set({ lastUrl: url });

  // Ask the background script to perform the fetch (avoids CORS/problems with popup)
  chrome.runtime.sendMessage({ action: 'doScan', url }, (response) => {
    if (!response) {
      showError('No response from background script');
      return;
    }
    if (response.success) {
      displayResult(response.data);
    } else {
      showError(response.error || 'Scan failed');
    }
  });
}

function displayResult(data) {
  const isSafe = data.safe;
  const threatPct = data.threat_percentage;
  const safePct = 100 - threatPct; // Calculate safe percentage

  // Set badge
  if (isSafe) {
    elements.resultBadge.textContent = "✅ SAFE";
    elements.resultBadge.className =
      "px-4 py-2 rounded-full font-bold text-sm text-white bg-green-500 shadow-lg";
  } else {
    elements.resultBadge.textContent = "⚠️ PHISHING";
    elements.resultBadge.className =
      "px-4 py-2 rounded-full font-bold text-sm text-white bg-red-500 shadow-lg";
  }

  // Set URL
  elements.scannedUrl.textContent = data.url;

  // Set threat meter - show safe percentage for safe URLs, threat percentage for phishing
  if (isSafe) {
    elements.threatPercent.textContent = `${safePct.toFixed(1)}%`;
    elements.threatBar.style.width = `${safePct}%`;
  } else {
    elements.threatPercent.textContent = `${threatPct}%`;
    elements.threatBar.style.width = `${threatPct}%`;
  }
  
  // Change bar color based on threat level
  if (threatPct < 30) {
    elements.threatBar.className = "h-4 bg-gradient-to-r from-green-400 to-green-600 transition-all duration-500 rounded-full";
  } else if (threatPct < 60) {
    elements.threatBar.className = "h-4 bg-gradient-to-r from-yellow-400 to-orange-500 transition-all duration-500 rounded-full";
  } else {
    elements.threatBar.className = "h-4 bg-gradient-to-r from-red-400 to-red-600 transition-all duration-500 rounded-full";
  }

  // Set status text
  elements.statusText.textContent = isSafe ? "No Threats Detected" : "Threat Detected";
  elements.statusText.className = isSafe ? "text-xs font-bold text-white" : "text-xs font-bold text-white";

  // Set metrics
  elements.metricAge.textContent = data.domain_age || "--";
  elements.metricHttps.textContent = data.https_status || "--";
  elements.metricLength.textContent = data.length_score || "--";
  elements.metricFlags.textContent = data.flags_count || "--";
  elements.keywords.textContent = data.suspicious_keywords || "None";

  hideAll();
  elements.resultSection.classList.remove("hidden");
}

function showError(message) {
  hideAll();
  elements.errorText.textContent = message;
  elements.errorSection.classList.remove("hidden");
}

function hideAll() {
  elements.inputSection.classList.add("hidden");
  elements.resultSection.classList.add("hidden");
  elements.errorSection.classList.add("hidden");
}

// Show input initially
elements.inputSection.classList.remove("hidden");

// Check for URL from context menu on popup open
chrome.storage.local.get("contextUrl", (data) => {
  if (data.contextUrl) {
    elements.urlInput.value = data.contextUrl;
    // Clear it so it doesn't persist
    chrome.storage.local.remove("contextUrl");
    // Auto-scan the URL
    scanUrl(data.contextUrl);
  }
});
