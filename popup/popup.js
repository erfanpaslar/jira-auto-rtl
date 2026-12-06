const DEFAULT_SETTINGS = {
  enabled: true,
  autoTextDirection: true,
  ltrCodeAndKeys: true
};

const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS);

function updateOptionsState(enabled) {
  const panel = document.getElementById("options-panel");
  if (panel) {
    panel.classList.toggle("disabled", !enabled);
  }
}

function showSavedFeedback() {
  const status = document.getElementById("status-text");
  if (!status) return;
  status.textContent = "Saved — applied to Jira tabs";
  clearTimeout(showSavedFeedback.timer);
  showSavedFeedback.timer = setTimeout(() => {
    status.textContent = "Changes apply immediately";
  }, 1500);
}

document.addEventListener("DOMContentLoaded", () => {
  chrome.storage.local.get(DEFAULT_SETTINGS, (stored) => {
    for (const key of SETTING_KEYS) {
      const el = document.getElementById(key);
      if (el) {
        el.checked = Boolean(stored[key]);
      }
    }
    updateOptionsState(Boolean(stored.enabled));
  });

  for (const key of SETTING_KEYS) {
    const el = document.getElementById(key);
    if (!el) continue;

    el.addEventListener("change", () => {
      const value = el.checked;
      if (key === "enabled") {
        updateOptionsState(value);
      }
      chrome.storage.local.set({ [key]: value }, () => {
        showSavedFeedback();
      });
    });
  }
});
