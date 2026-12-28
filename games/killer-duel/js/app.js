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

// Pausing hides the grid and stops the clock. The same puzzle and notes come back.
let paused=false, pausedAt=0;
function pauseMatch(){
  if(paused || !G.roundActive || G.roundOver) return;
  paused=true; pausedAt=performance.now(); G.roundActive=false;
  clearTimeout(G.cpuTimer); G.cpuTimer=null;
  clearInterval(G.freezeIv1); clearInterval(G.freezeIv2);
  byId('gameScreen').style.visibility='hidden';
  openSheet('pauseModal');
}
function endPause(){ paused=false; byId('gameScreen').style.visibility=''; closeSheet('pauseModal'); }
byId('pauseBtn').addEventListener('click',pauseMatch);
byId('resumeBtn').addEventListener('click',()=>{
  const away=performance.now()-pausedAt;
  G.roundStart+=away; G.frozenUntil1+=away; G.frozenUntil2+=away; G.cpuDue+=away;
  endPause(); G.roundActive=true;
  refreshFreezeVisuals(1); refreshFreezeVisuals(2);
  if(G.vsCPU) resumeCpu();
});
byId('quitBtn').addEventListener('click',()=>{ endPause(); stopClock(); G.roundOver=true; show('title'); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden) pauseMatch(); });

if('serviceWorker' in navigator && location.protocol.startsWith('http'))
  navigator.serviceWorker.register('sw.js').catch(()=>{});
