function showRoundResult(winner){
  const wName = winner===0 ? 'No point' : (winner===1 ? G.p1 : G.p2)+' scores';
  const wClass = winner===0 ? 'tie' : 'p'+winner;
  G.streakDots.push(winner);
  G.log.push(G.rec);
  updateStreak(); updateScoreDisplay();
  if(winner===0) sndNoPoint();

  [1,2].forEach(i=>{
    const w=document.getElementById('rrW'+i); w.textContent=wName; w.className='rr-winner '+wClass;
    drawBoard(document.getElementById('rrA'+i), G.puzzle, {solved:true});
    document.getElementById('rrM'+i).textContent = (winner ? 'in '+clockText(G.rec.ms)+',  ' : '')+G.correct1+' – '+G.correct2;
  });
  show('result');
  resultShownAt=performance.now();
  clearTimeout(G.nextTimer);
  G.nextTimer=setTimeout(advance, RESULT_MS);
}
// Tap the result screen to move on sooner.
function advance(){
  if(document.getElementById('roundResult').classList.contains('hidden')) return;
  clearTimeout(G.nextTimer);
  if(G.round>=G.total) showFinal();
  else interlude(()=>nextRound());
}
let resultShownAt=0;
document.getElementById('roundResult').addEventListener('click',()=>{ if(performance.now()-resultShownAt>1200) advance(); });

// ── FINAL ─────────────────────────────────────────────
function showFinal(){
  const avg = arr => arr.length ? Math.round(arr.reduce((a,b)=>a+b,0)/arr.length) : null;
  const best= arr => arr.length ? Math.round(Math.min(...arr)) : null;

  const avg1=avg(G.times1), avg2=avg(G.times2);
  const best1=best(G.times1), best2=best(G.times2);

  // Winner = most correct answers (this is what the match was actually scored on)
  let winPlayer=0; // 0=tie, 1=p1, 2=p2
  if(G.correct1>G.correct2) winPlayer=1;
  else if(G.correct2>G.correct1) winPlayer=2;

  const label=p=>winPlayer===0?{t:'Draw',c:'lose'}:winPlayer===p?{t:'You win',c:'win'}:{t:'You lose',c:'lose'};
  const fmtMs=ms=>ms==null?'—':clockText(ms);
  const cell=(v,k)=>`<div><div class="sv">${v}</div><div class="sk">${k}</div></div>`;
  [[1,G.p1,G.correct1,G.correct2,G.wrongTotal1,best1,avg1],[2,G.p2,G.correct2,G.correct1,G.wrongTotal2,best2,avg2]]
  .forEach(([p,name,mine,theirs,wrong,b,a])=>{
    const l=document.getElementById('finRL'+p); l.textContent=label(p).t; l.className='fin-result-label '+label(p).c;
    const n=document.getElementById('finW'+p); n.textContent=name; n.className='fin-winner p'+p;
    document.getElementById('finScore'+p).textContent=mine+' – '+theirs;
    document.getElementById('finGrid'+p).innerHTML=cell(fmtMs(b),'Best time')+cell(fmtMs(a),'Average')+cell(wrong,'Wrong taps');
  });

  saveHistory();
  sndFanfare();
  show('final');
}

// Play again keeps the same settings; Menu goes back to the title.
document.getElementById('againBtn').addEventListener('click',()=>document.getElementById('startBtn').click());
document.getElementById('homeBtn').addEventListener('click',()=>show('title'));
