(() => {
  "use strict";
  const client = window.illegalChessSupabase;
  const dialog = document.getElementById("coin-store-dialog");
  const openButton = document.getElementById("coin-add-button");
  const closeButton = document.getElementById("coin-store-close");
  const claimButton = document.getElementById("hourly-claim-button");
  const timer = document.getElementById("hourly-claim-timer");
  const status = document.getElementById("coin-store-status");
  if (!client || !dialog || !openButton || !claimButton || !timer || !status) return;

  let countdown = null;
  let nextClaimAt = null;
  let signedIn = false;

  function setStatus(message, error = false) {
    status.textContent = message || "";
    status.style.color = error ? "#ffaaaa" : "";
  }

  function formatRemaining(ms) {
    const seconds = Math.max(0, Math.ceil(ms / 1000));
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    return minutes + "m " + String(remainder).padStart(2, "0") + "s";
  }

  function updateCountdown() {
    if (!signedIn) {
      timer.textContent = "Sign in to claim your hourly reward.";
      claimButton.disabled = true;
      claimButton.textContent = "SIGN IN";
      return;
    }
    if (!nextClaimAt || Date.now() >= nextClaimAt) {
      timer.textContent = "Available now — one claim every hour.";
      claimButton.disabled = false;
      claimButton.textContent = "CLAIM 50";
      return;
    }
    timer.textContent = "Next free claim in " + formatRemaining(nextClaimAt - Date.now());
    claimButton.disabled = true;
    claimButton.textContent = "WAIT";
  }

  async function refreshClaimState() {
    const { data: sessionData } = await client.auth.getSession();
    const user = sessionData.session?.user;
    signedIn = Boolean(user);
    nextClaimAt = null;
    if (!user) {
      updateCountdown();
      return;
    }
    const { data, error } = await client.from("player_profiles")
      .select("hourly_coin_claimed_at")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) {
      setStatus("Could not check your claim timer. Try again.", true);
      updateCountdown();
      return;
    }
    if (data?.hourly_coin_claimed_at) {
      const claimedAt = new Date(data.hourly_coin_claimed_at).getTime();
      const availableAt = claimedAt + 60 * 60 * 1000;
      if (availableAt > Date.now()) nextClaimAt = availableAt;
    }
    updateCountdown();
  }

  async function openStore() {
    if (typeof dialog.showModal === "function" && !dialog.open) dialog.showModal();
    setStatus("");
    await refreshClaimState();
  }

  openButton.addEventListener("click", openStore);
  closeButton?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });

  claimButton.addEventListener("click", async () => {
    if (!signedIn) {
      setStatus("Sign in first to claim your free coins.", true);
      return;
    }
    claimButton.disabled = true;
    claimButton.textContent = "CLAIMING…";
    setStatus("Claiming your 50 coins…");
    const { data, error } = await client.rpc("claim_hourly_coins");
    if (error) {
      setStatus("Claim failed. Please try again.", true);
      await refreshClaimState();
      return;
    }
    if (!data?.ok) {
      if (data.reason === "cooldown" && data.next_claim_at) {
        nextClaimAt = new Date(data.next_claim_at).getTime();
        setStatus("You've already claimed this hour. Your next reward is on its way.");
      } else if (data.reason === "sign_in") {
        setStatus("Sign in first to claim your free coins.", true);
      } else {
        setStatus("Your player profile could not be found.", true);
      }
      updateCountdown();
      return;
    }
    nextClaimAt = new Date(data.next_claim_at).getTime();
    setStatus("50 coins added! Your balance is now " + Number(data.coins).toLocaleString() + " coins.");
    window.dispatchEvent(new Event("illegal-chess-coins-updated"));
    updateCountdown();
  });

  window.openCoinStore = openStore;
  window.addEventListener("focus", () => {
    if (dialog.open) refreshClaimState();
  });
  client.auth.onAuthStateChange(() => {
    setTimeout(() => { if (dialog.open) refreshClaimState(); }, 0);
  });
  updateCountdown();
  countdown = setInterval(updateCountdown, 1000);
  window.addEventListener("beforeunload", () => clearInterval(countdown));
})();