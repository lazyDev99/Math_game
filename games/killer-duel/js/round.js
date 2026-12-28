// ── ROUND FLOW ───────────────────────────────────────
const clockText=ms=>{ const s=Math.floor(ms/1000); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
function stopClock(){ clearInterval(G.clockIv); G.clockIv=null; }

function nextRound(){
  G.round++; G.roundOver=false; G.roundActive=false; stopClock();
  G.frozenUntil1=0; G.frozenUntil2=0;
  G.roundGuesses1=0; G.roundGuesses2=0; G.lockedOut1=false; G.lockedOut2=false;

  [1,2].forEach(p=>{
    document.getElementById('gRound'+p).textContent=G.round+' of '+G.total;
    document.getElementById('gName'+p).textContent=p===1?G.p1:G.p2;
    document.getElementById('done'+p).classList.remove('show');
  });
  updateScoreDisplay(); updateStreak();
  if(G.cpuTimer){ clearTimeout(G.cpuTimer); G.cpuTimer=null; }
  document.getElementById('cpuThinking1').classList.remove('show');

  const pz=G.puzzle=genKiller(G.mode);
  G.notes=[{}, {}]; G.sel=[pz.target, pz.target]; G.flash=[null, null]; G.revealed=new Set();
  G.rec={cat:pz.n+'×'+pz.n, puzzle:pz, winner:0, ms:null, hints:0, wrong1:[], wrong2:[]};
  refreshFreezeVisuals(1); refreshFreezeVisuals(2);
  buildAnswers(pz.n);
  paintBoards();
  document.getElementById('clock').textContent='0:00';

  const first=G.round===1 && localStorage.getItem('killerduel_seen_hint')!=='1';
  [1,2].forEach(p=>document.getElementById('hint'+p).classList.toggle('show',first));

  show('game');
  G.roundActive=true; G.roundStart=performance.now();
  G.clockIv=setInterval(tickClock,250);
  if(G.vsCPU) scheduleCpuMove();
  if(document.hidden) pauseMatch();
}

// Clock, plus a revealed digit when a round drags on.
function tickClock(){
  if(G.roundOver){ stopClock(); return; }
  if(!G.roundActive) return;
  const ms=performance.now()-G.roundStart, T=TIMING[G.mode];
  document.getElementById('clock').textContent=clockText(ms);
  const due=ms<T.hint*1000 ? 0 : 1+Math.floor((ms/1000-T.hint)/T.every);
  if(G.rec.hints<due) revealDigit();
}
function revealDigit(){
  const pz=G.puzzle;
  G.rec.hints++;
  // follow the logical order, so each hint is the next useful step
  const known=new Set(pz.cages.filter(c=>c.cells.length===1).map(c=>c.cells[0]));
  const order=pz.order.filter(i=>i!==pz.target && !known.has(i) && !G.revealed.has(i));
  if(!order.length) return;
  G.revealed.add(order[0]); sndThaw(); paintBoards();
}

function updateScoreDisplay(){
  document.getElementById('gScore1').textContent=G.correct1;
  document.getElementById('gScore2').textContent=G.correct2;
  document.getElementById('tugFill').style.width=(50+50*(G.correct1-G.correct2)/G.total)+'%';
}
function updateStreak(){
  const row=document.getElementById('streakRow'); row.innerHTML='';
  for(let i=0;i<G.total;i++){
    const d=document.createElement('div'); d.className='s-dot';
    if(G.streakDots[i]===1) d.classList.add('p1');
    else if(G.streakDots[i]===2) d.classList.add('p2');
    else if(G.streakDots[i]===0) d.classList.add('tie');
    row.appendChild(d);
  }
}
