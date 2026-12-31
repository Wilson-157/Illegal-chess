const knightmareArt = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><ellipse cx="120" cy="218" rx="78" ry="9" fill="#08080b"/><path d="M42 188h156l-12 32H54z" fill="#09090c" stroke="#77717f" stroke-width="4"/><path d="M66 188c4-17 12-30 27-41l-8-15-21-15 12-16 22 9 8-26 17 8 12-37 18 7 7 29 22 12-9 16-18-3 5 17 18 11-8 44z" fill="#111116" stroke="#050507" stroke-width="6" stroke-linejoin="round"/><path d="M81 116l-17-17 13-16 21 11 8-25 15 7-5 28-15 22z" fill="#17171d" stroke="#050507" stroke-width="4" stroke-linejoin="round"/><path d="M132 76l-4-31 17-11 12 31-8 18z" fill="#111116" stroke="#050507" stroke-width="5" stroke-linejoin="round"/><path d="M91 119l-18-3-7 10 23 14 13-8z" fill="#08080b"/><path d="M116 124c15-7 31-5 43 4l-9 15-28-2z" fill="#08080b"/><path d="M148 104l18 4-4 12-18-4z" fill="#050507"/><circle cx="151" cy="110" r="3.5" fill="#d8d0e8"/><path d="M62 188h116" stroke="#77717f" stroke-width="3" stroke-linecap="round"/></svg>');

const geoArt = "data:image/webp;base64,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";

const wilsonArt = "assets/wilson-evil-twin.svg";

const bosses = [
  {level:1,name:"GothamChess",icon:"♛",sprite:"https://images.chesscomfiles.com/uploads/v1/user/99160738.5f902cbb.160x160o.367c1d9b4a8d.png",description:"The official Chess.com GothamChess-Bot portrait. He plays fairly and never cheats.",reward:"Queen Spawner",title:"THE GRANDMASTER",quote:"Chatgpt has did 999 blunders today, can you do more than him?"},
  {level:2,name:"Geo",icon:"◆",sprite:geoArt,description:"The default Geometry Dash cube. Uses original GD-style blocks and spikes.",reward:"Block Placer — both block types",title:"GEOMETRY BREAKER",quote:"You thought this board was safe? Watch your step!"},
  {level:3,name:"Gemini",icon:"✦",description:"Gemini’s official four-point sparkle logo.",reward:"Gun",title:"AI OVERLORD",quote:"I've calculated your next move. Have you?"},
  {level:4,name:"ChatGPT",icon:"✦",sprite:"https://upload.wikimedia.org/wikipedia/commons/6/66/OpenAI_logo_2025_%28symbol%29.svg",description:"The chaos engine. Ten seconds. No rules. Then everything resets.",reward:"CHATGOT CHAOS",title:"CHATGPT CONQUEROR",quote:"Ten seconds. Unlimited chaos. Try not to break the universe."},
  {level:5,name:"Mittens",icon:"♟",sprite:"https://images.chesscomfiles.com/uploads/v1/chess_term/a67304b0-af01-11ed-b067-65a46aef286f.30b6b71e.630x354o.3ff51f34566f%402x.png",description:"The Chess.com Mittens cat portrait. No cheats. Just terrifying chess strength.",reward:"Body Swap",title:"CATASTROPHE",quote:"Meow. I don't need cheats to defeat you."},
  {level:6,name:"Knightmare",icon:"♘",portraitClass:"knightmare-symbol",description:"A simple black chess-knight piece with a classic horse-head silhouette.",reward:"Double Jump",title:"NIGHTMARE ENDER",quote:"Keep moving. I never miss a chance to catch you."},
  {level:10,name:"Wilson",icon:"♛",sprite:wilsonArt,description:"The Level 10 boss. His pieces are godly. His queen moves like a normal queen and can also jump in L-shapes: 2+1, 3+1, or 4+1 squares, in any direction.",reward:"Laser Queen",title:"THE DEVELOPER'S DOWNFALL",quote:"I don’t cheat. My pieces are just godly. 😎"}
];

const teamBoss = {
  level:100,
  name:"All Bosses Team Up",
  icon:"♚",
  reward:"Common Random Cheat · Legendary Random Cheat · Laser Queen",
  title:"IMPOSSIBLE VICTOR",
  quote:"ChatGPT: I'm literally playing against six bosses. 💀"
};

function bossPortrait(boss, className="boss-portrait"){
  if(boss.name==="ChatGPT" && boss.sprite){
    return '<span class="'+className+' chatgpt-portrait"><img src="'+boss.sprite+'" alt="Official OpenAI logo" loading="eager" referrerpolicy="no-referrer"></span>';
  }
  return boss.sprite
    ? '<img class="'+className+(boss.name==="Geo"?" geo-portrait":"")+'" src="'+boss.sprite+'" alt="'+boss.name+' original boss portrait" loading="eager" referrerpolicy="no-referrer">'
    : '<span class="boss-icon">'+boss.icon+'</span>';
}

const screens = [...document.querySelectorAll(".screen")];
function showScreen(name){
  screens.forEach(screen=>screen.classList.toggle("active",screen.id===name));
  document.querySelectorAll("[data-screen]").forEach(button=>button.classList.toggle("active",button.dataset.screen===name));
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-screen]").forEach(button=>button.addEventListener("click",()=>showScreen(button.dataset.screen)));
document.getElementById("play-button").addEventListener("click",()=>showScreen("levels"));

const bossGrid=document.getElementById("boss-grid");
bosses.forEach(boss=>{
  const card=document.createElement("article");
  card.className="boss-card";
  card.innerHTML=bossPortrait(boss)+ '<h3>LEVEL '+boss.level+' · '+boss.name+'</h3><p>'+boss.description+'</p><span class="reward">🏆 '+boss.reward+'</span>'+(boss.title?'<span class="boss-card-title">TITLE: '+boss.title+'</span>':'')+(boss.secretTitle?'<span class="boss-card-title secret">SECRET TITLE: '+boss.secretTitle+'</span>':'');
  bossGrid.appendChild(card);
});

