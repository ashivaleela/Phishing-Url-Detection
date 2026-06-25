# Phishing URL Detector Browser Extension

A Chrome/Edge browser extension for real-time phishing URL detection using machine learning.

## Features

✅ **Right-click context menu** — Scan any link instantly  
✅ **Popup UI** — Quick results with threat analysis  
✅ **Real metrics** — Domain age, HTTPS status, suspicious keywords, flags  
✅ **Neon UI** — Modern futuristic design matching the web app  
✅ **Local scanning** — Connects to your Flask backend on http://127.0.0.1:5000

## Installation

### Prerequisites
1. Flask server must be **running** on `http://127.0.0.1:5000`
   - From project directory: `venv\Scripts\activate` then `python app.py`
   
2. Browser: **Chrome**, **Edge**, or **Brave** (any Chromium-based browser)

### Steps

**Chrome / Edge:**
1. Open `chrome://extensions/` (or `edge://extensions/`)
2. Turn ON **"Developer mode"** (top-right toggle)
3. Click **"Load unpacked"**
4. Navigate to and select the `extension` folder in this project
5. The extension should appear with a purple shield icon 🛡️

**That's it!**

## Usage

### Method 1: Popup Input
1. Click the shield icon 🛡️ in your toolbar
2. Paste a URL in the input field
3. Click "Scan URL"
4. View results instantly

### Method 2: Right-click Context Menu
1. Right-click on any link or webpage
2. Select **"Scan URL with Phishing Detector"**
3. Results appear in the popup

### Method 3: Direct Link
1. Right-click a link
2. Select **"Scan URL with Phishing Detector"**
3. The URL is automatically pre-filled and scanned

## Results Display

The popup shows:
- **SAFE / PHISHING badge** with threat percentage
- **Threat meter** (visual threat level)
- **Domain Age** — How long the domain has existed
- **HTTPS Status** — Whether the site uses HTTPS
- **URL Length** — Short/Medium/Long classification
- **Flags Count** — Number of phishing indicators detected
- **Suspicious Keywords** — Keywords that may indicate phishing

## Troubleshooting

**Extension won't load:**
- Ensure you're using Chrome, Edge, or Brave
- Check Developer mode is ON
- Verify the `extension` folder path is correct

**"Failed to scan" error:**
- Flask server is not running
- Start the server: `python app.py` in the project venv
- Ensure server is on `http://127.0.0.1:5000`

**Popup won't open:**
- Refresh the extension (disable/enable or reload)
- Clear browser cache
- Restart the browser

## Files

- `manifest.json` — Extension configuration
- `popup.html` — Popup UI
- `popup.js` — Popup logic and API calls
- `background.js` — Context menu and messaging

## Privacy

✅ No data is stored or transmitted beyond your local server  
✅ No external analytics or tracking  
✅ Scans are processed locally on your machine  

Enjoy secure browsing! 🛡️
