(() => {
  "use strict";

  const SUPABASE_URL = "https://diuvhrkpsjjxmhtckugs.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_JdN7myla_2KN1PaeYN_EuQ_cMQyTWzf";
  const SITE_URL = "https://illegalchess.pages.dev";

  const signedOut = document.getElementById("account-signed-out");
  const signedIn = document.getElementById("account-signed-in");
  const authMessage = document.getElementById("auth-message");
  const profileMessage = document.getElementById("profile-message");
  const signInButton = document.getElementById("google-signin");
  const emailForm = document.getElementById("email-auth-form");
  const emailInput = document.getElementById("auth-email");
  const passwordInput = document.getElementById("auth-password");
  const emailSignupButton = document.getElementById("email-signup");
  const emailLoginButton = document.getElementById("email-login");
  const signOutButton = document.getElementById("google-signout");
  const saveNameButton = document.getElementById("save-display-name");
  const nameInput = document.getElementById("account-display-name");
  const avatarInput = document.getElementById("avatar-file-input");
  const avatarImage = document.getElementById("account-avatar-image");
  const avatarFallback = document.getElementById("account-avatar-fallback");
  const avatarMessage = document.getElementById("avatar-message");
  const changeAvatarButton = document.getElementById("change-avatar-button");
  const removeAvatarButton = document.getElementById("remove-avatar-button");
  const MAX_AVATAR_BYTES = 20 * 1024 * 1024;
  const AVATAR_MIME_TYPES = new Set([
    "image/jpeg", "image/png", "image/gif", "image/webp",
    "image/avif", "image/bmp", "image/svg+xml", "image/x-icon", "image/vnd.microsoft.icon"
  ]);
  const profilesGrid = document.getElementById("profiles-grid");
  const profilesStatus = document.getElementById("profiles-status");
  const profilesSearch = document.getElementById("profiles-search");
  const profilesRefresh = document.getElementById("profiles-refresh");
  let publicProfiles = [];

  if (!window.supabase || !window.supabase.createClient) {
    if (authMessage) authMessage.textContent = "Account service did not load. Refresh the page and try again.";
    return;
  }

  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  window.illegalChessSupabase = client;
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
      .select("player_id,display_name,coins,boss_level,unlocked_cheats,avatar_url")
      .eq("user_id", user.id)
      .single();

    if (error) {
      message(profileMessage, "Could not load your profile: " + error.message);
      return;
    }

    nameInput.value = data.display_name || "Player";
    setAvatar(data.avatar_url, data.display_name || "Player");
    document.getElementById("account-player-id").textContent = data.player_id;
    document.getElementById("account-coins").textContent = Number(data.coins || 0).toLocaleString();
    document.getElementById("account-boss-level").textContent = String(data.boss_level || 1);
    const cheats = Array.isArray(data.unlocked_cheats) ? data.unlocked_cheats : [];
    document.getElementById("account-unlocked-cheats").textContent = cheats.length ? cheats.join(" · ") : "None yet";
    message(profileMessage, "Profile synced successfully.");
  }


  function setAvatar(url, displayName) {
    if (!avatarImage || !avatarFallback) return;
    if (url) {
      avatarImage.src = url;
      avatarImage.hidden = false;
      avatarFallback.hidden = true;
      if (removeAvatarButton) removeAvatarButton.hidden = false;
    } else {
      avatarImage.removeAttribute("src");
      avatarImage.hidden = true;
      avatarFallback.hidden = false;
      avatarFallback.textContent = (displayName || "P").trim().charAt(0).toUpperCase() || "P";
      if (removeAvatarButton) removeAvatarButton.hidden = true;
    }
  }

  function avatarStatus(text) {
    if (avatarMessage) avatarMessage.textContent = text || "";
  }

  if (changeAvatarButton && avatarInput) {
    changeAvatarButton.addEventListener("click", () => avatarInput.click());
    avatarInput.addEventListener("change", async () => {
      const file = avatarInput.files && avatarInput.files[0];
      if (!file || !currentUser) return;
      if (!AVATAR_MIME_TYPES.has(file.type)) {
        avatarStatus("Unsupported image format. Try PNG, JPG, GIF, WebP, AVIF, BMP or SVG.");
        avatarInput.value = "";
        return;
      }
      if (file.size > MAX_AVATAR_BYTES) {
        avatarStatus("That image is too large. Choose a file under 20 MB.");
        avatarInput.value = "";
        return;
      }
      if (file.size === 0) {
        avatarStatus("That file is empty. Choose another image.");
        avatarInput.value = "";
        return;
      }
      changeAvatarButton.disabled = true;
      if (removeAvatarButton) removeAvatarButton.disabled = true;
      avatarStatus("Uploading avatar…");
      try {
        const path = currentUser.id + "/avatar";
        const { error: uploadError } = await client.storage
          .from("player-avatars")
          .upload(path, file, {
            upsert: true,
            contentType: file.type,
            cacheControl: "3600"
          });
        if (uploadError) throw uploadError;

        const { data: publicData } = client.storage
          .from("player-avatars")
          .getPublicUrl(path);
        const avatarUrl = publicData.publicUrl + "?v=" + Date.now();
        const { error: updateError } = await client
          .from("player_profiles")
          .update({ avatar_url: avatarUrl })
          .eq("user_id", currentUser.id);
        if (updateError) throw updateError;

        setAvatar(avatarUrl, nameInput.value || "Player");
        avatarStatus("Avatar updated!");
        loadPublicProfiles();
      } catch (error) {
        avatarStatus("Could not upload avatar: " + (error.message || "Please try again."));
      } finally {
        changeAvatarButton.disabled = false;
        if (removeAvatarButton) removeAvatarButton.disabled = false;
        avatarInput.value = "";
      }
    });
  }

  if (removeAvatarButton) {
    removeAvatarButton.addEventListener("click", async () => {
      if (!currentUser) return;
      removeAvatarButton.disabled = true;
      avatarStatus("Removing avatar…");
      try {
        const { error } = await client.storage
          .from("player-avatars")
          .remove([currentUser.id + "/avatar"]);
        if (error) throw error;
        const { error: updateError } = await client
          .from("player_profiles")
          .update({ avatar_url: null })
          .eq("user_id", currentUser.id);
        if (updateError) throw updateError;
        setAvatar(null, nameInput.value || "Player");
        avatarStatus("Avatar removed.");
        loadPublicProfiles();
      } catch (error) {
        avatarStatus("Could not remove avatar: " + (error.message || "Please try again."));
      } finally {
        removeAvatarButton.disabled = false;
      }
    });
  }

  function renderPublicProfiles() {
    if (!profilesGrid) return;
    const query = (profilesSearch?.value || "").trim().toLowerCase();
    const matches = publicProfiles.filter(profile =>
      String(profile.display_name || "").toLowerCase().includes(query) ||
      String(profile.player_id || "").toLowerCase().includes(query)
    );
    profilesGrid.replaceChildren();
    if (!matches.length) {
      const empty = document.createElement("div");
      empty.className = "profiles-empty";
      empty.textContent = query ? "No players match that search." : "No player profiles yet. Be the first to join!";
      profilesGrid.appendChild(empty);
      return;
    }
    matches.forEach(profile => {
      const card = document.createElement("article");
      card.className = "profile-player-card";
      const avatar = document.createElement("div");
      avatar.className = "profile-player-avatar";
      if (profile.avatar_url) {
        const image = document.createElement("img");
        image.src = profile.avatar_url;
        image.alt = "";
        image.loading = "lazy";
        image.onerror = () => {
          image.remove();
          avatar.textContent = (profile.display_name || "P").trim().charAt(0).toUpperCase() || "P";
        };
        avatar.appendChild(image);
      } else {
        avatar.textContent = (profile.display_name || "P").trim().charAt(0).toUpperCase() || "P";
      }
      const details = document.createElement("div");
      details.className = "profile-player-details";
      const name = document.createElement("h3");
      name.textContent = profile.display_name || "Player";
      const id = document.createElement("p");
      id.className = "profile-player-id";
      id.textContent = profile.player_id || "ID unavailable";
      const level = document.createElement("span");
      level.className = "profile-level";
      level.textContent = "♛ BOSS LEVEL " + String(profile.boss_level || 1);
      details.append(name, id, level);
      card.append(avatar, details);
      profilesGrid.appendChild(card);
    });
  }

  async function loadPublicProfiles() {
    if (!profilesGrid || !profilesStatus) return;
    profilesStatus.textContent = "Loading player directory…";
    if (profilesRefresh) profilesRefresh.disabled = true;
    const { data, error } = await client.rpc("list_public_profiles");
    if (error) {
      profilesStatus.textContent = "Could not load profiles. Please try again.";
      profilesGrid.replaceChildren();
      if (profilesRefresh) profilesRefresh.disabled = false;
      return;
    }
    publicProfiles = Array.isArray(data) ? data : [];
    profilesStatus.textContent = publicProfiles.length
      ? (publicProfiles.length === 100 ? "Showing up to 100 public players" : publicProfiles.length + " public player" + (publicProfiles.length === 1 ? "" : "s"))
      : "No public profiles yet.";
    renderPublicProfiles();
    if (profilesRefresh) profilesRefresh.disabled = false;
  }

  if (profilesSearch) profilesSearch.addEventListener("input", renderPublicProfiles);
  if (profilesRefresh) profilesRefresh.addEventListener("click", loadPublicProfiles);
  document.querySelectorAll('[data-screen="profiles"]').forEach(button =>
    button.addEventListener("click", loadPublicProfiles)
  );
  loadPublicProfiles();

  function validatePassword(password) {
    return password.length >= 8 &&
      /[a-z]/.test(password) &&
      /[A-Z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[^A-Za-z0-9]/.test(password);
  }

  function emailCredentials() {
    return {
      email: emailInput.value.trim(),
      password: passwordInput.value
    };
  }

  emailSignupButton.addEventListener("click", async () => {
    const { email, password } = emailCredentials();
    if (!emailInput.checkValidity()) {
      emailInput.reportValidity();
      return;
    }
    if (!validatePassword(password)) {
      message(authMessage, "Use at least 8 characters with lowercase, uppercase, a number, and a symbol.");
      passwordInput.focus();
      return;
    }
    setBusy(emailSignupButton, true, "CREATING…", "CREATE ACCOUNT");
    emailLoginButton.disabled = true;
    message(authMessage, "Creating your account…");
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: SITE_URL + "/" }
    });
    if (error) {
      message(authMessage, "Could not create account: " + error.message);
    } else if (data.session && data.user) {
      message(authMessage, "Account created. Loading your player profile…");
      await loadProfile(data.user);
    } else {
      message(authMessage, "Account created! Check your inbox to confirm your email, then log in.");
    }
    setBusy(emailSignupButton, false, "CREATING…", "CREATE ACCOUNT");
    emailLoginButton.disabled = false;
  });

  emailForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const { email, password } = emailCredentials();
    if (!emailInput.checkValidity()) {
      emailInput.reportValidity();
      return;
    }
    if (!password) {
      passwordInput.reportValidity();
      return;
    }
    setBusy(emailLoginButton, true, "LOGGING IN…", "LOG IN");
    emailSignupButton.disabled = true;
    message(authMessage, "Signing in…");
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) {
      message(authMessage, "Could not log in: " + error.message);
    } else if (data.user) {
      await loadProfile(data.user);
    }
    setBusy(emailLoginButton, false, "LOGGING IN…", "LOG IN");
    emailSignupButton.disabled = false;
  });

  signInButton.addEventListener("click", async () => {
    setBusy(signInButton, true, "CONNECTING…", "CONTINUE WITH GOOGLE");
    message(authMessage, "Opening Google sign-in…");
    const { error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: SITE_URL + "/" }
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