const selectionGrid=document.getElementById("boss-select-grid");
const selectedName=document.getElementById("selected-boss-name");
const selectedQuote=document.getElementById("selected-boss-quote");
const selectedReward=document.getElementById("selected-boss-reward");
const playSelected=document.getElementById("selected-boss-play");
let selectedBoss=null;
let gothamCommentTimer=null;
function gothamCommentary(message){
  if(!selectedBoss||selectedBoss.name!=="GothamChess"||twoPlayerMode||onlineMatch)return;
  let panel=document.getElementById("gotham-commentary");
  if(!panel){
    const layout=document.querySelector(".game-layout");
    if(!layout)return;
    if(!document.getElementById("gotham-commentary-style")){
      const style=document.createElement("style");
      style.id="gotham-commentary-style";
      style.textContent=".game-layout{position:relative}#gotham-commentary[hidden]{display:none}#gotham-commentary{position:absolute;z-index:30;top:12px;left:12px;display:flex;align-items:flex-start;gap:10px;max-width:min(390px,calc(100% - 24px));padding:10px 13px;border:1px solid rgba(255,85,85,.65);border-radius:13px;background:rgba(13,12,18,.96);box-shadow:0 8px 28px rgba(0,0,0,.42);color:#fff;pointer-events:none;animation:gothamCommentIn .2s ease-out}#gotham-commentary img{width:48px;height:48px;flex:0 0 48px;object-fit:cover;border-radius:9px;border:2px solid #b52e38}#gotham-commentary .gotham-comment-name{display:block;margin-bottom:4px;color:#ff737b;font:800 10px Orbitron,sans-serif;letter-spacing:.8px}#gotham-commentary .gotham-comment-line{font-size:clamp(12px,2vw,15px);font-weight:800;line-height:1.35}@keyframes gothamCommentIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}@media(max-width:600px){#gotham-commentary{top:6px;left:6px;max-width:calc(100% - 12px);padding:7px 9px;gap:7px}#gotham-commentary img{width:38px;height:38px;flex-basis:38px}}";
      document.head.appendChild(style);
    }
    panel=document.createElement("div");
    panel.id="gotham-commentary";
    panel.setAttribute("role","status");
    panel.innerHTML='<img alt="GothamChess" src="'+(selectedBoss.sprite||"")+'"><div><span class="gotham-comment-name">GOTHAMCHESS · LIVE COMMENTARY</span><div class="gotham-comment-line"></div></div>';
    layout.insertBefore(panel,layout.firstChild);
  }
  const line=panel.querySelector(".gotham-comment-line");
  if(line)line.textContent=message;
  panel.hidden=false;
  clearTimeout(gothamCommentTimer);
  gothamCommentTimer=setTimeout(()=>{if(panel)panel.hidden=true;},4200);
}
const selectableBosses=[...bosses,teamBoss];

selectableBosses.forEach(boss=>{
  const card=document.createElement("button");
  card.type="button";
  card.className="boss-select-card";
  card.setAttribute("aria-pressed","false");
  card.innerHTML=bossPortrait(boss,"boss-portrait boss-select-portrait")+'<span class="select-indicator"></span><span class="boss-level">LEVEL '+boss.level+'</span><span class="boss-select-name">'+boss.name+'</span><span class="boss-select-reward">REWARD: '+boss.reward+'</span>'+(boss.title?'<span class="boss-select-reward">TITLE: '+boss.title+'</span>':'')+(boss.secretTitle?'<span class="boss-select-reward secret">SECRET: '+boss.secretTitle+'</span>':'');
  card.addEventListener("click",()=>{
    selectedBoss=boss;
    selectionGrid.querySelectorAll(".boss-select-card").forEach(item=>{
      const active=item===card;
      item.classList.toggle("selected",active);
      item.setAttribute("aria-pressed",String(active));
    });
    selectedName.textContent=boss.name.toUpperCase();
    selectedQuote.textContent='“'+boss.quote+'”';
    selectedReward.textContent="🏆 REWARD: "+boss.reward;
    playSelected.disabled=false;
  });
  selectionGrid.appendChild(card);
});

