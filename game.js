const knightmareArt = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="m" x2="1" y2="1"><stop stop-color="#f4f1ff"/><stop offset="1" stop-color="#77718f"/></linearGradient><linearGradient id="c" x2="1" y2="1"><stop stop-color="#9b5cff"/><stop offset="1" stop-color="#36d9ff"/></linearGradient></defs><path d="M54 204h137l-15-24H78z" fill="#28243c" stroke="#b9a4ff" stroke-width="5"/><path d="M76 178c-8-26-5-52 8-74L70 69l30 10 9-34 27 25c29 7 45 31 40 61l-9 47z" fill="url(#m)" stroke="#29243d" stroke-width="7" stroke-linejoin="round"/><path d="M87 99l-2-31 24 13 13-28 15 31c-14 1-29 7-39 20z" fill="#d9d3eb" stroke="#29243d" stroke-width="6"/><path d="M112 103l25 4-7 12-25-3z" fill="#201b30"/><circle cx="123" cy="107" r="4" fill="#6ef1ff"/><path d="M135 145l45-27 10 11-43 35z" fill="#554d70" stroke="#29243d" stroke-width="6"/><path d="M170 119l31-18 10 12-31 19z" fill="url(#c)" stroke="#29243d" stroke-width="5"/><circle cx="206" cy="107" r="8" fill="#aaf8ff" stroke="#29243d" stroke-width="4"/><path d="M190 94l5-12m9 10 11-7m-2 21 13 1" stroke="#6ef1ff" stroke-width="4" stroke-linecap="round"/><path d="M58 203h132" stroke="#c7b4ff" stroke-width="5" stroke-linecap="round"/></svg>');

const bosses = [
  {level:1,name:"GothamChess",icon:"♛",sprite:"https://images.chesscomfiles.com/uploads/v1/user/99160738.5f902cbb.160x160o.367c1d9b4a8d.png",description:"The official Chess.com GothamChess-Bot portrait. He plays fairly and never cheats.",reward:"Queen Spawner",quote:"Chatgpt has did 999 blunders today, can you do more than him?"},
  {level:2,name:"Geo",icon:"◆",description:"The default Geometry Dash cube. Uses original GD-style blocks and spikes.",reward:"Block Placer · 5 uses per match",quote:"You thought this board was safe? Watch your step!"},
  {level:3,name:"Gemini",icon:"♜",description:"A tricky opponent with a surprise up its sleeve.",reward:"Gun",quote:"I've calculated your next move. Have you?"},
  {level:4,name:"ChatGPT",icon:"✦",description:"The chaos engine. Ten seconds. No rules. Then everything resets.",reward:"CHATGOT CHAOS",quote:"Ten seconds. Unlimited chaos. Try not to break the universe."},
  {level:5,name:"Mittens",icon:"♟",sprite:"https://images.chesscomfiles.com/uploads/v1/chess_term/a67304b0-af01-11ed-b067-65a46aef286f.30b6b71e.630x354o.3ff51f34566f%402x.png",description:"The Chess.com Mittens cat portrait. No cheats. Just terrifying chess strength.",reward:"Body Swap",quote:"Meow. I don't need cheats to defeat you."},
  {level:6,name:"Knightmare",icon:"♞",sprite:knightmareArt,description:"A living chess knight in dark armor, carrying a fictional long-range energy gadget.",reward:"Double Jump",quote:"Keep moving. I never miss a chance to catch you."},
  {level:10,name:"Wilson",icon:"♛",description:"The Level 10 boss. A 3500-ELO challenge.",reward:"Laser Queen",quote:"Will u win us 😎"}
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
    ? '<img class="'+className+'" src="'+boss.sprite+'" alt="'+boss.name+' official character portrait" loading="lazy" referrerpolicy="no-referrer">'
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
