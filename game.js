const knightmareArt = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="horse" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f0edff"/><stop offset=".48" stop-color="#9c96b5"/><stop offset="1" stop-color="#39334f"/></linearGradient><linearGradient id="glow" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#c47aff"/><stop offset="1" stop-color="#39e6ff"/></linearGradient></defs><ellipse cx="119" cy="211" rx="82" ry="12" fill="#171323"/><path d="M53 190h134l-13 25H66z" fill="#302941" stroke="#bba7ff" stroke-width="5"/><path d="M75 190c4-24 13-42 31-55l-8-23-24-19 13-22 29 11 17-39 17 8 4 31c21 10 34 30 30 53l-9 55z" fill="url(#horse)" stroke="#242033" stroke-width="7" stroke-linejoin="round"/><path d="M102 111L78 91 88 69l29 13 16-37 16 8 3 34-19 23z" fill="#d9d3e9" stroke="#29243d" stroke-width="6" stroke-linejoin="round"/><path d="M129 104l31 9-8 15-31-6z" fill="#292238"/><path d="M147 91l17 4-4 13-18-5z" fill="#171323"/><path d="M153 98l7 2" stroke="#65efff" stroke-width="5" stroke-linecap="round"/><path d="M107 130l28 13-17 25-26-12z" fill="#77708d" stroke="#29243d" stroke-width="5"/><path d="M131 148l33-20 11 14-32 25z" fill="#554d70" stroke="#29243d" stroke-width="5"/><path d="M163 132l36-24 11 13-36 25z" fill="url(#glow)" stroke="#29243d" stroke-width="5" stroke-linejoin="round"/><path d="M197 108l20-12 8 10-19 14z" fill="#b8fbff" stroke="#29243d" stroke-width="4"/><circle cx="213" cy="106" r="5" fill="#fff"/><path d="M188 99l4-13m9 10 10-9m-1 19 14 1" stroke="#65efff" stroke-width="3.5" stroke-linecap="round"/><path d="M69 190h105" stroke="#d4c7ff" stroke-width="4" stroke-linecap="round"/></svg>');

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
