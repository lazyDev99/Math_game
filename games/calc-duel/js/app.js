// ── APP SHELL: sheets, sound switch, pause, offline ──
const byId=id=>document.getElementById(id);
const openSheet=id=>byId(id).classList.add('open');
const closeSheet=id=>byId(id).classList.remove('open');
byId('optionsBtn').addEventListener('click',()=>openSheet('optionsModal'));
byId('optionsClose').addEventListener('click',()=>{ saveNames(); closeSheet('optionsModal'); });
byId('optionsModal').addEventListener('click',e=>{ if(e.target.id==='optionsModal'){ saveNames(); closeSheet('optionsModal'); } });

const soundButtons=[byId('soundToggle'),byId('soundToggle2')];
function paintSound(){
  soundButtons.forEach(b=>{ b.querySelector('.wave').style.display=muted?'none':''; b.setAttribute('aria-pressed',String(!muted)); });
}
soundButtons.forEach(b=>b.addEventListener('click',()=>{ setMuted(!muted); paintSound(); sndUi(); }));
paintSound();
document.addEventListener('click',e=>{ const b=e.target.closest('button'); if(b && !b.matches('.ans-btn') && !soundButtons.includes(b)) sndUi(); });

// Pausing hides the question and stops every timer. The same question comes back.
let paused=false, pausedAt=0, wasActive=false, cpuWaiting=false;
function pauseMatch(){
  if(paused || !G.round || G.roundOver || byId('gameScreen').classList.contains('hidden')) return;
  paused=true; pausedAt=performance.now(); wasActive=G.roundActive; G.roundActive=false;
  cpuWaiting=!!G.cpuTimer;
  clearTimeout(G.startTimer); clearTimeout(G.cpuTimer); G.cpuTimer=null;
  clearInterval(G.freezeIv1); clearInterval(G.freezeIv2);
  byId('gameScreen').style.visibility='hidden';
  openSheet('pauseModal');
}
function endPause(){ paused=false; byId('gameScreen').style.visibility=''; closeSheet('pauseModal'); resetRestart(); resetQuit(); }
function resumeMatch(){
  const now=performance.now(), away=now-pausedAt;
  endPause();
  if(!wasActive){ startRound(); return; }       // paused before the question opened
  G.roundStart+=away; G.frozenUntil1+=away; G.frozenUntil2+=away; G.roundActive=true;
  refreshFreezeVisuals(1); refreshFreezeVisuals(2);
  if(cpuWaiting) armCpu(G.cpuAcc, Math.max(150, G.cpuDue+away-now));
}
function abandonMatch(){ endPause(); G.roundOver=true; G.roundActive=false; }
byId('pauseBtn').addEventListener('click',pauseMatch);
byId('resumeBtn').addEventListener('click',resumeMatch);
const resetRestart=confirmTap(byId('restartBtn'),()=>{ abandonMatch(); byId('startBtn').click(); });
const resetQuit=confirmTap(byId('quitBtn'),()=>{ abandonMatch(); show('title'); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden) pauseMatch(); });

if('serviceWorker' in navigator && location.protocol.startsWith('http'))
  navigator.serviceWorker.register('sw.js').catch(()=>{});

// What the phone's back gesture does on each screen.
const isOpen=id=>byId(id).classList.contains('open');
const isUp=id=>!byId(id).classList.contains('hidden');
initNav(()=>{
  if(isOpen('pauseModal')) return ()=>byId('resumeBtn').click();
  if(isOpen('aboutModal')) return ()=>byId('modalClose').click();
  if(isOpen('optionsModal')) return ()=>byId('optionsClose').click();
  if(isUp('historyScreen')) return ()=>byId('historyBack').click();
  if(isUp('finalScreen')) return ()=>byId('homeBtn').click();
  if(isUp('gameScreen')) return pauseMatch;
  if(isUp('titleScreen')) return null;
  return ()=>{};          // countdown and round result: ignore
});
