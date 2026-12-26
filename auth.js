(() => {
  "use strict";

  const SUPABASE_URL = "https://diuvhrkpsjjxmhtckugs.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_JdN7myla_2KN1PaeYN_EuQ_cMQyTWzf";

  const signedOut = document.getElementById("account-signed-out");
  const signedIn = document.getElementById("account-signed-in");
  const authMessage = document.getElementById("auth-message");
  const profileMessage = document.getElementById("profile-message");
  const signInButton = document.getElementById("google-signin");
  const signOutButton = document.getElementById("google-signout");
  const saveNameButton = document.getElementById("save-display-name");
  const nameInput = document.getElementById("account-display-name");

  if (!window.supabase || !window.supabase.createClient) {
    if (authMessage) authMessage.textContent = "Account service did not load. Refresh the page and try again.";
    return;
  }

  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  let currentUser = null;

  function message(target, text) {
    if (target) target.textContent = text || "";
  }

  function setBusy(button, busy, busyText, normalText) {
    if (!button) return;
    button.disabled = busy;
    button.textContent = busy ? busyText : normalText;
  }

  function showSignedOut(text) {
    currentUser = null;
    signedOut.hidden = false;
    signedIn.hidden = true;
    message(authMessage, text || "Your player profile will be created automatically after your first sign-in.");
  }

  async function loadProfile(user) {
    currentUser = user;
    signedOut.hidden = true;
    signedIn.hidden = false;
    document.getElementById("account-email").textContent = user.email || "Google account";
    message(profileMessage, "Loading your player profile…");

    const { data, error } = await client
      .from("player_profiles")
      .select("player_id,display_name,coins,boss_level,unlocked_cheats")
      .eq("user_id", user.id)
      .single();

    if (error) {
      message(profileMessage, "Could not load your profile: " + error.message);
      return;
    }

    nameInput.value = data.display_name || "Player";
    document.getElementById("account-player-id").textContent = data.player_id;
    document.getElementById("account-coins").textContent = Number(data.coins || 0).toLocaleString();
    document.getElementById("account-boss-level").textContent = String(data.boss_level || 1);
    const cheats = Array.isArray(data.unlocked_cheats) ? data.unlocked_cheats : [];
    document.getElementById("account-unlocked-cheats").textContent = cheats.length ? cheats.join(" · ") : "None yet";
    message(profileMessage, "Profile synced successfully.");
  }

  signInButton.addEventListener("click", async () => {
    setBusy(signInButton, true, "CONNECTING…", "CONTINUE WITH GOOGLE");
    message(authMessage, "Opening Google sign-in…");
    const { error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + window.location.pathname }
    });
    if (error) {
      message(authMessage, "Google sign-in is not ready yet: " + error.message);
      setBusy(signInButton, false, "CONNECTING…", "CONTINUE WITH GOOGLE");
    }
  });

  signOutButton.addEventListener("click", async () => {
    setBusy(signOutButton, true, "SIGNING OUT…", "SIGN OUT");
    const { error } = await client.auth.signOut();
    if (error) {
      message(profileMessage, "Could not sign out: " + error.message);
      setBusy(signOutButton, false, "SIGNING OUT…", "SIGN OUT");
      return;
    }
    showSignedOut("You have signed out.");
    setBusy(signOutButton, false, "SIGNING OUT…", "SIGN OUT");
  });

  saveNameButton.addEventListener("click", async () => {
    if (!currentUser) return;
    const displayName = nameInput.value.trim();
    if (displayName.length < 1 || displayName.length > 24) {
      message(profileMessage, "Display name must be between 1 and 24 characters.");
      return;
    }
    setBusy(saveNameButton, true, "SAVING…", "SAVE");
    const { error } = await client
      .from("player_profiles")
      .update({ display_name: displayName })
      .eq("user_id", currentUser.id);
    if (error) message(profileMessage, "Could not save display name: " + error.message);
    else message(profileMessage, "Display name saved.");
    setBusy(saveNameButton, false, "SAVING…", "SAVE");
  });

  client.auth.onAuthStateChange((_event, session) => {
    setTimeout(() => {
      if (session && session.user) loadProfile(session.user);
      else showSignedOut();
    }, 0);
  });

  client.auth.getSession().then(({ data, error }) => {
    if (error) showSignedOut("Could not restore your session: " + error.message);
    else if (data.session && data.session.user) loadProfile(data.session.user);
    else showSignedOut();
  });
})();
