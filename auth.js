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
  const authFormTitle = document.getElementById("auth-form-title");
  const switchToLoginButton = document.getElementById("switch-to-login");
  const accountSwitchPrompt = document.getElementById("account-switch-prompt");
  const editAccountButton = document.getElementById("edit-account-button");
  const accountEditPanel = document.getElementById("account-edit-panel");
  const cancelAccountEditButton = document.getElementById("cancel-account-edit");
  const summaryName = document.getElementById("account-summary-name");
  const accountDeveloperBadge = document.getElementById("account-developer-badge");
  const accountVerifiedBadge = document.getElementById("account-verified-badge");
  const summaryAvatarImage = document.getElementById("account-summary-avatar-image");
  const summaryAvatarFallback = document.getElementById("account-summary-avatar-fallback");
  let authMode = "signup";
  let savedDisplayName = "Player";
  let developerNameLocked = false;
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
  const publicProfileDialog = document.getElementById("public-profile-dialog");
  const publicProfileClose = document.getElementById("public-profile-close");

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
    if (accountEditPanel) accountEditPanel.hidden = true;
    if (editAccountButton) editAccountButton.hidden = true;
    message(authMessage, text || "Create your account with Google or email.");
  }

  async function loadProfile(user) {
    currentUser = user;
    signedOut.hidden = true;
    signedIn.hidden = false;
    if (accountEditPanel) accountEditPanel.hidden = true;
    if (editAccountButton) editAccountButton.hidden = false;
    document.getElementById("account-email").textContent = user.email || "Google account";
    message(profileMessage, "Loading your player profile…");

    const { data, error } = await client
      .from("player_profiles")
      .select("player_id,display_name,coins,boss_level,unlocked_cheats,unlocked_titles,unlocked_achievements,equipped_title,avatar_url,is_developer,is_verified,chesscom_username,chesscom_blitz_rating,chesscom_rapid_rating,chesscom_bullet_rating")
      .eq("user_id", user.id)
      .single();

    if (error) {
      message(profileMessage, "Could not load your profile: " + error.message);
      return;
    }

    developerNameLocked = data.is_developer === true;
    nameInput.disabled = developerNameLocked;
    nameInput.title = developerNameLocked ? "Verified Developer username is locked" : "";
    saveNameButton.disabled = developerNameLocked;
    saveNameButton.hidden = developerNameLocked;
    nameInput.value = data.display_name || "Player";
    savedDisplayName = nameInput.value;
    if (summaryName) summaryName.textContent = savedDisplayName;
    if (accountDeveloperBadge) accountDeveloperBadge.hidden = data.is_developer !== true;
    if (accountVerifiedBadge) accountVerifiedBadge.hidden = data.is_verified !== true;
    setAvatar(data.avatar_url, data.display_name || "Player");
    setSummaryAvatar(data.avatar_url, data.display_name || "Player");
    document.getElementById("account-player-id").textContent = data.player_id;
    document.getElementById("account-coins").textContent = data.is_developer === true ? "∞" : Number(data.coins || 0).toLocaleString();
    document.getElementById("account-boss-level").textContent = String(data.boss_level || 1);
    const cheats = Array.isArray(data.unlocked_cheats) ? data.unlocked_cheats : [];
    document.getElementById("account-unlocked-cheats").textContent = cheats.length ? cheats.join(" · ") : "None yet";
    const titles = Array.isArray(data.unlocked_titles) ? data.unlocked_titles : [];
    document.getElementById("account-unlocked-titles").textContent = titles.length ? titles.join(" · ") : "No titles yet";
    const achievements = Array.isArray(data.unlocked_achievements) ? data.unlocked_achievements : [];
    const achievementDisplay = document.getElementById("account-unlocked-achievements");
    if (achievementDisplay) achievementDisplay.textContent = achievements.length ? achievements.join(" · ") : "No achievements yet";
    renderTitleOptions(titles, data.equipped_title || "");
    renderChessComLink(data);
    const pendingChessComUsername = sessionStorage.getItem("chesscom_verified_username");
    if (pendingChessComUsername) {
      const { error: chessComSaveError } = await client.from("player_profiles")
        .update({ chesscom_username: pendingChessComUsername, chesscom_linked_at: new Date().toISOString() })
        .eq("user_id", user.id);
      if (!chessComSaveError) {
        sessionStorage.removeItem("chesscom_verified_username");
        renderChessComLink({ ...data, chesscom_username: pendingChessComUsername });
        message(profileMessage, "Verified Chess.com profile linked successfully.");
      }
    }
    message(profileMessage, "Profile synced successfully.");
  }



  const chessComLoginButton = document.getElementById("chesscom-login");
  const CHESSCOM_REDIRECT_URI = "https://illegalchess.pages.dev/chesscom-callback.html";

  function base64Url(bytes) {
    return btoa(String.fromCharCode(...new Uint8Array(bytes)))
      .replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/g, "");
  }

  if (chessComLoginButton) {
    chessComLoginButton.disabled = false;
    chessComLoginButton.title = "Authorize a verified Chess.com profile link";
    chessComLoginButton.textContent = "♟ CONTINUE WITH CHESS.COM";
    chessComLoginButton.addEventListener("click", async () => {
      setBusy(chessComLoginButton, true, "CONNECTING…", "♟ CONTINUE WITH CHESS.COM");
      message(authMessage, "Preparing secure Chess.com authorization…");
      try {
        const configResponse = await fetch("/api/chesscom/config", { cache: "no-store" });
        const config = await configResponse.json();
        if (!configResponse.ok || !config.client_id) {
          throw new Error(config.error || "Chess.com OAuth is not configured yet.");
        }
        const random = new Uint8Array(48);
        crypto.getRandomValues(random);
        const verifier = base64Url(random);
        const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
        const challenge = base64Url(digest);
        const stateBytes = new Uint8Array(24);
        crypto.getRandomValues(stateBytes);
        const state = base64Url(stateBytes);
        sessionStorage.setItem("chesscom_code_verifier", verifier);
        sessionStorage.setItem("chesscom_oauth_state", state);
        const authorize = new URL("https://oauth.chess.com/authorize");
        authorize.search = new URLSearchParams({
          response_type: "code",
          client_id: config.client_id,
          redirect_uri: CHESSCOM_REDIRECT_URI,
          scope: "openid",
          state,
          code_challenge: challenge,
          code_challenge_method: "S256"
        }).toString();
        location.assign(authorize.toString());
      } catch (error) {
        message(authMessage, error.message || "Could not start Chess.com authorization.");
        setBusy(chessComLoginButton, false, "CONNECTING…", "♟ CONTINUE WITH CHESS.COM");
      }
    });
  }

  const chessComUsernameInput = document.getElementById("chesscom-username");
  const chessComLinkButton = document.getElementById("chesscom-link-button");
  const chessComLinkStatus = document.getElementById("chesscom-link-status");
  const chessComRatingDisplay = document.getElementById("chesscom-rating-display");

  function renderChessComLink(profile) {
    if (!chessComUsernameInput) return;
    chessComUsernameInput.value = profile.chesscom_username || "";
    if (!profile.chesscom_username) {
      if (chessComRatingDisplay) chessComRatingDisplay.hidden = true;
      message(chessComLinkStatus, "Connect your public Chess.com profile to show your ratings. This does not sign you in to Chess.com.");
      return;
    }
    if (chessComRatingDisplay) {
      chessComRatingDisplay.hidden = false;
      chessComRatingDisplay.replaceChildren();
      [["Blitz", profile.chesscom_blitz_rating], ["Rapid", profile.chesscom_rapid_rating], ["Bullet", profile.chesscom_bullet_rating]].forEach(([label, rating]) => {
        const item = document.createElement("div");
        const caption = document.createElement("span");
        caption.textContent = "CHESS.COM " + label.toUpperCase();
        const value = document.createElement("strong");
        value.textContent = Number.isInteger(rating) ? String(rating) : "—";
        item.append(caption, value);
        chessComRatingDisplay.appendChild(item);
      });
    }
    message(chessComLinkStatus, "Connected public profile: " + profile.chesscom_username + ". Ratings are separate from Illegal ELO.");
  }

  if (chessComLinkButton) chessComLinkButton.addEventListener("click", async () => {
    if (!currentUser) {
      message(chessComLinkStatus, "Sign in to ILLEGAL CHESS first.");
      return;
    }
    const username = (chessComUsernameInput?.value || "").trim().toLowerCase();
    if (!/^[a-z0-9_-]{2,30}$/.test(username)) {
      message(chessComLinkStatus, "Enter a valid Chess.com username (2–30 letters, numbers, _ or -).");
      return;
    }
    setBusy(chessComLinkButton, true, "CHECKING…", "CONNECT");
    message(chessComLinkStatus, "Checking the public Chess.com profile…");
    try {
      const profileResponse = await fetch("https://api.chess.com/pub/player/" + encodeURIComponent(username), {
        headers: { "Accept": "application/json" }
      });
      if (profileResponse.status === 404) throw new Error("Chess.com username not found.");
      if (!profileResponse.ok) throw new Error("Chess.com profile lookup failed (" + profileResponse.status + ").");
      const publicProfile = await profileResponse.json();
      if (!publicProfile.username) throw new Error("Chess.com did not return a valid public profile.");
      const statsResponse = await fetch("https://api.chess.com/pub/player/" + encodeURIComponent(username) + "/stats", {
        headers: { "Accept": "application/json" }
      });
      if (!statsResponse.ok) throw new Error("Could not retrieve Chess.com ratings. Please try again.");
      const stats = await statsResponse.json();
      const rating = key => Number.isInteger(stats?.[key]?.last?.rating) ? stats[key].last.rating : null;
      const values = {
        chesscom_username: publicProfile.username,
        chesscom_blitz_rating: rating("chess_blitz"),
        chesscom_rapid_rating: rating("chess_rapid"),
        chesscom_bullet_rating: rating("chess_bullet"),
        chesscom_linked_at: new Date().toISOString()
      };
      const { error } = await client.from("player_profiles").update(values).eq("user_id", currentUser.id);
      if (error) throw error;
      renderChessComLink(values);
    } catch (error) {
      message(chessComLinkStatus, error.message || "Could not connect Chess.com profile.");
    } finally {
      setBusy(chessComLinkButton, false, "CHECKING…", "CONNECT");
    }
  });

  function renderTitleOptions(titles, equippedTitle) {
    const select = document.getElementById("title-select");
    const equipped = document.getElementById("account-equipped-title");
    if (!select || !equipped) return;
    select.replaceChildren();
    const none = document.createElement("option");
    none.value = "";
    none.textContent = "NONE";
    select.appendChild(none);
    titles.forEach(title => {
      const option = document.createElement("option");
      option.value = title;
      option.textContent = title;
      select.appendChild(option);
    });
    select.value = titles.includes(equippedTitle) ? equippedTitle : "";
    equipped.textContent = select.value || "NONE";
    const button = document.getElementById("equip-title-button");
    if (button) button.disabled = titles.length === 0;
  }

  const equipTitleButton = document.getElementById("equip-title-button");
  if (equipTitleButton) equipTitleButton.addEventListener("click", async () => {
    if (!currentUser) return;
    const select = document.getElementById("title-select");
    const titleStatus = document.getElementById("title-message");
    const chosenTitle = select ? select.value : "";
    setBusy(equipTitleButton, true, "SAVING…", "EQUIP TITLE");
    message(titleStatus, "Saving your equipped title…");
    const { data, error } = await client.rpc("equip_player_title", { p_title: chosenTitle || null });
    if (error) {
      message(titleStatus, "Could not equip title: " + error.message);
    } else {
      const savedTitle = typeof data === "string" ? data : (data || "");
      const display = document.getElementById("account-equipped-title");
      if (display) display.textContent = savedTitle || "NONE";
      if (select) select.value = savedTitle;
      message(titleStatus, savedTitle ? "Title equipped successfully!" : "Your title has been removed.");
      loadPublicProfiles();
    }
    setBusy(equipTitleButton, false, "SAVING…", "EQUIP TITLE");
  });

  const titleSelect = document.getElementById("title-select");
  if (titleSelect) titleSelect.addEventListener("change", () => {
    const equipped = document.getElementById("account-equipped-title");
    if (equipped) equipped.textContent = titleSelect.value || "NONE";
  });

  function setSummaryAvatar(url, displayName) {
    if (!summaryAvatarImage || !summaryAvatarFallback) return;
    if (url) {
      summaryAvatarImage.src = url;
      summaryAvatarImage.hidden = false;
      summaryAvatarFallback.hidden = true;
    } else {
      summaryAvatarImage.removeAttribute("src");
      summaryAvatarImage.hidden = true;
      summaryAvatarFallback.hidden = false;
      summaryAvatarFallback.textContent = (displayName || "P").trim().charAt(0).toUpperCase() || "P";
    }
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
        setSummaryAvatar(avatarUrl, nameInput.value || "Player");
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
        setSummaryAvatar(null, nameInput.value || "Player");
        avatarStatus("Avatar removed.");
        loadPublicProfiles();
      } catch (error) {
        avatarStatus("Could not remove avatar: " + (error.message || "Please try again."));
      } finally {
        removeAvatarButton.disabled = false;
      }
    });
  }

  function openPublicProfile(profile) {
    if (!publicProfileDialog || !profile) return;
    const name = profile.display_name || "Player";
    document.getElementById("public-profile-name").textContent = name;
    document.getElementById("public-profile-id").textContent = profile.player_id || "ID unavailable";
    document.getElementById("public-profile-level").textContent = String(profile.boss_level || 1);
    document.getElementById("public-profile-coins").textContent =
      profile.is_developer === true ? "∞" : Number(profile.coins || 0).toLocaleString();
    const publicTitles = Array.isArray(profile.unlocked_titles) ? profile.unlocked_titles : [];
    document.getElementById("public-profile-titles").textContent = publicTitles.length ? publicTitles.join(" · ") : "No titles unlocked yet";
    const publicAchievements = Array.isArray(profile.unlocked_achievements) ? profile.unlocked_achievements : [];
    const publicAchievementDisplay = document.getElementById("public-profile-achievements");
    if (publicAchievementDisplay) publicAchievementDisplay.textContent = publicAchievements.length ? publicAchievements.join(" · ") : "No achievements unlocked yet";
    document.getElementById("public-profile-equipped").textContent = profile.equipped_title || "NONE";
    const avatar = document.getElementById("public-profile-avatar");
    const oldImage = avatar.querySelector("img");
    if (oldImage) oldImage.remove();
    const fallback = document.getElementById("public-profile-avatar-fallback");
    fallback.hidden = true;
    if (profile.avatar_url) {
      const image = document.createElement("img");
      image.src = profile.avatar_url;
      image.alt = name + " avatar";
      image.onerror = () => { image.remove(); fallback.hidden = false; };
      avatar.appendChild(image);
    } else fallback.hidden = false;
    fallback.textContent = name.trim().charAt(0).toUpperCase() || "P";
    const badges = document.getElementById("public-profile-badges");
    badges.replaceChildren();
    if (profile.is_verified === true) {
      const badge = document.createElement("span");
      badge.className = "verified-developer-badge verified-test-badge";
      badge.textContent = "✓ VERIFIED TEST ACCOUNT";
      badges.appendChild(badge);
    }
    if (profile.is_developer === true) {
      const badge = document.createElement("span");
      badge.className = "verified-developer-badge";
      badge.textContent = "✓ VERIFIED DEVELOPER";
      badges.appendChild(badge);
    }
    if (typeof publicProfileDialog.showModal === "function") publicProfileDialog.showModal();
    else publicProfileDialog.setAttribute("open", "");
  }

  if (publicProfileClose) publicProfileClose.addEventListener("click", () => publicProfileDialog.close());
  if (publicProfileDialog) publicProfileDialog.addEventListener("click", event => {
    if (event.target === publicProfileDialog) publicProfileDialog.close();
  });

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
      const nameRow = document.createElement("div");
      nameRow.className = "profile-name-line";
      const name = document.createElement("h3");
      name.textContent = profile.display_name || "Player";
      nameRow.appendChild(name);
      if (profile.is_verified === true) {
        const verifiedBadge = document.createElement("span");
        verifiedBadge.className = "verified-developer-badge verified-test-badge";
        verifiedBadge.textContent = "✓ VERIFIED TEST ACCOUNT";
        nameRow.appendChild(verifiedBadge);
      }
      if (profile.is_developer === true) {
        const devBadge = document.createElement("span");
        devBadge.className = "verified-developer-badge";
        devBadge.textContent = "✓ VERIFIED DEVELOPER";
        nameRow.appendChild(devBadge);
      }
      const id = document.createElement("p");
      id.className = "profile-player-id";
      id.textContent = profile.player_id || "ID unavailable";
      const stats = document.createElement("div");
      stats.className = "profile-player-stats";
      const level = document.createElement("span");
      level.className = "profile-level";
      level.textContent = "♛ BOSS LEVEL " + String(profile.boss_level || 1);
      const wallet = document.createElement("span");
      wallet.className = "profile-coins";
      wallet.innerHTML = '<span class="coin-symbol" aria-label="coins"></span><span>' + (profile.is_developer === true ? "∞ COINS" : Number(profile.coins || 0).toLocaleString() + " COINS") + "</span>";
      stats.append(level, wallet);
      const titleLine = document.createElement("p");
      titleLine.className = "profile-player-titles";
      const titles = Array.isArray(profile.unlocked_titles) ? profile.unlocked_titles : [];
      titleLine.textContent = titles.length ? "🏆 " + titles.join(" · ") : "No titles unlocked yet";
      const equippedLine = document.createElement("p");
      equippedLine.className = "profile-player-equipped";
      equippedLine.textContent = "★ " + (profile.equipped_title || "NO TITLE EQUIPPED");
      const achievementsLine = document.createElement("p");
      achievementsLine.className = "profile-player-titles";
      const achievements = Array.isArray(profile.unlocked_achievements) ? profile.unlocked_achievements : [];
      achievementsLine.textContent = achievements.length ? "🏅 " + achievements.join(" · ") : "No achievements unlocked yet";
      details.append(nameRow, id, stats, equippedLine, titleLine, achievementsLine);
      const viewButton = document.createElement("button");
      viewButton.type = "button";
      viewButton.className = "button secondary profile-view-button";
      viewButton.textContent = "VIEW PROFILE";
      viewButton.addEventListener("click", () => openPublicProfile(profile));
      card.append(avatar, details, viewButton);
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

  window.addEventListener("illegal-chess-achievement-unlocked", async event => {
    if (event.detail?.name !== "PLAY THE DEV" || !currentUser) return;
    const { data } = await client.from("player_profiles")
      .select("unlocked_achievements").eq("user_id", currentUser.id).single();
    const achievements = Array.isArray(data?.unlocked_achievements) ? data.unlocked_achievements : [];
    const display = document.getElementById("account-unlocked-achievements");
    if (display) display.textContent = achievements.length ? achievements.join(" · ") : "No achievements yet";
    loadPublicProfiles();
  });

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

  function setAuthMode(mode) {
    authMode = mode;
    const isLogin = mode === "login";
    if (authFormTitle) authFormTitle.textContent = isLogin ? "WELCOME BACK" : "CREATE YOUR ACCOUNT";
    emailSignupButton.hidden = isLogin;
    emailLoginButton.hidden = !isLogin;
    if (accountSwitchPrompt) {
      accountSwitchPrompt.innerHTML = isLogin
        ? "New here? <button class=\"account-text-link\" id=\"switch-to-signup\" type=\"button\">Create an account</button>"
        : "Already a member? <button class=\"account-text-link\" id=\"switch-to-login\" type=\"button\">Log in here</button>";
      const switchButton = accountSwitchPrompt.querySelector("button");
      if (switchButton) switchButton.addEventListener("click", () => setAuthMode(isLogin ? "signup" : "login"));
    }
    message(authMessage, isLogin ? "Log in with your email and password." : "Create your account with Google or email.");
  }
  if (switchToLoginButton) switchToLoginButton.addEventListener("click", () => setAuthMode("login"));

  emailSignupButton.addEventListener("click", async () => {
    const { email, password } = emailCredentials();
    if (!emailInput.checkValidity()) { emailInput.reportValidity(); return; }
    if (!validatePassword(password)) {
      message(authMessage, "Use at least 8 characters with lowercase, uppercase, a number, and a symbol.");
      passwordInput.focus();
      return;
    }
    setBusy(emailSignupButton, true, "CREATING…", "CREATE ACCOUNT");
    message(authMessage, "Creating your account…");
    const { data, error } = await client.auth.signUp({
      email, password, options: { emailRedirectTo: SITE_URL + "/" }
    });
    if (error) message(authMessage, "Could not create account: " + error.message);
    else if (data.session && data.user) {
      message(authMessage, "Account created. Loading your player profile…");
      await loadProfile(data.user);
    } else message(authMessage, "Account created! Check your inbox to confirm your email, then log in.");
    setBusy(emailSignupButton, false, "CREATING…", "CREATE ACCOUNT");
  });

  emailForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const { email, password } = emailCredentials();
    if (!emailInput.checkValidity()) { emailInput.reportValidity(); return; }
    if (!password) { passwordInput.reportValidity(); return; }
    setBusy(emailLoginButton, true, "LOGGING IN…", "LOG IN");
    message(authMessage, "Signing in…");
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) message(authMessage, "Could not log in: " + error.message);
    else if (data.user) await loadProfile(data.user);
    setBusy(emailLoginButton, false, "LOGGING IN…", "LOG IN");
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

  if (editAccountButton) editAccountButton.addEventListener("click", () => {
    accountEditPanel.hidden = false;
    editAccountButton.hidden = true;
    nameInput.focus();
  });
  if (cancelAccountEditButton) cancelAccountEditButton.addEventListener("click", () => {
    nameInput.value = savedDisplayName;
    accountEditPanel.hidden = true;
    editAccountButton.hidden = false;
    message(profileMessage, "");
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
    if (developerNameLocked) { message(profileMessage, "Your verified Developer username is locked."); return; }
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
    else {
      savedDisplayName = displayName;
      if (summaryName) summaryName.textContent = displayName;
      setAvatar(avatarImage && !avatarImage.hidden ? avatarImage.src : null, displayName);
      setSummaryAvatar(avatarImage && !avatarImage.hidden ? avatarImage.src : null, displayName);
      message(profileMessage, "Display name saved.");
      accountEditPanel.hidden = true;
      editAccountButton.hidden = false;
      loadPublicProfiles();
    }
    setBusy(saveNameButton, false, "SAVING…", "SAVE");
  });

  setAuthMode("signup");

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
