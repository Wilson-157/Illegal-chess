(() => {
  "use strict";
  const bar = document.getElementById("coin-balance-bar");
  const value = document.getElementById("coin-balance-value");
  if (!bar || !value) return;

  let activeUserId = null;
  let channel = null;
  let refreshTimer = null;

  function showSignedOut() {
    activeUserId = null;
    value.textContent = "—";
    bar.classList.add("coin-balance-signed-out");
    if (channel) {
      window.illegalChessSupabase?.removeChannel(channel);
      channel = null;
    }
  }

  async function refreshBalance() {
    const client = window.illegalChessSupabase;
    if (!client) return;
    const { data: sessionData } = await client.auth.getSession();
    const user = sessionData.session?.user;
    if (!user) {
      showSignedOut();
      return;
    }
    if (activeUserId !== user.id) {
      activeUserId = user.id;
      bar.classList.remove("coin-balance-signed-out");
      if (channel) await client.removeChannel(channel);
      channel = client.channel("coin-balance-" + user.id)
        .on("postgres_changes", {
          event: "UPDATE",
          schema: "public",
          table: "player_profiles",
          filter: "user_id=eq." + user.id
        }, payload => {
          const profile = payload.new || {};
          value.textContent = profile.is_developer === true
            ? "∞"
            : Number(profile.coins || 0).toLocaleString();
        })
        .subscribe();
    }

    const { data, error } = await client.from("player_profiles")
      .select("coins,is_developer")
      .eq("user_id", user.id)
      .single();
    if (!error && data) {
      value.textContent = data.is_developer === true
        ? "∞"
        : Number(data.coins || 0).toLocaleString();
    }
  }

  window.addEventListener("illegal-chess-coins-updated", refreshBalance);
  window.addEventListener("focus", refreshBalance);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refreshBalance();
  });

  const waitForClient = setInterval(() => {
    if (!window.illegalChessSupabase) return;
    clearInterval(waitForClient);
    refreshBalance();
    refreshTimer = setInterval(refreshBalance, 20000);
    window.illegalChessSupabase.auth.onAuthStateChange(() => {
      setTimeout(refreshBalance, 0);
    });
  }, 150);

  window.addEventListener("beforeunload", () => {
    clearInterval(waitForClient);
    if (refreshTimer) clearInterval(refreshTimer);
  });
})();
