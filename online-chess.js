(() => {
"use strict";
const db=window.illegalChessSupabase;
if(!db)return;
let user=null,activeMatchId=null,stateTimer=null,inviteTimer=null,moveBusy=false,achievementClaimedFor="";
const fire=(name,detail)=>window.dispatchEvent(new CustomEvent(name,{detail}));
async function getState(matchId){
 const {data,error}=await db.functions.invoke("online-chess",{body:{action:"state",match_id:matchId}});
 if(error)throw new Error(error.message||"Could not sync match.");
 if(data?.error)throw new Error(data.error);
 return data;
}
function sync(state){fire("illegal-chess-online-sync",state);}
async function claimAchievement(state){
 if(state.status!=="finished"||achievementClaimedFor===state.match_id)return;
 achievementClaimedFor=state.match_id;
 const {data,error}=await db.rpc("award_play_the_dev",{p_match_id:state.match_id});
 if(!error&&data===true)fire("illegal-chess-achievement-unlocked",{name:"PLAY THE DEV"});
}
function clearFinishedMatch(){
 if(stateTimer)clearInterval(stateTimer);
 stateTimer=null;
 activeMatchId=null;
 moveBusy=false;
}
async function pollState(){
 if(!user||!activeMatchId)return;
 try{
  const state=await getState(activeMatchId);
  sync(state);
  if(state.status==="finished"){
   await claimAchievement(state);
   if(state.result==="draw")document.getElementById("game-status").textContent="Draw game — match completed.";
   clearFinishedMatch();
  }
 }catch(error){
  console.warn("Online match sync:",error);
 }
}
async function findAcceptedMatch(){
 if(!user||activeMatchId)return;
 const {data,error}=await db.from("match_invitations")
  .select("id,match_id,created_at,status")
  .or("sender_id.eq."+user.id+",recipient_id.eq."+user.id)
  .eq("status","accepted").not("match_id","is",null)
  .order("created_at",{ascending:false}).limit(15);
 if(error||!Array.isArray(data))return;
 for(const invitation of data){
  try{
   const state=await getState(invitation.match_id);
   if(state.status!=="ready")continue;
   activeMatchId=state.match_id;
   fire("illegal-chess-online-start",state);
   sync(state);
   if(stateTimer)clearInterval(stateTimer);
   stateTimer=setInterval(pollState,1100);
   return;
  }catch(error){console.warn("Could not resume accepted match:",error);}
 }
}
async function submitMove(detail){
 if(!user||!activeMatchId||moveBusy)return;
 moveBusy=true;
 try{
  const {data,error}=await db.functions.invoke("online-chess",{body:{
   action:"move",match_id:activeMatchId,from:detail.from,to:detail.to,promotion:detail.promotion||undefined
  }});
  if(error)throw new Error(error.message||"Move could not be sent.");
  if(data?.error)throw new Error(data.error);
  sync(data);
  if(data.status==="finished"){await claimAchievement(data);clearFinishedMatch();}
 }catch(error){
  fire("illegal-chess-online-move-error",{message:error.message||"Move rejected. Syncing board…"});
  await pollState();
 }finally{moveBusy=false;}
}
window.addEventListener("illegal-chess-online-move-request",event=>submitMove(event.detail||{}));
window.addEventListener("illegal-chess-online-match-ended",()=>pollState());
function start(){
 if(!user)return;
 findAcceptedMatch();
 if(!inviteTimer)inviteTimer=setInterval(findAcceptedMatch,1800);
}
db.auth.onAuthStateChange((_event,session)=>{
 user=session?.user||null;
 if(!user){
  if(stateTimer)clearInterval(stateTimer);
  if(inviteTimer)clearInterval(inviteTimer);
  stateTimer=null;inviteTimer=null;activeMatchId=null;moveBusy=false;
 }else start();
});
db.auth.getSession().then(({data})=>{user=data.session?.user||null;if(user)start();});
})();