let chessGame=null;
let onlineMatch=null;
let onlineMovePending=false;
let onlineFinishNotified=false;
let selectedSquare=null;
let pendingPromotion=null;
let boardFlipped=false;
let twoPlayerMode=false;
let botThinking=false;
let bossRewardRequested=false;
let geoObstacles={};let geoBlocksPlaced=0;let matchCheats=[];let activeMatchCheat=null;let laserQueenMode=false;let matchCheatDeveloper=false;
const cheatReloadUntil={Sniper:0,Grenade:0};const cheatReloadPending={Sniper:false,Grenade:false};
const chessBoard=document.getElementById("chess-board");
const gameStatus=document.getElementById("game-status");
const gameTurn=document.getElementById("game-turn");
const moveHistory=document.getElementById("move-history");
const promotionPanel=document.getElementById("promotion-panel");
const promotionOptions=document.getElementById("promotion-options");
const pieceImages={
  wK:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wk.png",
  wQ:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wq.png",
  wR:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wr.png",
  wB:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wb.png",
  wN:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wn.png",
  wP:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/wp.png",
  bK:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bk.png",
  bQ:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bq.png",
  bR:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/br.png",
  bB:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bb.png",
  bN:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bn.png",
  bP:"https://images.chesscomfiles.com/chess-themes/pieces/neo/150/bp.png"
};
const pieceFallback={wK:"♔",wQ:"♕",wR:"♖",wB:"♗",wN:"♘",wP:"♙",bK:"♚",bQ:"♛",bR:"♜",bB:"♝",bN:"♞",bP:"♟"};
const files="abcdefgh";
function squareName(row,col){return files[col]+(8-row);}
function clearPromotion(){pendingPromotion=null;promotionPanel.hidden=true;promotionOptions.innerHTML="";}
async function claimBossVictoryReward(level){
  const db=window.illegalChessSupabase;
  if(!db)return;
  const {data,error}=await db.rpc("claim_boss_victory",{p_boss_level:level});
  if(error){
    gameStatus.textContent += " · Reward could not be saved.";
    return;
  }
  const titleList=document.getElementById("account-unlocked-titles");
  if(data?.unlocked_titles && titleList){
    titleList.textContent=data.unlocked_titles.length?data.unlocked_titles.join(" · "):"No titles yet";
  }
  if(data?.ok){
    const amount=Number(data.coins_awarded||0);
    let titleMessage=data.title_unlocked?" · TITLE UNLOCKED: "+data.title_unlocked:"";
    if(data.secret_title_unlocked) titleMessage+=" · SECRET TITLE: "+data.secret_title_unlocked;
    gameStatus.textContent += " · +"+amount.toLocaleString()+" coins!"+titleMessage;
    const accountCoins=document.getElementById("account-coins");
    if(accountCoins && accountCoins.textContent!=="∞" && Number.isFinite(Number(data.coins))){
      accountCoins.textContent=Number(data.coins).toLocaleString();
    }
  }else if(data?.reason==="already_claimed"){
    gameStatus.textContent += " · Victory reward already claimed.";
  }else{
    gameStatus.textContent += " · Reward unavailable.";
  }
}
function updateMatchStatus(){
  if(!chessGame)return;
  if(chessGame.in_checkmate()){
    if(onlineMatch){
      const winnerColor=chessGame.turn()==="w"?"b":"w";
      gameStatus.textContent="Checkmate — "+(winnerColor==="w"?"White":"Black")+" wins!";
      gameTurn.textContent="MATCH OVER";
      if(!onlineFinishNotified){onlineFinishNotified=true;window.dispatchEvent(new CustomEvent("illegal-chess-online-match-ended",{detail:{match_id:onlineMatch.id,winner_color:winnerColor,result:"checkmate"}}));}
      return;
    }
    const playerWon = !twoPlayerMode && chessGame.turn()==="b";
    gameStatus.textContent="Checkmate — "+(chessGame.turn()==="w"?"Black":"White")+" wins!";
    gameTurn.textContent="MATCH OVER";
    if(playerWon && selectedBoss && !bossRewardRequested){
      bossRewardRequested=true;
      claimBossVictoryReward(selectedBoss.level);
    }
  }else if(chessGame.in_stalemate()||chessGame.in_draw()){
    gameStatus.textContent="Draw game";
    gameTurn.textContent="MATCH OVER";
    if(onlineMatch&&!onlineFinishNotified){onlineFinishNotified=true;window.dispatchEvent(new CustomEvent("illegal-chess-online-match-ended",{detail:{match_id:onlineMatch.id,winner_color:null,result:"draw"}}));}
  }else{
    gameStatus.textContent=(chessGame.turn()==="w"?"White":"Black")+" to move"+(chessGame.in_check()?" · Check":"");
    gameTurn.textContent=onlineMatch?(chessGame.turn()===onlineMatch.myColor?"YOUR TURN":"WAITING FOR OPPONENT"):botThinking?"BOSS IS THINKING…":(chessGame.turn()==="w"?"WHITE TO MOVE":"BLACK TO MOVE");
  }
}
function renderHistory(){
  const history=chessGame.history();
  moveHistory.innerHTML="";
  for(let i=0;i<history.length;i+=2){
    const li=document.createElement("li");
    li.textContent=(Math.floor(i/2)+1)+". "+history[i]+(history[i+1]?"   "+history[i+1]:"");
    moveHistory.appendChild(li);
  }
  moveHistory.scrollTop=moveHistory.scrollHeight;
}
function obstacleAt(square){return geoObstacles[square]||null;}
function isPathBlocked(move){
 if(obstacleAt(move.to)==="block")return true;
 const df=Math.sign(move.to.charCodeAt(0)-move.from.charCodeAt(0)),dr=Math.sign(Number(move.to[1])-Number(move.from[1]));
 let f=move.from.charCodeAt(0)-97+df,r=Number(move.from[1])+dr;const ef=move.to.charCodeAt(0)-97,er=Number(move.to[1]);
 while(f!==ef||r!==er){if(obstacleAt(files[f]+r)==="block")return true;f+=df;r+=dr;}return false;
}
function availableMoves(square){return chessGame.moves(square?{square,verbose:true}:{verbose:true}).filter(m=>!isPathBlocked(m)&&!(obstacleAt(m.to)==="spike"&&m.piece==="k"));}
function renderBoard(){
  if(!chessGame)return;
  chessBoard.innerHTML="";
  const board=chessGame.board();
  const legalTargets=selectedSquare?availableMoves(selectedSquare).map(m=>m.to):[];
  for(let displayRow=0;displayRow<8;displayRow++){
    for(let displayCol=0;displayCol<8;displayCol++){
      const row=boardFlipped?7-displayRow:displayRow;
      const col=boardFlipped?7-displayCol:displayCol;
      const name=squareName(row,col);
      const piece=board[row][col];
      const square=document.createElement("button");
      square.type="button";
      square.className="chess-square "+((row+col)%2===0?"light":"dark");
      square.dataset.square=name;
      square.setAttribute("aria-label",name+(piece?" "+(piece.color==="w"?"white ":"black ")+({k:"king",q:"queen",r:"rook",b:"bishop",n:"knight",p:"pawn"}[piece.type]):" empty"));
      if(selectedSquare===name)square.classList.add("selected-square");
      const hazard=obstacleAt(name);if(hazard){square.classList.add("geo-"+hazard);const mark=document.createElement("span");mark.className="geo-obstacle-marker";mark.textContent=hazard==="block"?"▦":"▲";square.appendChild(mark);}
      if(legalTargets.includes(name))square.classList.add(piece?"capture-target":"legal-target");
      if(piece){
        const code=piece.color+piece.type.toUpperCase();
        const img=document.createElement("img");
        img.className="chess-piece";
        img.src=pieceImages[code];
        img.alt="";
        img.draggable=false;
        img.onerror=()=>{const fallback=document.createElement("span");fallback.className="piece-fallback";fallback.textContent=pieceFallback[code];img.replaceWith(fallback);};
        square.appendChild(img);
      }
      if(displayCol===0){const rank=document.createElement("span");rank.className="square-coordinate rank-coordinate";rank.textContent=String(8-row);square.appendChild(rank);}
      if(displayRow===7){const file=document.createElement("span");file.className="square-coordinate file-coordinate";file.textContent=files[col];square.appendChild(file);}
      square.addEventListener("click",()=>handleSquareClick(name));
      chessBoard.appendChild(square);
    }
  }
  renderHistory();
  const counter=document.getElementById("geo-obstacle-counter");if(counter){counter.hidden=!(selectedBoss&&selectedBoss.name==="Geo");if(!counter.hidden)counter.textContent="GEO BLOCKS: "+geoBlocksPlaced+"/5 · SPIKES: "+Object.values(geoObstacles).filter(x=>x==="spike").length;}
  updateMatchStatus();
}
function showPromotion(from,to,moves){
  pendingPromotion={from,to};
  promotionOptions.innerHTML="";
  const labels={q:"Queen",r:"Rook",b:"Bishop",n:"Knight"};
  moves.forEach(move=>{
    const button=document.createElement("button");
    button.type="button";
    button.className="promotion-choice";
    button.textContent=labels[move.promotion];
    button.addEventListener("click",()=>makeMove(from,to,move.promotion));
    promotionOptions.appendChild(button);
  });
  promotionPanel.hidden=false;
}
function makeMove(from,to,promotion,fromOnline=false){
  if(!fromOnline&&window.illegalChessShield&&chessGame.get(to)?.color==="w"){window.illegalChessShield=false;gameStatus.textContent="🛡️ Shield blocked the capture!";return;}
  if(onlineMatch && !fromOnline){
    if(onlineMovePending)return;
    onlineMovePending=true;
    window.dispatchEvent(new CustomEvent("illegal-chess-online-move-request",{detail:{match_id:onlineMatch.id,from,to,promotion}}));
    return;
  }
  if(isPathBlocked({from,to}))return;
  const beforeMoveScore=evaluatePosition();
  const result=chessGame.move({from,to,promotion:promotion||"q"});
  if(!result)return;
  if(result.color==="w" && !twoPlayerMode && !onlineMatch){
    const afterMoveScore=evaluatePosition();
    const evaluationDrop=beforeMoveScore-afterMoveScore;
    if(evaluationDrop>=350){
      gothamCommentary("Did you read the chess national rulebook?");
    }
  }
  if(result.color==="b")startCheatReloadsAfterOpponentMove();
  if(result.color==="b"&&window.illegalChessImmortal&&result.captured){chessGame.put({type:result.captured,color:"w"},from);window.illegalChessImmortal=false;gameStatus.textContent="♾️ Immortal restored your captured piece.";}
  if(obstacleAt(to)==="spike"&&result.piece!=="k"){chessGame.remove(to);gameStatus.textContent="▲ SPIKE! "+result.piece.toUpperCase()+" removed."; }
  selectedSquare=null;
  clearPromotion();
  renderBoard();
  if(!twoPlayerMode&&!chessGame.game_over()&&chessGame.turn()==="b")scheduleBossMove();
}
function handleSquareClick(name){
  if(!chessGame||chessGame.game_over()||botThinking||pendingPromotion)return;
  if(onlineMatch && chessGame.turn()!==onlineMatch.myColor){gameStatus.textContent="Waiting for "+onlineMatch.opponentName+" to move.";return;}
  const piece=chessGame.get(name);
  if(laserQueenMode&&obstacleAt(name)){const removed=obstacleAt(name);delete geoObstacles[name];laserQueenMode=false;gameStatus.textContent="Laser Queen removed the "+removed+"!";renderBoard();return;}
  if(activeMatchCheat==="Body Switch"&&piece&&piece.color==="b"&&piece.type!=="k"){chessGame.remove(name);chessGame.put({type:piece.type,color:"w"},name);activeMatchCheat=null;selectedSquare=null;gameStatus.textContent="🔄 BODY SWITCH! The piece now belongs to you.";renderBoard();return;}
  if(activeMatchCheat==="Self-Capture"&&piece&&piece.color==="w"&&piece.type!=="k"){chessGame.remove(name);activeMatchCheat=null;selectedSquare=null;gameStatus.textContent="Self-Capture used.";renderBoard();return;}
  if(activeMatchCheat==="Body Switch"&&piece&&piece.color==="b"&&piece.type!=="k"){chessGame.remove(name);chessGame.put({type:piece.type,color:"w"},name);activeMatchCheat=null;selectedSquare=null;gameStatus.textContent="🔄 BODY SWITCH! The piece now belongs to you.";renderBoard();return;}
  if((activeMatchCheat==="Sniper"||activeMatchCheat==="Lightning Strike")&&piece&&piece.color==="b"&&piece.type!=="k"){const used=activeMatchCheat;chessGame.remove(name);activeMatchCheat=null;if(used==="Sniper")cheatReloadPending.Sniper=true;selectedSquare=null;gameStatus.textContent="🎯 "+used.toUpperCase()+"! Opponent piece removed.";renderBoard();return;}
  if(["Grenade","Black Hole","Meteor Shower"].includes(activeMatchCheat)){
    let removed=0;const used=activeMatchCheat,radius=used==="Grenade"?1:used==="Black Hole"?0:2,cr=8-Number(name[1]),cc=files.indexOf(name[0]);
    for(let row=Math.max(0,cr-radius);row<=Math.min(7,cr+radius);row++)for(let col=Math.max(0,cc-radius);col<=Math.min(7,cc+radius);col++){const sq=squareName(row,col),p=chessGame.get(sq);if(p&&p.type!=="k"&&(used!=="Meteor Shower"||Math.random()<.55)){chessGame.remove(sq);removed++;}}
    activeMatchCheat=null;selectedSquare=null;if(used==="Grenade")cheatReloadPending.Grenade=true;gameStatus.textContent="💥 "+used+" removed "+removed+" piece(s). Kings are protected.";renderBoard();return;
  }
  if(["Piece Swap","Random Teleport","Tornado Spin","Ghost Mode","Clone Army","Rook Rocket","Bishop Portal","Queen Factory","Kingzilla"].includes(activeMatchCheat)){
    if(activeMatchCheat==="Queen Factory"&&!piece){chessGame.put({type:"q",color:"w"},name);activeMatchCheat=null;gameStatus.textContent="👑 Queen Factory created a queen.";renderBoard();return;}
    if(!selectedSquare){if(piece&&piece.color==="w"){selectedSquare=name;gameStatus.textContent="Choose a destination square.";renderBoard();return;}}
    else{const from=selectedSquare,to=name,src=chessGame.get(from),dst=chessGame.get(to),used=activeMatchCheat;
      if(used==="Piece Swap"&&src&&dst&&src.type!=="k"&&dst.type!=="k"){chessGame.remove(from);chessGame.remove(to);chessGame.put(src,to);chessGame.put(dst,from);}
      else if(used==="Clone Army"&&src&&!dst){chessGame.put({type:src.type,color:"w"},to);}
      else if(used==="Kingzilla"&&src?.type==="k"&&!dst){chessGame.remove(from);chessGame.put(src,to);}
      else if(src&&!dst&&((used!=="Rook Rocket"||src.type==="r")&&(used!=="Bishop Portal"||src.type==="b"))){chessGame.remove(from);chessGame.put(src,to);}
      else{gameStatus.textContent="Invalid target for "+used+".";return;}
      activeMatchCheat=null;selectedSquare=null;gameStatus.textContent="✦ "+used+" activated!";renderBoard();return;
    }
  }
  if(selectedSquare){
    const moves=availableMoves(selectedSquare).filter(m=>m.to===name);
    if(moves.length){
      if(moves.some(m=>m.promotion)){showPromotion(selectedSquare,name,moves);return;}
      makeMove(selectedSquare,name);
      return;
    }
  }
  if(piece&&piece.color===chessGame.turn()){
    selectedSquare=name;
  }else{
    selectedSquare=null;
  }
  renderBoard();
}
const botPieceValues={p:100,n:320,b:335,r:500,q:900,k:20000};
function evaluatePosition(){
  if(chessGame.in_checkmate())return chessGame.turn()==="w"?-100000:100000;
  if(chessGame.in_draw()||chessGame.in_stalemate())return 0;
  const board=chessGame.board();
  let score=0;
  for(let r=0;r<8;r++){
    for(let c=0;c<8;c++){
      const piece=board[r][c];
      if(!piece)continue;
      const sign=piece.color==="w"?1:-1;
      const center=7-(Math.abs(3.5-r)+Math.abs(3.5-c));
      let positional=0;
      if(piece.type==="p")positional=(piece.color==="w"?(6-r):(r-1))*7;
      if(piece.type==="n"||piece.type==="b")positional=center*9;
      if(piece.type==="q")positional=center*3;
      if(piece.type==="k")positional=-center*2;
      score+=sign*(botPieceValues[piece.type]+positional);
    }
  }
  return score;
}
function orderedBotMoves(moves){
  return moves.sort((a,b)=>{
    const value=m=>((m.captured?botPieceValues[m.captured]*10-botPieceValues[m.piece]:0)+(m.promotion?800:0));
    return value(b)-value(a);
  });
}
function searchBot(depth,alpha,beta){
  if(depth<=0||chessGame.game_over())return evaluatePosition()*(chessGame.turn()==="b"?-1:1);
  const moves=orderedBotMoves(availableMoves());
  if(!moves.length)return evaluatePosition()*(chessGame.turn()==="b"?-1:1);
  let best=-Infinity;
  for(const move of moves){
    chessGame.move({from:move.from,to:move.to,promotion:move.promotion||undefined});
    const score=-searchBot(depth-1,-beta,-alpha);
    chessGame.undo();
    if(score>best)best=score;
    if(score>alpha)alpha=score;
    if(alpha>=beta)break;
  }
  return best;
}
const bossAbilities = {
  GothamChess: { name:"Queen Pressure", description:"Prioritises attacks on the opponent's queen and checks." },
  Geo: { name:"Block Pattern", description:"Prioritises controlling central squares and restricting movement." },
  Gemini: { name:"Calculated Prediction", description:"Uses deeper position evaluation to seek the strongest move." },
  ChatGPT: { name:"Chaos Shuffle", description:"Chooses unpredictably from several of its strongest legal moves." },
  Mittens: { name:"Pounce", description:"Prioritises safe captures when an opportunity appears." },
  Knightmare: { name:"Knightmare Route", description:"Looks for active knight moves and forks." },
  Wilson: { name:"Godly Queen", description:"Prioritises queen activity and pressure across the board." },
  "All Bosses Team Up": { name:"Combined Chaos", description:"Cycles through all boss strategies." }
};
let teamAbilityTurn = 0;
function getBossAbility(){
  if(!selectedBoss) return {name:"Standard Strategy",description:"Uses standard chess evaluation."};
  if(selectedBoss.name==="All Bosses Team Up"){
    const teamNames=["GothamChess","Geo","Gemini","ChatGPT","Mittens","Knightmare","Wilson"];
    const name=teamNames[teamAbilityTurn++ % teamNames.length];
    return bossAbilities[name];
  }
  return bossAbilities[selectedBoss.name] || {name:"Standard Strategy",description:"Uses standard chess evaluation."};
}
function chooseAbilityMove(options, ability){
  if(options.length<2) return options[0];
  const board=chessGame.board();
  const scoreMove=move=>{
    let score=0;
    const destination=move.to.charCodeAt(0)-97;
    const rank=Number(move.to[1])-1;
    const center=3.5-Math.abs(3.5-destination)+3.5-Math.abs(3.5-rank);
    const pieceValue=botPieceValues[move.piece]||0;
    if(ability.name==="Queen Pressure"){
      if(move.captured==="q") score+=5000;
      if(move.san.includes("+")) score+=250;
      if(move.piece==="q") score+=center*12;
    }else if(ability.name==="Block Pattern"){
      score+=center*35;
      if(move.piece==="p" && (rank===3||rank===4)) score+=30;
    }else if(ability.name==="Calculated Prediction"){
      score+=0; // The normal search score already drives this boss.
    }else if(ability.name==="Chaos Shuffle"){
      score+=Math.random()*180;
    }else if(ability.name==="Pounce"){
      if(move.captured) score+=botPieceValues[move.captured]*0.8;
      if(move.captured && move.piece==="p") score-=15;
    }else if(ability.name==="Knightmare Route"){
      if(move.piece==="n") score+=180+center*12;
      if(move.san.includes("+")) score+=100;
    }else if(ability.name==="Godly Queen"){
      if(move.piece==="q") score+=220+center*18;
      if(move.san.includes("+")) score+=80;
    }
    if(move.captured) score+=botPieceValues[move.captured]*0.12;
    return score;
  };
  return options.slice().sort((a,b)=>scoreMove(b)-scoreMove(a))[0];
}
function showBossAbility(ability){
  let notice=document.getElementById("boss-ability-notice");
  if(!notice){
    notice=document.createElement("div");
    notice.id="boss-ability-notice";
    notice.setAttribute("role","status");
    notice.style.cssText="margin-top:10px;padding:12px 14px;border:1px solid rgba(155,120,255,.45);border-radius:12px;background:rgba(110,75,190,.12);color:var(--text,#fff);font-size:.88rem;line-height:1.45";
    const sidebar=document.querySelector(".game-sidebar");
    const statusCard=document.querySelector(".game-status-card");
    if(sidebar && statusCard) statusCard.insertAdjacentElement("afterend",notice);
  }
  if(notice) notice.textContent="⚡ BOSS ABILITY: "+ability.name+" — "+ability.description;
}
function placeGeoObstacle(){
 const empty=[],board=chessGame.board();for(let r=0;r<8;r++)for(let col=0;col<8;col++){const sq=squareName(r,col);if(!board[r][col]&&!obstacleAt(sq))empty.push(sq);}
 if(!empty.length)return;const type=geoBlocksPlaced<5&&Math.random()<.5?"block":"spike";const sq=empty[Math.floor(Math.random()*empty.length)];geoObstacles[sq]=type;if(type==="block")geoBlocksPlaced++;
 showBossAbility({name:"Geo Placement",description:"Geo placed a "+type+" on "+sq.toUpperCase()+"."});
}
function scheduleBossMove(){
  botThinking=true;
  updateMatchStatus();
  setTimeout(()=>{
    if(!chessGame||chessGame.game_over()||twoPlayerMode){botThinking=false;renderBoard();return;}
    const options=orderedBotMoves(availableMoves());
    if(!options.length){botThinking=false;renderBoard();return;}
    const ability=getBossAbility();
    if(selectedBoss&&selectedBoss.name==="Geo")placeGeoObstacle();
    let best=-Infinity;
    let candidates=[];
    for(const move of options){
      chessGame.move({from:move.from,to:move.to,promotion:move.promotion||undefined});
      const score=-searchBot(ability.name==="Calculated Prediction"?4:3,-Infinity,Infinity);
      chessGame.undo();
      if(score>best){best=score;candidates=[move];}
      else if(score>=best-90)candidates.push(move);
    }
    const ranked=candidates.length?candidates:options;
    const choice=chooseAbilityMove(ranked,ability);
    const shieldBlocks=!!window.illegalChessShield&&choice.captured&&chessGame.get(choice.to)?.color==="w";
    const bossMove=(window.illegalChessFreeze||shieldBlocks)?null:chessGame.move({from:choice.from,to:choice.to,promotion:choice.promotion||"q"});
    if(window.illegalChessFreeze||shieldBlocks){const fen=chessGame.fen().split(" ");fen[1]="w";chessGame.load(fen.join(" "));}
    if(window.illegalChessFreeze){window.illegalChessFreeze=false;gameStatus.textContent="⏸️ Freeze Time! The boss skipped its turn.";}
    if(shieldBlocks){window.illegalChessShield=false;gameStatus.textContent="🛡️ Shield blocked the boss's capture!";}
    if(bossMove&&bossMove.color==="b"&&bossMove.captured&&window.illegalChessImmortal){
      chessGame.put({type:bossMove.captured,color:"w"},choice.from);
      window.illegalChessImmortal=false;
      gameStatus.textContent="♾️ IMMORTAL restored your captured piece.";
    }
    if(bossMove&&bossMove.color==="b"&&bossMove.captured){
      if(bossMove.captured==="q"){
        gothamCommentary("Holy free piece.");
      }else if(bossMove.captured==="r"){
        gothamCommentary("AND THEN HE SACRIFICES THE ROOOOK!!!");
      }else{
        gothamCommentary("That's a blunder or sacrifice?");
      }
    }
    if(bossMove&&obstacleAt(choice.to)==="spike"&&bossMove.piece!=="k")chessGame.remove(choice.to);
    showBossAbility(ability);
    botThinking=false;
    startCheatReloadsAfterOpponentMove();
    renderBoard();
  },350);
}
function startMatch(){
  if(typeof window.Chess!=="function"){
    document.getElementById("game-title").textContent="CHESS ENGINE UNAVAILABLE";
    gameStatus.textContent="Please refresh the page and try again.";
    showScreen("game");
    return;
  }
  chessGame=new window.Chess();
  cheatReloadUntil.Sniper=0;cheatReloadUntil.Grenade=0;cheatReloadPending.Sniper=false;cheatReloadPending.Grenade=false;
  geoObstacles={};geoBlocksPlaced=0;activeMatchCheat=null;laserQueenMode=false;
  bossRewardRequested=false;
  selectedSquare=null;
  boardFlipped=false;
  botThinking=false;
  clearPromotion();
  document.getElementById("game-title").textContent=onlineMatch?"ONLINE CHESS MATCH":selectedBoss?selectedBoss.name.toUpperCase()+" BATTLE":"CHESS MATCH";
  const gameEyebrow=document.querySelector(".game-heading .eyebrow");
  if(gameEyebrow)gameEyebrow.textContent=onlineMatch?"LIVE ONLINE MATCH":"BOSS BATTLE";
  const openingAbility=selectedBoss?(selectedBoss.name==="All Bosses Team Up"?"Combined Chaos":(bossAbilities[selectedBoss.name]?.name||"Standard Strategy")):"Standard Strategy";
  document.getElementById("game-subtitle").textContent=onlineMatch?"You are "+(onlineMatch.myColor==="w"?"White":"Black")+" · Opponent: "+onlineMatch.opponentName:twoPlayerMode?"Local two-player match":"Play White against "+(selectedBoss?selectedBoss.name:"the boss")+" · Ability: "+openingAbility;
  const oldCommentary=document.getElementById("gotham-commentary");
  if(oldCommentary)oldCommentary.remove();
  clearTimeout(gothamCommentTimer);
  const oldNotice=document.getElementById("boss-ability-notice");
  if(oldNotice) oldNotice.remove();
  teamAbilityTurn=0;
  document.getElementById("toggle-mode").textContent=twoPlayerMode?"VS BOSS":"2 PLAYERS";
  document.getElementById("toggle-mode").disabled=!!onlineMatch;
  document.getElementById("undo-move").disabled=!!onlineMatch;
  document.getElementById("restart-game").disabled=!!onlineMatch;
  document.getElementById("cheats-button").hidden=!!onlineMatch;
  renderBoard();
  loadMatchCheats();
  showScreen("game");
}

