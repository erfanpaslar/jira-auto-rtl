# Jira RTL Chrome Extension

Automatically detects Jira pages (Cloud, Server, and Data Center on any domain) and applies smart Right-to-Left (RTL) text direction.

## Features
- **Smart Text Direction**: Automatically applies `dir="auto"` and `unicode-bidi: plaintext` to inputs, textareas, rich-text editors, descriptions, and comments so mixed Persian/English text aligns naturally.
- **Keep Code & Keys LTR**: Preserves left-to-right direction for code blocks, inline code, URLs, emails, and Jira issue keys.
- **Live Toggle Popup**: Enable/disable or adjust options from the toolbar popup with instant updates to open Jira tabs.

## Installation (Developer Mode)
1. Open Chrome and navigate to `chrome://extensions`.
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select this folder (`/home/erfan/development/jira/jira-rtl`).
4. Open `https://jira-new.aryahamrah.com` — RTL is enabled automatically.
