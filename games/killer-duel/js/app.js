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

// Pausing hides the grids and stops every timer. Nothing is lost.
let paused=false, pausedAt=0;
function pauseMatch(){
  if(paused || !G.active) return;
  paused=true; pausedAt=performance.now(); G.active=false;
  clearTimeout(G.cpuTimer); G.timers.forEach(clearTimeout); G.timers=[];
  G.freezeIv.forEach(clearInterval);
  byId('gameScreen').style.visibility='hidden';
  openSheet('pauseModal');
}
function endPause(){ paused=false; byId('gameScreen').style.visibility=''; closeSheet('pauseModal'); resetRestart(); resetQuit(); }
byId('pauseBtn').addEventListener('click',pauseMatch);
byId('resumeBtn').addEventListener('click',()=>{
  const now=performance.now(), away=now-pausedAt;
  G.start+=away; G.cpuDue+=away; endPause(); G.active=true;
  G.p.forEach((me,k)=>{
    me.startedAt+=away; me.frozenUntil+=away; me.recent=me.recent.map(t=>t+away);
    if(me.busy){ me.nextDue+=away; queueNext(k+1, Math.max(0,me.nextDue-now)); }
    refreshFreeze(k+1);
  });
  if(G.vsCPU) armCpu(Math.max(200,G.cpuDue-now));
});
const resetRestart=confirmTap(byId('restartBtn'),()=>{ endPause(); stopMatch(); byId('startBtn').click(); });
const resetQuit=confirmTap(byId('quitBtn'),()=>{ endPause(); stopMatch(); show('title'); });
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