window.addEventListener("illegal-chess-online-start",event=>{
  const match=event.detail||{};
  if(!match.match_id||!["w","b"].includes(match.user_color))return;
  onlineMatch={id:match.match_id,myColor:match.user_color,opponentName:match.opponent_name||"Opponent",status:match.status||"ready"};
  onlineMovePending=false;onlineFinishNotified=false;selectedBoss=null;twoPlayerMode=true;
  startMatch();
  if(onlineMatch.myColor==="b"){boardFlipped=true;renderBoard();}
});
window.addEventListener("illegal-chess-online-sync",event=>{
  const state=event.detail||{};
  if(!onlineMatch||state.match_id!==onlineMatch.id||!Array.isArray(state.moves))return;
  const next=new window.Chess();
  for(const move of state.moves){
    const applied=next.move({from:move.from_square,to:move.to_square,promotion:move.promotion||undefined});
    if(!applied){gameStatus.textContent="Match sync error. Please refresh.";return;}
  }
  chessGame=next;onlineMatch.status=state.status;onlineMovePending=false;selectedSquare=null;clearPromotion();
  if(state.status==="finished"&&!onlineFinishNotified)onlineFinishNotified=true;
  renderBoard();
  if(state.status==="finished"){
    gameTurn.textContent="MATCH OVER";
    if(state.result==="draw")gameStatus.textContent="Draw game";
    else gameStatus.textContent=state.winner_user_id?"Checkmate — "+(state.winner_user_id===state.white_user_id?"White":"Black")+" wins!":"Match completed";
  }
});
window.addEventListener("illegal-chess-online-move-error",event=>{
  onlineMovePending=false;
  if(event.detail?.message)gameStatus.textContent=event.detail.message;
});
window.addEventListener("illegal-chess-achievement-unlocked",event=>{
  if(event.detail?.name==="PLAY THE DEV")gameStatus.textContent="🏆 ACHIEVEMENT UNLOCKED: PLAY THE DEV";
});

