// Create context menu for right-click on links
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "scanLink",
    title: "Scan with Phishing Detector",
    contexts: ["link", "page"],
  });
});

// Handle context menu click
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "scanLink") {
    const url = info.linkUrl || tab.url;
    // Store URL for popup to retrieve
    chrome.storage.local.set({ contextUrl: url }, () => {
      // Open popup by clicking the action button programmatically
      chrome.action.openPopup();
    });
  }
});

// Handle scan requests from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (!request) {
    sendResponse({ success: false, error: 'No request data' });
    return false;
  }
  
  if (request.action === 'doScan' && request.url) {
    performScan(request.url, sendResponse);
    return true; // Keep channel open for async response
  }
  
  return false;
});

// Helper to call the API and send results to popup
function performScan(url, sendResponse) {
  console.log('background.performScan:', url);
  const API = 'http://127.0.0.1:5000/api/scan';
  
  fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: url })
  })
  .then(response => {
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return response.json();
  })
  .then(data => {
    console.log('background.scanResult:', data);
    sendResponse({ success: true, data: data });
  })
  .catch(err => {
    console.error('background.scanError:', err);
    const errorMsg = err.message || String(err);
    sendResponse({ success: false, error: errorMsg });
  });
}
