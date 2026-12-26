(() => {
  "use strict";

  const SUPABASE_URL = "https://diuvhrkpsjjxmhtckugs.supabase.co";
  const SUPABASE_KEY = "sb_publishable_JdN7myla_2KN1PaeYN_EuQ_cMQyTWzf";
  if (!window.supabase?.createClient) return;
  const db = window.illegalChessSupabase || window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  const style = document.createElement("style");
  style.textContent = `
    .online-screen{max-width:900px;margin:0 auto;padding:42px 20px 70px}
    .online-card{background:rgba(17,19,35,.88);border:1px solid rgba(157,122,255,.28);border-radius:18px;padding:26px;max-width:620px;margin:24px auto;text-align:center;box-shadow:0 18px 60px rgba(0,0,0,.24)}
    .online-status{min-height:56px;color:#d7d2e8;line-height:1.6;margin:18px 0}
    .online-actions{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
    .online-note{color:#9995aa;font-size:13px;line-height:1.5;margin-top:18px}
    .invite-overlay{position:fixed;inset:0;background:rgba(4,5,12,.82);z-index:9999;display:grid;place-items:center;padding:20px}
    .invite-overlay[hidden]{display:none}
    .invite-dialog{width:min(100%,420px);background:#141629;border:1px solid #9b79ff;border-radius:18px;padding:26px;text-align:center;box-shadow:0 0 45px rgba(137,93,255,.25)}
    .invite-dialog h3{margin:0 0 10px;font-size:24px}
    .invite-dialog p{color:#c9c4da;line-height:1.5}
    .online-pulse{display:inline-block;width:9px;height:9px;border-radius:50%;background:#58e39a;margin-right:8px;box-shadow:0 0 12px #58e39a}
  `;
  document.head.appendChild(style);

  const nav = document.querySelector(".topbar nav");
  if (nav && !document.getElementById("online-nav")) {
    const item = document.createElement("button");
    item.id = "online-nav";
    item.className = "nav-link";
    item.type = "button";
    item.textContent = "Online";
    nav.appendChild(item);
  }

  const homeActions = document.querySelector(".hero-actions");
  if (homeActions && !document.getElementById("play-random-online")) {
    const randomButton = document.createElement("button");
    randomButton.id = "play-random-online";
    randomButton.className = "button secondary";
    randomButton.type = "button";
    randomButton.textContent = "PLAY WITH RANDOM PERSON";
    homeActions.appendChild(randomButton);
  }

  const main = document.querySelector("main");
  const section = document.createElement("section");
  section.id = "online";
  section.className = "screen online-screen";
  section.innerHTML = `
    <div class="section-heading">
      <div class="eyebrow">LIVE PLAYER MATCHMAKING</div>
      <h2>PLAY WITH A RANDOM PERSON</h2>
      <p>Find another player who is online and looking for a match.</p>
    </div>
    <div class="online-card">
      <div><span class="online-pulse"></span><strong id="online-connection">NOT SEARCHING</strong></div>
      <p class="online-status" id="online-status" role="status">Sign in, then start searching. Your opponent must approve the invitation before a match can begin.</p>
      <div class="online-actions">
        <button class="button primary" id="online-start" type="button">FIND A PLAYER</button>
        <button class="button secondary" id="online-cancel" type="button" hidden>CANCEL SEARCH</button>
      </div>
      <p class="online-note">Only players actively searching are invited. Requests expire after 30 seconds. You can decline any invitation.</p>
    </div>
    <div class="online-card" id="online-match-card" hidden>
      <div class="eyebrow">INVITATION ACCEPTED</div>
      <h3 id="online-match-title">MATCH READY</h3>
      <p id="online-match-copy" class="online-status"></p>
    </div>
    <button class="button secondary back-home" id="online-back" type="button">← BACK HOME</button>
    <div class="invite-overlay" id="invite-overlay" hidden>
      <div class="invite-dialog" role="dialog" aria-modal="true" aria-labelledby="invite-title">
        <div class="eyebrow">CHESS INVITATION</div>
        <h3 id="invite-title">A PLAYER WANTS TO PLAY</h3>
        <p id="invite-copy">Someone invited you to a match.</p>
        <div class="online-actions">
          <button class="button primary" id="invite-accept" type="button">ACCEPT</button>
          <button class="button secondary" id="invite-decline" type="button">DECLINE</button>
        </div>
      </div>
    </div>`;
  if (main) main.appendChild(section);

  const startButton = document.getElementById("online-start");
  const cancelButton = document.getElementById("online-cancel");
  const statusText = document.getElementById("online-status");
  const connectionText = document.getElementById("online-connection");
  const inviteOverlay = document.getElementById("invite-overlay");
  const inviteCopy = document.getElementById("invite-copy");
  const acceptButton = document.getElementById("invite-accept");
  const declineButton = document.getElementById("invite-decline");
  const matchCard = document.getElementById("online-match-card");

  let user = null;
  let queued = false;
  let activeInvite = null;
  let lastSeenInvite = "";
  let pollHandle = null;
  let heartbeatHandle = null;
  let busy = false;

  function showOnline() {
    document.querySelectorAll(".screen").forEach(node => node.classList.toggle("active", node.id === "online"));
    document.querySelectorAll("[data-screen]").forEach(node => node.classList.remove("active"));
    document.getElementById("online-nav")?.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setStatus(text) {
    statusText.textContent = text;
  }

  function setSearching(value) {
    queued = value;
    connectionText.textContent = value ? "SEARCHING FOR PLAYERS" : "NOT SEARCHING";
    startButton.hidden = value;
    cancelButton.hidden = !value;
  }

  async function getProfile() {
    if (!user) return null;
    const { data, error } = await db.from("player_profiles")
      .select("player_id,display_name")
      .eq("user_id", user.id)
      .single();
    if (error) throw error;
    return data;
  }

  async function joinQueue() {
    if (!user) {
      setStatus("Please sign in first. Opening your account page…");
      document.querySelector('[data-screen="account"]')?.click();
      return;
    }
    try {
      const profile = await getProfile();
      const { error } = await db.rpc("join_matchmaking");
      if (error) throw error;
      matchCard.hidden = true;
      setSearching(true);
      setStatus("You're in the queue. Waiting for another online player…");
      if (!pollHandle) pollHandle = window.setInterval(poll, 2500);
      if (!heartbeatHandle) heartbeatHandle = window.setInterval(heartbeat, 15000);
      await poll();
    } catch (error) {
      setStatus("Could not start matchmaking: " + (error.message || "Please try again."));
    }
  }

  async function heartbeat() {
    if (!queued || !user) return;
    const { error } = await db.rpc("heartbeat_matchmaking");
    if (error) setStatus("Connection issue. Trying to reconnect…");
  }

  async function poll() {
    if (!queued || !user || busy) return;
    busy = true;
    try {
      const { data: rows, error } = await db.from("match_invitations")
        .select("id,sender_id,recipient_id,sender_name,recipient_name,status,match_id,created_at,expires_at")
        .or("sender_id.eq." + user.id + ",recipient_id.eq." + user.id)
        .order("created_at", { ascending: false })
        .limit(12);
      if (error) throw error;
      const invitations = rows || [];
      const incoming = invitations.find(row => row.recipient_id === user.id && row.status === "pending" && new Date(row.expires_at).getTime() > Date.now());

      if (incoming) {
        activeInvite = incoming;
        inviteCopy.textContent = incoming.sender_name + " wants to play a chess match with you. Accept?";
        inviteOverlay.hidden = false;
        setStatus("An invitation is waiting for your approval.");
        busy = false;
        return;
      }

      inviteOverlay.hidden = true;
      activeInvite = null;
      const outgoing = invitations.find(row => row.sender_id === user.id);
      if (outgoing?.status === "pending") {
        setStatus("Invitation sent to " + outgoing.recipient_name + ". Waiting for approval…");
        busy = false;
        return;
      }
      if (outgoing?.status === "accepted") {
        setSearching(false);
        stopTimers();
        matchCard.hidden = false;
        document.getElementById("online-match-title").textContent = "THEY ACCEPTED!";
        document.getElementById("online-match-copy").textContent =
          outgoing.recipient_name + " accepted your invitation. Match ID: " + outgoing.match_id +
          ". The invitation and acceptance flow is ready; synchronized online board moves are the next multiplayer step.";
        busy = false;
        return;
      }
      if (outgoing?.status === "declined") {
        setStatus("They declined. Looking for another player…");
      } else if (outgoing?.status === "expired") {
        setStatus("That invitation expired. Looking for another player…");
      }

      const { data: found, error: findError } = await db.rpc("find_matchmaking_opponent");
      if (findError) throw findError;
      if (Array.isArray(found) && found.length) {
        setStatus("Invitation sent to " + (found[0].opponent_name || "a player") + ". Waiting for approval…");
      } else if (!outgoing || outgoing.status !== "pending") {
        setStatus("You're in the queue. Waiting for another online player…");
      }
    } catch (error) {
      setStatus("Matchmaking paused: " + (error.message || "Connection problem."));
    } finally {
      busy = false;
    }
  }

  async function respond(accept) {
    if (!activeInvite || busy) return;
    busy = true;
    acceptButton.disabled = true;
    declineButton.disabled = true;
    try {
      const { data, error } = await db.rpc("respond_match_invitation", {
        p_invitation_id: activeInvite.id,
        p_accept: accept
      });
      if (error) throw error;
      inviteOverlay.hidden = true;
      const opponent = activeInvite.sender_name;
      activeInvite = null;
      if (accept) {
        setSearching(false);
        stopTimers();
        matchCard.hidden = false;
        document.getElementById("online-match-title").textContent = "INVITATION ACCEPTED";
        document.getElementById("online-match-copy").textContent =
          "You accepted " + opponent + "'s invitation. Match ID: " + (data || "created") +
          ". Synchronized online board moves are the next multiplayer step.";
      } else {
        setStatus("Invitation declined. You are still searching for another player…");
      }
    } catch (error) {
      setStatus("Could not respond: " + (error.message || "Please try again."));
    } finally {
      acceptButton.disabled = false;
      declineButton.disabled = false;
      busy = false;
    }
  }

  async function cancelSearch() {
    if (!user) return;
    await db.rpc("leave_matchmaking");
    setSearching(false);
    inviteOverlay.hidden = true;
    activeInvite = null;
    stopTimers();
    setStatus("Search cancelled.");
  }

  function stopTimers() {
    if (pollHandle) window.clearInterval(pollHandle);
    if (heartbeatHandle) window.clearInterval(heartbeatHandle);
    pollHandle = null;
    heartbeatHandle = null;
  }

  document.getElementById("online-nav")?.addEventListener("click", showOnline);
  document.getElementById("play-random-online")?.addEventListener("click", showOnline);
  document.getElementById("online-back")?.addEventListener("click", () => document.querySelector('[data-screen="home"]')?.click());
  startButton.addEventListener("click", joinQueue);
  cancelButton.addEventListener("click", cancelSearch);
  acceptButton.addEventListener("click", () => respond(true));
  declineButton.addEventListener("click", () => respond(false));

  db.auth.onAuthStateChange((_event, session) => {
    user = session?.user || null;
    if (!user && queued) cancelSearch();
  });
  db.auth.getSession().then(({ data }) => { user = data.session?.user || null; });
})();