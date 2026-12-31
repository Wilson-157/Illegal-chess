(() => {
  "use strict";
  const status = document.getElementById("oauth-status");
  const REDIRECT_URI = "https://illegalchess.pages.dev/chesscom-callback.html";
  const SUPABASE_URL = "https://diuvhrkpsjjxmhtckugs.supabase.co";
  const SUPABASE_KEY = "sb_publishable_JdN7myla_2KN1PaeYN_EuQ_cMQyTWzf";

  const say = text => { status.textContent = text; };
  const params = new URLSearchParams(location.search);
  const code = params.get("code");
  const returnedState = params.get("state");
  const savedState = sessionStorage.getItem("chesscom_oauth_state");
  const verifier = sessionStorage.getItem("chesscom_code_verifier");
  sessionStorage.removeItem("chesscom_oauth_state");
  sessionStorage.removeItem("chesscom_code_verifier");

  if (params.get("error")) {
    say("Chess.com authorization was not completed: " + (params.get("error_description") || params.get("error")));
  } else if (!code || !returnedState || !savedState || returnedState !== savedState || !verifier) {
    say("Authorization could not be verified. Please return to ILLEGAL CHESS and try again.");
  } else {
    finish();
  }

  async function finish() {
    try {
      const tokenResponse = await fetch("/api/chesscom/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, code_verifier: verifier })
      });
      const token = await tokenResponse.json();
      if (!tokenResponse.ok || !token.access_token) {
        throw new Error(token.error_description || token.error || "Token exchange failed. Check the OAuth app configuration.");
      }

      const userResponse = await fetch("https://oauth.chess.com/userinfo", {
        headers: { "Authorization": "Bearer " + token.access_token, "Accept": "application/json" }
      });
      if (!userResponse.ok) throw new Error("Chess.com identity lookup failed (" + userResponse.status + ").");
      const identity = await userResponse.json();
      const username = identity.preferred_username || identity.username || identity.nickname;
      if (!username) throw new Error("Chess.com did not return a public username.");

      const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData?.session?.user;
      if (!user) {
        sessionStorage.setItem("chesscom_verified_username", username);
        say("Chess.com authorization succeeded for " + username + ". Sign in to ILLEGAL CHESS, then connect this verified profile from your account.");
        return;
      }

      const { error } = await supabase.from("player_profiles").update({
        chesscom_username: username,
        chesscom_linked_at: new Date().toISOString()
      }).eq("user_id", user.id);
      if (error) throw error;
      say("Chess.com profile @" + username + " was successfully linked to your ILLEGAL CHESS account.");
    } catch (error) {
      say(error.message || "Could not complete Chess.com authorization.");
    }
  }
})();
