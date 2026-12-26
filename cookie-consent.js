(() => {
  "use strict";

  // This preference is separate from Supabase's own auth storage.
  const STORAGE_KEY = "illegal-chess-cookie-consent-v1";
  const panel = document.getElementById("cookie-consent");
  if (!panel) return;

  const preferences = document.getElementById("cookie-preferences");
  const analytics = document.getElementById("cookie-analytics");
  const accept = document.getElementById("cookie-accept");
  const reject = document.getElementById("cookie-reject");
  const settings = document.getElementById("cookie-settings");
  const save = document.getElementById("cookie-save");

  function readConsent() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value ? JSON.parse(value) : null;
    } catch (_) {
      return null;
    }
  }

  function storeConsent(analyticsEnabled) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        essential: true,
        analytics: Boolean(analyticsEnabled),
        updatedAt: new Date().toISOString()
      }));
      panel.hidden = true;
    } catch (_) {
      // If storage is unavailable, keep the panel available so the user can retry.
      panel.querySelector(".cookie-copy p").textContent =
        "Your browser blocked saving this choice. You can still use the site; essential sign-in storage is managed separately by Supabase.";
    }
  }

  const existing = readConsent();
  if (!existing) {
    panel.hidden = false;
  } else {
    analytics.checked = existing.analytics === true;
  }

  accept.addEventListener("click", () => storeConsent(true));
  reject.addEventListener("click", () => storeConsent(false));
  settings.addEventListener("click", () => {
    preferences.hidden = !preferences.hidden;
    settings.hidden = true;
    accept.hidden = true;
    reject.hidden = true;
    save.hidden = false;
  });
  save.addEventListener("click", () => storeConsent(analytics.checked));
})();