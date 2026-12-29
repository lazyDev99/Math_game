// ── THE RACE ─────────────────────────────────────────
// Both players get the same set of puzzles, in different orders, mirrored
// differently. First to fill every grid wins.
let G={};
const byP=(name,p)=>document.getElementById(name+p);
const clockText=ms=>{ const s=Math.floor(ms/1000); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };

function newMatch(names,count,mode,vsCPU,cpuDifficulty){
  const set=range(count).map(()=>genKiller(mode));
  const player=i=>({ name:names[i], queue:shuffle(range(count)), done:[], cur:null, pz:null,
    fill:{}, sel:null, wrong:0, recent:[], penalties:0, frozenUntil:0, busy:false, startedAt:0, nextDue:0 });
  return { mode, vsCPU, cpuDifficulty, set, count, p:[player(0),player(1)], active:false, over:false,
           start:0, clockIv:null, timers:[], freezeIv:[null,null], winner:0 };
}
// Never the puzzle the opponent is on, unless it is the only one left
// (and then it is still a different mirror image).
function takeNext(p){
  const me=G.p[p-1], other=G.p[2-p];
  let k=me.queue.findIndex(id=>id!==other.cur);
  if(k<0) k=0;
  me.cur=me.queue.splice(k,1)[0];
  // player 1 and player 2 never share an orientation
  me.pz=mirrorPuzzle(G.set[me.cur], p===1?'tb':'lr');
  me.fill={}; me.sel=null; me.busy=false; me.startedAt=performance.now();
}

function startMatch(){
  takeNext(1); takeNext(2);
  [1,2].forEach(p=>{
    byP('gName',p).textContent=G.p[p-1].name;
    byP('done',p).classList.remove('show');
    buildAnswers(p); paintProgress(p); paintBoard(p,{deal:true}); refreshFreeze(p);
  });
  byP('cpuThinking',1).classList.toggle('show',G.vsCPU);
  document.getElementById('clock').textContent='0:00';
  show('game');
  G.active=true; G.start=performance.now();
  G.clockIv=setInterval(()=>{ if(G.active) document.getElementById('clock').textContent=clockText(performance.now()-G.start); },250);
  if(G.vsCPU) armCpu(cpuDelay());
  if(document.hidden) pauseMatch();
}
function stopMatch(){
  G.active=false; G.over=true; clearInterval(G.clockIv); clearTimeout(G.cpuTimer);
  (G.timers||[]).forEach(clearTimeout); (G.freezeIv||[]).forEach(clearInterval);
}

const isFrozen=p=>performance.now()<G.p[p-1].frozenUntil;
const isShown=(me,i)=>me.pz.given.includes(i) || me.fill[i]!=null;

// A number key fills the selected cell.
function press(p,v,btn){
  const me=G.p[p-1], i=me.sel;
  if(!G.active || me.busy || isFrozen(p)) return;
  if(i==null){ paintBoard(p,{nudge:true}); return; }
  if(isShown(me,i)) return;
  if(me.pz.solution[i]!==v){ wrongDigit(p,i,v,btn); return; }

  me.fill[i]=v;
  const n=me.pz.n, {bh,bw}=KILLER_SHAPES[n];
  // row, column, box or cage just completed -> it ripples
  const groups=geometry(n).units.concat(me.pz.cages.map(c=>c.cells)).filter(u=>u.length>1 && u.includes(i) && u.every(x=>isShown(me,x)));
  const wave=[...new Set(groups.flat())];
  const complete=range(n*n).every(x=>isShown(me,x));
  sndPlace(p,wave.length>0);
  paintBoard(p,{pop:i, wave: complete?range(n*n):wave, from:i});
  paintKeys(p); paintProgress(p);
  if(complete) finishPuzzle(p);
}
function wrongDigit(p,i,v,btn){
  const me=G.p[p-1], now=performance.now();
  me.wrong++; sndWrong();
  me.recent=me.recent.filter(t=>now-t<WRONG_WINDOW_MS); me.recent.push(now);
  if(me.recent.length>=WRONG_LIMIT){
    me.frozenUntil=now+Math.min(PENALTY_MS+PENALTY_STEP_MS*me.penalties++, PENALTY_MAX_MS);
    me.recent=[];
    refreshFreeze(p);
  }
  paintBoard(p,{wrong:i, v});
  if(btn){ btn.classList.add('flash-wrong'); setTimeout(()=>btn.classList.remove('flash-wrong'),300); }
  G.timers.push(setTimeout(()=>{ if(me.sel===i && !me.busy) paintBoard(p); },650));
}

function finishPuzzle(p){
  const me=G.p[p-1], now=performance.now();
  me.done.push({id:me.cur, ms:Math.round(now-me.startedAt)});
  me.busy=true; me.sel=null;
  paintProgress(p);
  particles(byP('board',p),true);
  if(me.done.length===G.count){
    G.winner=p; G.total=Math.round(now-G.start); stopMatch(); sndFanfare();
    G.timers=[setTimeout(showFinal,NEXT_PUZZLE_MS)];
    return;
  }
  sndCorrect(p);
  const banner=byP('done',p);
  banner.textContent='Solved! '+me.done.length+' of '+G.count; banner.classList.add('show');
  me.nextDue=now+NEXT_PUZZLE_MS; queueNext(p,NEXT_PUZZLE_MS);
}
function queueNext(p,ms){
  G.timers.push(setTimeout(()=>{
    byP('done',p).classList.remove('show');
    takeNext(p); paintBoard(p,{deal:true}); paintKeys(p); paintProgress(p);
  },ms));
}

// One dot per puzzle, plus a bar for the grid in hand.
function paintProgress(p){
  const me=G.p[p-1], row=byP('dots',p); row.textContent='';
  for(let k=0;k<G.count;k++){
    const d=document.createElement('i'), f=document.createElement('b');
    let part=k<me.done.length?1:0;
    if(k===me.done.length && me.pz && !me.busy) part=Object.keys(me.fill).length/me.pz.order.length;
    f.style.width=(part*100)+'%'; d.appendChild(f); row.appendChild(d);
  }
  byP('gScore',p).textContent=me.done.length+'/'+G.count;
  const share=q=>{ const x=G.p[q]; return x.done.length + (x.pz && !x.busy ? Object.keys(x.fill).length/x.pz.order.length : 0); };
  document.getElementById('tugFill').style.width=(50+50*(share(0)-share(1))/G.count)+'%';
}

function refreshFreeze(p){
  clearInterval(G.freezeIv[p-1]);
  const overlay=byP('freezeOv',p), wrap=byP('rowWrap',p);
  const tick=()=>{
    const left=G.p[p-1].frozenUntil-performance.now();
    overlay.classList.toggle('show',left>0); wrap.classList.toggle('frozen',left>0);
    if(left>0) byP('freezeSec',p).textContent=Math.ceil(left/1000)+'s';
    else { clearInterval(G.freezeIv[p-1]); if(G.p[p-1].penalties && G.active) sndThaw(); }
  };
  if(isFrozen(p)) G.freezeIv[p-1]=setInterval(tick,100);
  overlay.classList.toggle('show',isFrozen(p)); wrap.classList.toggle('frozen',isFrozen(p));
  if(isFrozen(p)) tick();
}
