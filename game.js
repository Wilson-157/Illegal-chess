const bosses = [
  {level:1,name:"GothamChess",icon:"♛",description:"Uses the normal Chess.com GothamChess sprite. He plays fairly and never cheats.",reward:"Queen Spawner"},
  {level:2,name:"Geo",icon:"🔷",description:"The default Geometry Dash cube. Uses original GD-style blocks and spikes.",reward:"Block Placer · 5 uses per match"},
  {level:3,name:"Gemini",icon:"♜",description:"A tricky opponent with a surprise up its sleeve.",reward:"Gun"},
  {level:4,name:"ChatGPT",icon:"🤖",description:"The chaos engine. Ten seconds. No rules. Then everything resets.",reward:"CHATGOT CHAOS"},
  {level:5,name:"Mittens",icon:"🐈",description:"Uses the Chess.com Mittens sprite, including in Coaches. No cheats. Just terrifying chess strength.",reward:"Body Swap"},
  {level:6,name:"Knightmare",icon:"♞",description:"Survive the challenge and keep your pieces moving.",reward:"Double Jump"},
  {level:10,name:"Wilson",icon:"👑",description:"The Level 10 boss. A 3500-ELO challenge.",reward:"Laser Queen"}
];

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
  card.innerHTML=`<div class="boss-icon">${boss.icon}</div><h3>LEVEL ${boss.level} · ${boss.name}</h3><p>${boss.description}</p><span class="reward">🏆 ${boss.reward}</span>`;
  bossGrid.appendChild(card);
});

const levelGrid=document.getElementById("level-grid");
[1,2,3,4,5,6,7,8,9,10,20,30,40,50,60,70,80,90,100].forEach(level=>{
  const boss=bosses.find(item=>item.level===level);
  const button=document.createElement("button");
  button.className="level-card";
  button.innerHTML=`<span><span class="level-number">${String(level).padStart(2,"0")}</span><strong>${boss?boss.name:level===100?"ALL BOSSES TEAM UP":"CHALLENGE "+level}</strong></span><span>${boss?"BOSS":"LOCKED"} →</span>`;
  button.addEventListener("click",()=>{
    document.getElementById("challenge-title").textContent=boss?boss.name.toUpperCase():level===100?"ALL BOSSES TEAM UP":"LEVEL "+level;
    document.getElementById("challenge-copy").textContent=level===100
      ?"The entire boss team is waiting. The arena is 32 × 32. Defeat them to earn Common Random Cheat, Legendary Random Cheat and Laser Queen."
      :boss?`Defeat ${boss.name} to unlock ${boss.reward}. The playable boss battle is coming in the next development stage.`:"This challenge is being prepared. More levels will unlock as development continues.";
    showScreen("coming-soon");
  });
  levelGrid.appendChild(button);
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
