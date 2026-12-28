(() => {
  "use strict";

  const HIDE_SELECTORS = [
    ".side-ad-rail",
    ".site-ad-slot",
    "ins.adsbygoogle",
    "[data-ad-client]",
    "[data-ad-slot]"
  ];

  function setAdFree(active) {
    const enabled = active === true;
    document.documentElement.classList.toggle("ad-free-active", enabled);
    document.body?.classList.toggle("ad-free-active", enabled);
    if (enabled) {
      document.querySelectorAll(HIDE_SELECTORS.join(",")).forEach(element => {
        element.hidden = true;
        element.setAttribute("aria-hidden", "true");
      });
    } else {
      document.querySelectorAll(HIDE_SELECTORS.join(",")).forEach(element => {
        if (element.dataset.userClosedAd === "true") return;
        element.hidden = false;
        element.removeAttribute("aria-hidden");
      });
    }
    window.illegalChessAdFree = enabled;
  }

  window.setIllegalChessAdFree = setAdFree;

  async function syncEntitlement() {
    const client = window.illegalChessSupabase;
    if (!client) {
      setAdFree(false);
      return;
    }
    const { data: sessionData } = await client.auth.getSession();
    const user = sessionData.session?.user;
    if (!user) {
      setAdFree(false);
      return;
    }

    const { data, error } = await client
      .from("ad_entitlements")
      .select("active")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.warn("Could not verify ad-free entitlement:", error.message);
      setAdFree(false);
      return;
    }
    setAdFree(data?.active === true);
  }

  function start() {
    if (!window.illegalChessSupabase) {
      window.setTimeout(start, 100);
      return;
    }
    syncEntitlement();
    window.illegalChessSupabase.auth.onAuthStateChange(() => {
      window.setTimeout(syncEntitlement, 0);
    });
    window.addEventListener("focus", syncEntitlement);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, {once:true});
  } else {
    start();
  }
})();