document.getElementById("undo-move").addEventListener("click",()=>{
  if(!chessGame||botThinking)return;
  chessGame.undo();
  if(!twoPlayerMode&&chessGame.turn()==="b"&&chessGame.history().length)chessGame.undo();
  selectedSquare=null;clearPromotion();renderBoard();
});
document.getElementById("restart-game").addEventListener("click",()=>{
  if(!chessGame)return;
  chessGame.reset();selectedSquare=null;botThinking=false;clearPromotion();renderBoard();
});
document.getElementById("flip-board").addEventListener("click",()=>{boardFlipped=!boardFlipped;renderBoard();});
document.getElementById("toggle-mode").addEventListener("click",()=>{twoPlayerMode=!twoPlayerMode;startMatch();});
document.getElementById("clear-selection").addEventListener("click",()=>{selectedSquare=null;clearPromotion();renderBoard();});
document.getElementById("exit-game").addEventListener("click",()=>showScreen("levels"));
playSelected.addEventListener("click",()=>{
  if(!selectedBoss)return;
  onlineMatch=null;onlineMovePending=false;onlineFinishNotified=false;
  twoPlayerMode=false;
  startMatch();
});

const cheatDialog=document.getElementById("match-cheats-dialog"),cheatList=document.getElementById("match-cheats-list"),cheatStatus=document.getElementById("match-cheats-status");
const cheatNames=["Earthquake","Reverse Controls","Shield","Freeze Time","Lightning Strike","Piece Swap","Tornado Spin","Random Teleport","Body Switch","Self-Capture","Sniper","Grenade","Immortal","Board Flip","Black Hole","Ghost Mode","Clone Army","Gravity Glitch","Dimension Rift","Time Loop","Mirror World","Rook Rocket","Bishop Portal","Queen Factory","Meteor Shower","Undo Everything","Army of Queens","Kingzilla","Reality Corruption","Reality Break","CHAOS DIMENSION","Laser Queen"];
async function loadMatchCheats(){
 const db=window.illegalChessSupabase;matchCheats=[];cheatList.replaceChildren();if(!db){cheatStatus.textContent="Sign in to load your cheats.";return;}
 const {data:s}=await db.auth.getSession(),user=s.session?.user;if(!user){cheatStatus.textContent="Sign in to use saved cheats.";return;}
 const {data,error}=await db.from("player_profiles").select("unlocked_cheats,is_developer").eq("user_id",user.id).single();
 if(error){cheatStatus.textContent="Could not load cheats: "+error.message;return;}
 matchCheatDeveloper=data.is_developer===true;
 matchCheats=matchCheatDeveloper?cheatNames:Array.from(new Set([...(Array.isArray(data.unlocked_cheats)?data.unlocked_cheats:[]),"Sniper"]));
 renderMatchCheats();
}
function renderMatchCheats(){
 cheatList.replaceChildren();if(!matchCheats.length){cheatStatus.textContent="No unlocked cheats yet.";return;}
 cheatStatus.textContent=matchCheats.length+" cheats available.";
 matchCheats.forEach(name=>{const row=document.createElement("div");row.className="match-cheat-row";const label=document.createElement("strong");label.textContent=name+(matchCheatDeveloper&&(name==="Sniper"||name==="Grenade")?" · ∞":"");const btn=document.createElement("button");btn.type="button";btn.className="button primary";const remaining=Math.max(0,cheatReloadUntil[name]-Date.now());btn.disabled=(name==="Sniper"||name==="Grenade")&&(remaining>0||cheatReloadPending[name]);btn.textContent=remaining>0?("RELOAD "+Math.ceil(remaining/1000)+"s"):(cheatReloadPending[name]?"WAIT FOR OPPONENT":"USE");btn.addEventListener("click",()=>activateMatchCheat(name));row.append(label,btn);cheatList.append(row);});
}
function startCheatReloadsAfterOpponentMove(){
 let changed=false;
 ["Sniper","Grenade"].forEach(name=>{if(cheatReloadPending[name]){cheatReloadPending[name]=false;cheatReloadUntil[name]=Date.now()+5000;changed=true;}});
 if(!changed)return;
 renderMatchCheats();
 const tick=()=>{const active=["Sniper","Grenade"].some(name=>cheatReloadUntil[name]>Date.now());if(!active){renderMatchCheats();return;}renderMatchCheats();setTimeout(tick,250);};
 setTimeout(tick,250);
}
function activateMatchCheat(name){
 if(!chessGame||chessGame.game_over()){cheatStatus.textContent="No active match.";return;}
 if((name==="Sniper"||name==="Grenade")&&(cheatReloadPending[name]||cheatReloadUntil[name]>Date.now())){cheatStatus.textContent=name+" is reloading.";renderMatchCheats();return;}
 activeMatchCheat=name;
 if(name==="Laser Queen"){laserQueenMode=true;cheatStatus.textContent="LASER QUEEN READY — click a Geo block or spike.";cheatDialog.close();return;}
 if(name==="Board Flip"){boardFlipped=!boardFlipped;renderBoard();activeMatchCheat=null;}
 else if(name==="Undo Everything"||name==="Time Loop"){if(chessGame.history().length){chessGame.undo();if(!twoPlayerMode&&chessGame.turn()==="b"&&chessGame.history().length)chessGame.undo();}selectedSquare=null;clearPromotion();renderBoard();activeMatchCheat=null;}
 else if(name==="Shield"){window.illegalChessShield=true;cheatStatus.textContent="SHIELD ACTIVE — blocks the next capture of your piece.";activeMatchCheat=null;}
 else if(name==="Freeze Time"){window.illegalChessFreeze=true;cheatStatus.textContent="FREEZE TIME ACTIVE — the boss skips its next turn.";activeMatchCheat=null;}
 else if(name==="Reverse Controls"){boardFlipped=!boardFlipped;renderBoard();cheatStatus.textContent="REVERSE CONTROLS activated — board orientation reversed.";activeMatchCheat=null;}
 else if(name==="Immortal"){window.illegalChessImmortal=true;cheatStatus.textContent="IMMORTAL ACTIVE — restores your next captured piece.";activeMatchCheat=null;}
 else if(name==="Army of Queens"){for(let r=0;r<8;r++)for(let col=0;col<8;col++){const sq=squareName(r,col),p=chessGame.get(sq);if(p&&p.color==="w"&&p.type==="p"){chessGame.remove(sq);chessGame.put({type:"q",color:"w"},sq);}}renderBoard();activeMatchCheat=null;}
 else if(["Earthquake","Gravity Glitch","Dimension Rift","Reality Corruption","Reality Break","CHAOS DIMENSION","Mirror World","Tornado Spin"].includes(name)){
   const pieces=[];for(let r=0;r<8;r++)for(let col=0;col<8;col++){const sq=squareName(r,col),p=chessGame.get(sq);if(p&&p.type!=="k")pieces.push({sq,p});}
   if(name==="Mirror World"){for(const x of pieces){const dest=files[7-files.indexOf(x.sq[0])]+x.sq[1];if(x.sq<dest){const a=chessGame.get(x.sq),b=chessGame.get(dest);chessGame.remove(x.sq);if(b)chessGame.remove(dest);chessGame.put(a,dest);if(b)chessGame.put(b,x.sq);}}}
   else if(name==="Reality Break"){pieces.filter(x=>Math.random()<.35).forEach(x=>chessGame.remove(x.sq));}
   else{pieces.filter(x=>Math.random()<.2).forEach(x=>{if(chessGame.get(x.sq)){const p=chessGame.remove(x.sq),to=squareName(Math.floor(Math.random()*8),Math.floor(Math.random()*8));if(!chessGame.get(to))chessGame.put(p,to);else chessGame.put(p,x.sq);}});}
   gameStatus.textContent="✦ "+name+" changed the board!";renderBoard();activeMatchCheat=null;
 }
 else if(["Body Switch","Self-Capture","Sniper","Grenade","Lightning Strike","Black Hole","Meteor Shower","Piece Swap","Random Teleport","Ghost Mode","Clone Army","Rook Rocket","Bishop Portal","Queen Factory","Kingzilla"].includes(name)){cheatStatus.textContent=name.toUpperCase()+" READY — choose a square or piece on the board.";cheatDialog.close();return;}
 else{cheatStatus.textContent=name+" effect is not available yet.";activeMatchCheat=null;return;}
 cheatDialog.close();
}
document.getElementById("cheats-button").addEventListener("click",async()=>{await loadMatchCheats();cheatDialog.showModal();});
document.getElementById("match-cheats-close").addEventListener("click",()=>cheatDialog.close());


