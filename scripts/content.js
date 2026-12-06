(() => {
  const DEFAULT_SETTINGS = {
    enabled: true,
    autoTextDirection: true,
    ltrCodeAndKeys: true
  };

  const AUTO_DIR_SELECTOR = [
    'input[type="text"]',
    'input[type="search"]',
    "textarea",
    '[contenteditable="true"]',
    ".ProseMirror",
    ".mce-content-body",
    "body#tinymce",
    ".user-content-block",
    ".action-body",
    ".ak-renderer-document",
    "#summary-val",
    ".ghx-summary"
  ].join(", ");

  let currentSettings = { ...DEFAULT_SETTINGS };
  let observer = null;
  let applyScheduled = false;
  let jiraDetected = false;

  function isLikelyJiraByHostOrParent() {
    const host = window.location.hostname.toLowerCase();
    if (host.includes("jira") || host.endsWith(".atlassian.net")) {
      return true;
    }
    try {
      if (
        window.parent !== window &&
        window.parent.document.documentElement.classList.contains("jira-rtl-detected")
      ) {
        return true;
      }
    } catch {
      // Cross-origin parent frame; ignore.
    }
    return false;
  }

  function isJiraPage() {
    if (jiraDetected || isLikelyJiraByHostOrParent()) {
      return true;
    }

    const appMeta = document.querySelector('meta[name="application-name"]');
    if (appMeta && /jira/i.test(appMeta.getAttribute("content") || "")) {
      return true;
    }

    if (
      document.querySelector('meta[name="ajs-version-number"], meta[name="ajs-build-number"]') ||
      (document.body && document.body.id === "jira") ||
      document.getElementById("jira-frontend")
    ) {
      return true;
    }

    return false;
  }

  function applyRootClasses(settings) {
    const root = document.documentElement;
    if (!root || !jiraDetected) return;

    root.classList.add("jira-rtl-detected");
    root.classList.toggle("jira-rtl-enabled", Boolean(settings.enabled));
    root.classList.toggle("jira-rtl-auto", Boolean(settings.enabled && settings.autoTextDirection));
    root.classList.toggle("jira-rtl-ltr-code", Boolean(settings.enabled && settings.ltrCodeAndKeys));
  }

  function applyAutoDirToSubtree(rootNode) {
    if (!rootNode || rootNode.nodeType !== Node.ELEMENT_NODE) return;

    const shouldApply = currentSettings.enabled && currentSettings.autoTextDirection;
    const targets = [];

    if (rootNode.matches && rootNode.matches(AUTO_DIR_SELECTOR)) {
      targets.push(rootNode);
    }

    if (rootNode.querySelectorAll) {
      const children = rootNode.querySelectorAll(AUTO_DIR_SELECTOR);
      for (const el of children) {
        targets.push(el);
      }
    }

    for (const el of targets) {
      if (shouldApply) {
        if (el.getAttribute("data-jira-rtl-auto") !== "1") {
          const prevDir = el.getAttribute("dir");
          if (prevDir !== null) {
            el.setAttribute("data-jira-rtl-prev-dir", prevDir);
          }
          el.setAttribute("data-jira-rtl-auto", "1");
        }
        if (el.getAttribute("dir") !== "auto") {
          el.setAttribute("dir", "auto");
        }
      } else if (el.getAttribute("data-jira-rtl-auto") === "1") {
        const prevDir = el.getAttribute("data-jira-rtl-prev-dir");
        if (prevDir !== null) {
          el.setAttribute("dir", prevDir);
          el.removeAttribute("data-jira-rtl-prev-dir");
        } else {
          el.removeAttribute("dir");
        }
        el.removeAttribute("data-jira-rtl-auto");
      }
    }
  }

  function scheduleAutoDirPass() {
    if (applyScheduled) return;
    applyScheduled = true;
    requestAnimationFrame(() => {
      applyScheduled = false;
      if (document.body) {
        applyAutoDirToSubtree(document.body);
      }
    });
  }

  function syncObserver() {
    const needAutoObserver = currentSettings.enabled && currentSettings.autoTextDirection;

    if (needAutoObserver && !observer && document.documentElement) {
      observer = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          for (const node of mutation.addedNodes) {
            if (node.nodeType === Node.ELEMENT_NODE) {
              applyAutoDirToSubtree(node);
            }
          }
        }
      });
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true
      });
    } else if (!needAutoObserver && observer) {
      observer.disconnect();
      observer = null;
    }
  }

  function applySettings(newSettings) {
    currentSettings = { ...DEFAULT_SETTINGS, ...newSettings };
    if (!jiraDetected) return;
    applyRootClasses(currentSettings);
    if (document.body) {
      applyAutoDirToSubtree(document.body);
    } else {
      scheduleAutoDirPass();
    }
    syncObserver();
  }

  function activateIfJira() {
    if (jiraDetected || !isJiraPage()) return;
    jiraDetected = true;
    applySettings(currentSettings);
  }

  if (isLikelyJiraByHostOrParent()) {
    jiraDetected = true;
    applyRootClasses(currentSettings);
  }

  chrome.storage.local.get(DEFAULT_SETTINGS, (stored) => {
    if (chrome.runtime.lastError) return;
    currentSettings = { ...DEFAULT_SETTINGS, ...stored };
    if (jiraDetected) {
      applySettings(currentSettings);
    } else if (document.readyState !== "loading") {
      activateIfJira();
    }
  });

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") return;
    const updated = { ...currentSettings };
    let changed = false;
    for (const key of Object.keys(DEFAULT_SETTINGS)) {
      if (changes[key]) {
        updated[key] = changes[key].newValue;
        changed = true;
      }
    }
    if (changed) {
      currentSettings = updated;
      if (jiraDetected) {
        applySettings(currentSettings);
      }
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      if (!jiraDetected) {
        activateIfJira();
      } else {
        applySettings(currentSettings);
      }
    });
  } else {
    activateIfJira();
  }
})();
