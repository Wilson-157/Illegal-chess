const knightmareArt = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><ellipse cx="120" cy="218" rx="78" ry="9" fill="#08080b"/><path d="M42 188h156l-12 32H54z" fill="#09090c" stroke="#77717f" stroke-width="4"/><path d="M66 188c4-17 12-30 27-41l-8-15-21-15 12-16 22 9 8-26 17 8 12-37 18 7 7 29 22 12-9 16-18-3 5 17 18 11-8 44z" fill="#111116" stroke="#050507" stroke-width="6" stroke-linejoin="round"/><path d="M81 116l-17-17 13-16 21 11 8-25 15 7-5 28-15 22z" fill="#17171d" stroke="#050507" stroke-width="4" stroke-linejoin="round"/><path d="M132 76l-4-31 17-11 12 31-8 18z" fill="#111116" stroke="#050507" stroke-width="5" stroke-linejoin="round"/><path d="M91 119l-18-3-7 10 23 14 13-8z" fill="#08080b"/><path d="M116 124c15-7 31-5 43 4l-9 15-28-2z" fill="#08080b"/><path d="M148 104l18 4-4 12-18-4z" fill="#050507"/><circle cx="151" cy="110" r="3.5" fill="#d8d0e8"/><path d="M62 188h116" stroke="#77717f" stroke-width="3" stroke-linecap="round"/></svg>');

const geoArt = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="cube" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff06a"/><stop offset="1" stop-color="#ff9b16"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect width="240" height="240" rx="28" fill="#071a36"/><circle cx="120" cy="120" r="91" fill="#12cfff" opacity=".12"/><path d="M48 57L120 34l72 23v126l-72 24-72-24z" fill="url(#cube)" stroke="#ff6b12" stroke-width="9" stroke-linejoin="round" filter="url(#glow)"/><path d="M65 72l55-17 55 17v96l-55 18-55-18z" fill="#20d8e8" stroke="#075b91" stroke-width="7" stroke-linejoin="round"/><path d="M78 91l22-7 12 12-22 8zM128 96l12-12 22 7-12 13z" fill="#082b50"/><path d="M87 137l33 13 33-13" fill="none" stroke="#082b50" stroke-width="9" stroke-linecap="square"/></svg>');

const wilsonArt = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#17102f"/><stop offset="1" stop-color="#070b18"/></linearGradient><linearGradient id="piece" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#77718d"/><stop offset=".24" stop-color="#28263a"/><stop offset=".68" stop-color="#090b14"/><stop offset="1" stop-color="#514568"/></linearGradient><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0a8"/><stop offset=".5" stop-color="#d9a83f"/><stop offset="1" stop-color="#76501d"/></linearGradient><filter id="purpleGlow"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect x="5" y="5" width="230" height="230" rx="25" fill="url(#bg)" stroke="#8e6bff" stroke-width="2.5"/><path d="M30 191L50 75M210 191L190 75" stroke="#8e6bff" stroke-opacity=".17" stroke-width="2"/><circle cx="120" cy="112" r="86" fill="#8c5cff" opacity=".09"/><ellipse cx="120" cy="211" rx="76" ry="9" fill="#02030a"/><path d="M63 192c4-15 12-24 25-31l8-20h48l8 20c13 7 21 16 25 31l-10 12H73z" fill="url(#piece)" stroke="#a88aff" stroke-width="2.5"/><path d="M82 191l12-23h52l12 23z" fill="#171425" stroke="#d5b35f" stroke-width="2"/><path d="M91 138c-8-13-11-28-8-44l8-22h58l8 22c3 16 0 31-8 44l-16 17h-26z" fill="url(#piece)" stroke="#9b83d0" stroke-width="3"/><path d="M89 83l-10-28 20 10 21-27 21 27 20-10-10 28z" fill="url(#gold)" stroke="#fff0b0" stroke-width="2.5" stroke-linejoin="round"/><path d="M112 38V20h16v18" fill="none" stroke="url(#gold)" stroke-width="8" stroke-linecap="round"/><path d="M93 103l17-6 10 7 10-7 17 6-5 20-22 9-22-9z" fill="#090a16" stroke="#4e426e" stroke-width="2"/><path d="M100 109l12-4 6 5-11 5zM122 110l6-5 12 4-7 6z" fill="#c7a5ff" filter="url(#purpleGlow)"/><path d="M111 128l9 4 9-4" fill="none" stroke="#d5c4ff" stroke-width="2.5" stroke-linecap="round"/><path d="M75 194h90" stroke="url(#gold)" stroke-width="3" stroke-linecap="round"/><path d="M120 144v23" stroke="#a98cff" stroke-opacity=".65" stroke-width="2"/><text x="120" y="225" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" font-weight="800" letter-spacing="3" fill="#e9ddff">WILSON</text></svg>');

