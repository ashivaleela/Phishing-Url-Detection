chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "scanLink",
    title: "Scan with Phishing Detector",
    contexts: ["link", "page"],
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "scanLink") {
    const url = info.linkUrl || (tab && tab.url);
    if (!url) return;

    chrome.storage.local.set({ contextUrl: url }, () => {
      chrome.action.openPopup().catch(() => {
        chrome.windows.create({
          url: chrome.runtime.getURL("popup.html"),
          type: "popup",
          width: 470,
          height: 640,
        });
      });
    });
  }
});