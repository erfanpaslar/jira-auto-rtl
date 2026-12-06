# Jira RTL Chrome Extension

Automatically detects Jira pages across **all Jira instances** — including **personal / Atlassian Cloud Jira (`*.atlassian.net`)** and **self-hosted / company Jira (Server & Data Center on any custom URL)** — and applies smart Right-to-Left (RTL) text direction.

## Features
- **Works Everywhere**: Automatically detects Jira on any domain (personal Atlassian Cloud boards as well as internal company Jira servers) without running on non-Jira websites.
- **Smart Text Direction**: Automatically applies `dir="auto"` and `unicode-bidi: plaintext` to inputs, textareas, rich-text editors (including editor iframes), descriptions, and comments so mixed Persian/English text aligns naturally.
- **Keep Code & Keys LTR**: Preserves left-to-right direction for code blocks, inline code, URLs, emails, and Jira issue keys.
- **Live Toggle Popup**: Enable/disable or adjust options from the toolbar popup with instant updates to open Jira tabs.

## Installation

### Option 1: From a Release ZIP
1. Download `jira-rtl-extension.zip` from the **Releases** page and unzip it into a permanent folder (do not delete this folder after installing).
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** (top-left) and select the unzipped folder containing `manifest.json`.
5. Open or refresh any Jira page (personal or work) — RTL is enabled automatically.

### Option 2: From Source
1. Clone this repository:
   ```bash
   git clone <repo-url>
   ```
2. Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select the cloned folder.

## Updating
Download the latest release (or `git pull`), replace the files in your extension folder, and click the **refresh** icon on the **Jira RTL** card in `chrome://extensions`.
