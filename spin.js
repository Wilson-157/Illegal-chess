(() => {
  "use strict";
  const db = window.illegalChessSupabase;
  const button = document.getElementById("spin-button");
  const orb = document.getElementById("spin-orb");
  const result = document.getElementById("spin-result");
  const note = document.getElementById("spin-note");
  if (!db || !button || !orb || !result || !note) return;

  const icons = ["👑", "🦘", "coin", "🌟", "🎁"];
  function showOrbIcon(icon) {
    if (icon === "🪙" || icon === "coin") orb.innerHTML = '<span class="coin-symbol coin-symbol-large" aria-label="coins"></span>';
    else orb.textContent = icon || "🎁";
  }
  let user = null;
  let spinning = false;
  let cooldownUntil = null;
  let countdownTimer = null;

  function setNote(text, error = false) {
    note.textContent = text;
    note.classList.toggle("spin-error", error);
  }

  function malaysiaDateKey(value) {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kuala_Lumpur",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(new Date(value));
  }

  function nextMalaysiaMidnight() {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kuala_Lumpur",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date());
    const part = type => Number(parts.find(item => item.type === type)?.value);
    return new Date(Date.UTC(part("year"), part("month") - 1, part("day") + 1) - 8 * 60 * 60 * 1000);
  }

  function formatTime(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    return [hours, minutes, seconds].map(n => String(n).padStart(2, "0")).join(":");
  }

  function showCooldown() {
    if (!cooldownUntil) return;
    const remaining = cooldownUntil - Date.now();
    if (remaining <= 0) {
      cooldownUntil = null;
      if (countdownTimer) clearInterval(countdownTimer);
      countdownTimer = null;
      button.disabled = !user || spinning;
      button.textContent = "SPIN THE WHEEL";
      setNote("Your daily spin is ready!");
      return;
    }
    button.disabled = true;
    button.textContent = "NEXT SPIN IN " + formatTime(remaining);
    setNote("Your next spin unlocks in " + formatTime(remaining) + ".");
  }

  function startCooldown(nextAt) {
    cooldownUntil = new Date(nextAt).getTime();
    if (countdownTimer) clearInterval(countdownTimer);
    showCooldown();
    countdownTimer = setInterval(showCooldown, 1000);
  }

  async function refresh() {
    const { data: sessionData } = await db.auth.getSession();
    user = sessionData.session?.user || null;
    if (!user) {
      button.disabled = true;
      button.textContent = "SIGN IN TO SPIN";
      setNote("Sign in to claim and save your daily reward.");
      cooldownUntil = null;
      if (countdownTimer) clearInterval(countdownTimer);
      countdownTimer = null;
      return;
    }

    const { data, error } = await db.from("player_profiles")
      .select("daily_spin_last_claimed_at")
      .eq("user_id", user.id)
      .single();
    if (error) {
      button.disabled = true;
      setNote("Could not check your spin status: " + error.message, true);
      return;
    }

    if (data.daily_spin_last_claimed_at &&
        malaysiaDateKey(data.daily_spin_last_claimed_at) === malaysiaDateKey(Date.now())) {
      startCooldown(nextMalaysiaMidnight().toISOString());
      return;
    }
    cooldownUntil = null;
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = null;
    button.disabled = false;
    button.textContent = "SPIN THE WHEEL";
    setNote("One spin per Malaysia calendar day. Resets at 12:00 AM MYT.");
  }

  async function claim() {
    if (!user || spinning || button.disabled) return;
    spinning = true;
    button.disabled = true;
    button.textContent = "SPINNING…";
    result.textContent = "THE WHEEL IS DECIDING…";
    setNote("Good luck!");
    let ticks = 0;
    const animation = setInterval(() => {
      showOrbIcon(icons[Math.floor(Math.random() * icons.length)]);
      ticks += 1;
      if (ticks >= 16) clearInterval(animation);
    }, 90);

    const { data, error } = await db.rpc("claim_daily_spin");
    if (error || !data?.ok) {
      clearInterval(animation);
      spinning = false;
      orb.textContent = "?";
      if (data?.reason === "cooldown" && data.next_spin_at) {
        result.textContent = "ALREADY CLAIMED.";
        startCooldown(data.next_spin_at);
      } else {
        button.disabled = false;
        button.textContent = "TRY AGAIN";
        const messages = {
          sign_in: "Please sign in first.",
          profile_missing: "Your player profile could not be found."
        };
        setNote(messages[data?.reason] || ("Spin failed: " + (error?.message || "Please try again.")), true);
      }
      return;
    }

    window.setTimeout(() => {
      clearInterval(animation);
      showOrbIcon(data.icon || "🎁");
      result.textContent = "YOU GOT: " + String(data.reward || "A REWARD").toUpperCase() + "!";
      const accountCoins = document.getElementById("account-coins");
      if (accountCoins && Number.isFinite(Number(data.coins))) {
        accountCoins.textContent = accountCoins.textContent === "∞" ? "∞" : Number(data.coins).toLocaleString();
      }
      const accountCheats = document.getElementById("account-unlocked-cheats");
      if (accountCheats && Array.isArray(data.unlocked_cheats)) {
        accountCheats.textContent = data.unlocked_cheats.length ? data.unlocked_cheats.join(" · ") : "None yet";
      }
      spinning = false;
      if (data.next_spin_at) startCooldown(data.next_spin_at);
      setNote("Reward saved to your account. Come back for your next spin!");
    }, 1500);
  }

  button.addEventListener("click", claim);
  db.auth.onAuthStateChange(() => { window.setTimeout(refresh, 0); });
  document.querySelectorAll('[data-screen="spin"]').forEach(el => el.addEventListener("click", refresh));
  refresh();
})();