const bosses = [
  {level:1,name:"GothamChess",icon:"♛",sprite:"https://images.chesscomfiles.com/uploads/v1/user/99160738.5f902cbb.160x160o.367c1d9b4a8d.png",description:"The official Chess.com GothamChess-Bot portrait. He plays fairly and never cheats.",reward:"Queen Spawner",quote:"Chatgpt has did 999 blunders today, can you do more than him?"},
  {level:2,name:"Geo",icon:"◆",sprite:geoArt,description:"The default Geometry Dash cube. Uses original GD-style blocks and spikes.",reward:"Block Placer · 5 uses per match",quote:"You thought this board was safe? Watch your step!"},
  {level:3,name:"Gemini",icon:"♜",description:"A tricky opponent with a surprise up its sleeve.",reward:"Gun",quote:"I've calculated your next move. Have you?"},
  {level:4,name:"ChatGPT",icon:"✦",description:"The chaos engine. Ten seconds. No rules. Then everything resets.",reward:"CHATGOT CHAOS",quote:"Ten seconds. Unlimited chaos. Try not to break the universe."},
  {level:5,name:"Mittens",icon:"♟",sprite:"https://images.chesscomfiles.com/uploads/v1/chess_term/a67304b0-af01-11ed-b067-65a46aef286f.30b6b71e.630x354o.3ff51f34566f%402x.png",description:"The Chess.com Mittens cat portrait. No cheats. Just terrifying chess strength.",reward:"Body Swap",quote:"Meow. I don't need cheats to defeat you."},
  {level:6,name:"Knightmare",icon:"♘",portraitClass:"knightmare-symbol",description:"A simple black chess-knight piece with a classic horse-head silhouette.",reward:"Double Jump",quote:"Keep moving. I never miss a chance to catch you."},
  {level:10,name:"Wilson",icon:"♛",sprite:wilsonArt,description:"The Level 10 boss. His pieces are godly. His queen moves like a normal queen and can also jump in L-shapes: 2+1, 3+1, or 4+1 squares, in any direction.",reward:"Laser Queen",quote:"I don’t cheat. My pieces are just godly. 😎"}
];

const teamBoss = {
  level:100,
  name:"All Bosses Team Up",
  icon:"♚",
  reward:"Common Random Cheat · Legendary Random Cheat · Laser Queen",
  quote:"ChatGPT: I'm literally playing against six bosses. 💀"
};

function bossPortrait(boss, className="boss-portrait"){
  return boss.sprite
    ? '<img class="'+className+'" src="'+boss.sprite+'" alt="'+boss.name+' original boss portrait" loading="lazy" referrerpolicy="no-referrer">'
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
  card.innerHTML=bossPortrait(boss)+ '<h3>LEVEL '+boss.level+' · '+boss.name+'</h3><p>'+boss.description+'</p><span class="reward">🏆 '+boss.reward+'</span>';
  bossGrid.appendChild(card);
});

const selectionGrid=document.getElementById("boss-select-grid");
const selectedName=document.getElementById("selected-boss-name");
const selectedQuote=document.getElementById("selected-boss-quote");
const selectedReward=document.getElementById("selected-boss-reward");
const playSelected=document.getElementById("selected-boss-play");
let selectedBoss=null;
const selectableBosses=[...bosses,teamBoss];

selectableBosses.forEach(boss=>{
  const card=document.createElement("button");
  card.type="button";
  card.className="boss-select-card";
  card.setAttribute("aria-pressed","false");
  card.innerHTML=bossPortrait(boss,"boss-portrait boss-select-portrait")+'<span class="select-indicator"></span><span class="boss-level">LEVEL '+boss.level+'</span><span class="boss-select-name">'+boss.name+'</span><span class="boss-select-reward">REWARD: '+boss.reward+'</span>';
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

playSelected.addEventListener("click",()=>{
  if(!selectedBoss)return;
  document.getElementById("challenge-title").textContent=selectedBoss.name.toUpperCase();
  document.getElementById("challenge-copy").textContent=selectedBoss.level===100
    ?"The entire boss team is waiting in the 32 × 32 arena. Defeat them to earn Common Random Cheat, Legendary Random Cheat and Laser Queen. The battle itself is still being built."
    :selectedBoss.description+" Defeat this boss to unlock "+selectedBoss.reward+". The playable battle is still being built.";
  showScreen("coming-soon");
});

const rewards=[
  {name:"Laser Queen",weight:1,icon:"👑"},
  {name:"Double Jump",weight:5,icon:"🦘"},
  {name:"100 Coins",weight:50,icon:"🪙"},
  {name:"200 Coins",weight:40,icon:"🪙"},
  {name:"Legendary Random Cheat",weight:0.1,icon:"🌟"},
  {name:"Other rewards",weight:3.9,icon:"🎁"}
];
let spinning=false;
document.getElementById("spin-button").addEventListener("click",()=>{
  if(spinning)return;
  spinning=true;
  const button=document.getElementById("spin-button");
  const orb=document.getElementById("spin-orb");
  const result=document.getElementById("spin-result");
  button.disabled=true;
  button.textContent="SPINNING…";
  result.textContent="THE WHEEL IS DECIDING…";
  let ticks=0;
  const timer=setInterval(()=>{
    orb.textContent=rewards[Math.floor(Math.random()*rewards.length)].icon;
    ticks++;
    if(ticks>=15){
      clearInterval(timer);
      const roll=Math.random()*100;
      let total=0;
      const prize=rewards.find(item=>(total+=item.weight)>=roll)||rewards[rewards.length-1];
      orb.textContent=prize.icon;
      result.textContent="YOU GOT: "+prize.name.toUpperCase()+"!";
      button.disabled=false;
      button.textContent="SPIN AGAIN";
      spinning=false;
    }
  },100);
});
