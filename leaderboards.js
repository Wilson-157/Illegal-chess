(() => {
  "use strict";
  const db = window.illegalChessSupabase;
  const nav = document.querySelector(".topbar nav");
  const main = document.querySelector("main");
  if (!nav || !main) return;

  const style = document.createElement("style");
  style.textContent = `
    .leaderboard-screen{max-width:1000px;margin:0 auto;padding:42px 20px 70px}
    .leaderboard-panel{background:rgba(17,19,35,.9);border:1px solid rgba(157,122,255,.28);border-radius:18px;padding:22px;margin:24px auto;max-width:850px}
    .leaderboard-controls{display:flex;gap:10px;flex-wrap:wrap;margin:16px 0}
    .leaderboard-controls select{background:#171a30;color:#fff;border:1px solid #51466f;border-radius:10px;padding:12px;min-width:145px}
    .leaderboard-list{display:grid;gap:10px}
    .leaderboard-row{display:grid;grid-template-columns:42px 1fr auto;align-items:center;gap:12px;padding:13px;border:1px solid rgba(157,122,255,.16);border-radius:12px;background:rgba(255,255,255,.025)}
    .leaderboard-rank{font-weight:900;color:#c7a8ff;font-size:18px}
    .leaderboard-player{display:flex;align-items:center;gap:10px;min-width:0}
    .leaderboard-avatar{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:#292344;overflow:hidden;flex:none;font-weight:800}
    .leaderboard-avatar img{width:100%;height:100%;object-fit:cover}
    .leaderboard-player strong{display:block;overflow-wrap:anywhere}
    .leaderboard-player small{color:#9d98b1}
    .leaderboard-score{font-weight:900;text-align:right;white-space:nowrap}
    .leaderboard-status,.recent-match-status{color:#aaa5bd;line-height:1.5}
    .recent-match-panel{margin:22px 0 8px;padding:16px;border:1px solid rgba(157,122,255,.22);border-radius:14px;background:rgba(12,14,27,.7)}
    .recent-match-list{display:grid;gap:8px;margin-top:12px}
    .recent-match-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.04)}
    .recent-match-row small{display:block;color:#aaa5bd;margin-top:3px}
    .recent-match-result{font-weight:900;color:#68e6a2}
    .recent-match-note{font-size:12px;color:#aaa5bd;line-height:1.5;margin:12px 0 0}
    @media(max-width:560px){.leaderboard-panel{padding:15px}.leaderboard-row{grid-template-columns:32px 1fr auto;gap:8px;padding:10px}.leaderboard-score{font-size:13px}}
  `;
  document.head.appendChild(style);

  if (!document.getElementById("leaderboard-nav")) {
    const button=document.createElement("button");
    button.id="leaderboard-nav";button.type="button";button.className="nav-link";
    button.textContent="Leaderboard";nav.appendChild(button);
    button.addEventListener("click",showLeaderboard);
  }
  const section=document.createElement("section");
  section.id="leaderboard";section.className="screen leaderboard-screen";
  section.innerHTML=`
    <div class="section-heading">
      <div class="eyebrow">THE GLOBAL PLAYER RACE</div>
      <h2>LEADERBOARDS</h2>
      <p>Compete across coins, boss clears, victories and puzzles.</p>
    </div>
    <div class="leaderboard-panel">
      <div class="leaderboard-controls">
        <label>Period <select id="leaderboard-period">
          <option value="daily">Daily</option><option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option><option value="global" selected>Global · All-time</option>
        </select></label>
        <label>Category <select id="leaderboard-category">
          <option value="coins">Reward coins</option><option value="boss_level">Highest boss defeated</option>
          <option value="match_wins">Boss battle wins</option><option value="boss_victories">Boss victories</option>
          <option value="puzzles_solved">Puzzles solved</option>
        </select></label>
        <button class="button secondary" id="leaderboard-refresh" type="button">↻ REFRESH</button>
      </div>
      <p class="leaderboard-status" id="leaderboard-status" role="status">Loading leaderboard…</p>
      <div class="leaderboard-list" id="leaderboard-list"></div>
      <p class="recent-match-note">Rankings use verified boss and puzzle rewards recorded from this update onward. Reward coins include boss and puzzle rewards. Boss battle wins count first-time verified clears; online PvP results will be added when live board gameplay is available.</p>
    </div>
    <button class="button secondary back-home" id="leaderboard-back" type="button">← BACK HOME</button>`;
  main.appendChild(section);

  function showLeaderboard(){
    document.querySelectorAll(".screen").forEach(node=>node.classList.toggle("active",node.id==="leaderboard"));
    document.querySelectorAll("[data-screen]").forEach(node=>node.classList.remove("active"));
    document.getElementById("leaderboard-nav")?.classList.add("active");
    window.scrollTo({top:0,behavior:"smooth"});
    loadLeaderboard();
  }
  document.getElementById("leaderboard-back").addEventListener("click",()=>document.querySelector('[data-screen="home"]')?.click());
  const period=document.getElementById("leaderboard-period");
  const category=document.getElementById("leaderboard-category");
  const list=document.getElementById("leaderboard-list");
  const status=document.getElementById("leaderboard-status");
  document.getElementById("leaderboard-refresh").addEventListener("click",loadLeaderboard);
  period.addEventListener("change",loadLeaderboard);category.addEventListener("change",loadLeaderboard);

  function renderRows(rows){
    list.replaceChildren();
    if(!rows.length){status.textContent="No verified activity for this period yet. Go defeat a boss or solve a puzzle!";return;}
    status.textContent="Top "+rows.length+" players";
    rows.forEach(player=>{
      const row=document.createElement("article");row.className="leaderboard-row";
      const rank=document.createElement("div");rank.className="leaderboard-rank";rank.textContent="#"+player.rank;
      const identity=document.createElement("div");identity.className="leaderboard-player";
      const avatar=document.createElement("div");avatar.className="leaderboard-avatar";
      avatar.textContent=(player.display_name||"P").trim().charAt(0).toUpperCase()||"P";
      if(player.avatar_url){const img=document.createElement("img");img.src=player.avatar_url;img.alt="";img.onerror=()=>img.remove();avatar.replaceChildren(img);}
      const name=document.createElement("div");const strong=document.createElement("strong");strong.textContent=player.display_name||"Player";
      const small=document.createElement("small");small.textContent=player.player_id||"";
      name.append(strong,small);identity.append(avatar,name);
      const score=document.createElement("div");score.className="leaderboard-score";
      const key=category.value;
      score.textContent=key==="boss_level"?"Level "+Number(player.score).toLocaleString():Number(player.score).toLocaleString();
      row.append(rank,identity,score);list.appendChild(row);
    });
  }
  async function loadLeaderboard(){
    if(!db){status.textContent="Sign in service unavailable. Refresh the page.";return;}
    status.textContent="Loading leaderboard…";list.replaceChildren();
    const {data,error}=await db.rpc("get_player_leaderboard",{p_period:period.value,p_category:category.value});
    if(error){status.textContent="Could not load leaderboard: "+error.message;return;}
    renderRows(Array.isArray(data)?data:[]);
  }
  if(!window.__illegalChessLeaderboardProfileObserver){
    const dialog=document.getElementById("public-profile-dialog");
    if(dialog){
      const panel=document.createElement("section");panel.className="recent-match-panel";
      panel.innerHTML='<strong>RECENT MATCHES</strong><p class="recent-match-status">Loading match history…</p><div class="recent-match-list"></div><p class="recent-match-note">Only verified boss victories are currently recorded. Losses, draws and online PvP results are not yet available.</p>';
      const note=dialog.querySelector(".public-profile-note");
      if(note)dialog.insertBefore(panel,note);else dialog.appendChild(panel);
      const observer=new MutationObserver(async()=>{
        if(!dialog.open)return;
        const playerId=document.getElementById("public-profile-id")?.textContent?.trim();
        const matchStatus=panel.querySelector(".recent-match-status");
        const matchList=panel.querySelector(".recent-match-list");
        matchStatus.textContent="Loading recent matches…";matchList.replaceChildren();
        if(!db||!playerId||playerId==="ID unavailable"){matchStatus.textContent="Match history unavailable.";return;}
        const {data,error}=await db.rpc("get_public_player_matches",{p_player_id:playerId});
        if(error){matchStatus.textContent="Could not load recent matches.";return;}
        if(!Array.isArray(data)||!data.length){matchStatus.textContent="No recorded matches yet.";return;}
        matchStatus.textContent=data.length+" verified boss victory"+(data.length===1?"":"ies");
        data.forEach(match=>{
          const row=document.createElement("div");row.className="recent-match-row";
          const info=document.createElement("div");const who=document.createElement("strong");who.textContent="vs "+(match.opponent_name||"Unknown opponent");
          const date=document.createElement("small");date.textContent=new Date(match.played_at).toLocaleString();
          info.append(who,date);const result=document.createElement("span");result.className="recent-match-result";result.textContent="WIN";
          row.append(info,result);matchList.appendChild(row);
        });
      });
      observer.observe(dialog,{attributes:true,attributeFilter:["open"]});
      window.__illegalChessLeaderboardProfileObserver=observer;
    }
  }
  loadLeaderboard();
})();