function showRoundResult(winner){
  const wName = winner===0 ? 'NO POINT' : winner===1 ? G.p1 : G.p2;
  const wClass = winner===0 ? 'tie' : winner===1 ? 'p1' : 'p2';

  G.streakDots.push(winner);
  updateStreak();

  const eqText = G.stimulus.resultText || (G.stimulus.symbol + ' = ' + G.stimulus.answer);

  ['rrW1','rrW2'].forEach(id=>{ const el=document.getElementById(id); el.textContent=wName; el.className='rr-winner '+wClass; });
  ['rrT1a','rrT1b'].forEach(id=>{ const el=document.getElementById(id); el.dir='auto'; setMath(el,eqText); });
  ['rrT2a','rrT2b'].forEach(id=>document.getElementById(id).textContent = winner===0 ? (G.correct1+' – '+G.correct2) : (winner===1?G.correct1:G.correct2)+' pts');
  ['rrN1a','rrN1b'].forEach(id=>document.getElementById(id).textContent='ANSWER');
  ['rrN2a','rrN2b'].forEach(id=>document.getElementById(id).textContent = winner===0 ? '🔒 BOTH LOCKED OUT' : G.solvedFromMemory ? '🧠 FROM MEMORY' : wName.toUpperCase());

  show('result');

  // Auto-advance
  setTimeout(()=>{
    if(G.round>=G.total) showFinal();
    else countdown(()=>nextRound());
  }, BETWEEN_MS);
}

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

  const trophy1 = winPlayer===1?'🏆':winPlayer===2?'💔':'🤝';
  const trophy2 = winPlayer===2?'🏆':winPlayer===1?'💔':'🤝';
  const rl1 = winPlayer===1?{t:'WINNER',c:'win'}:winPlayer===2?{t:'LOSER',c:'lose'}:{t:'TIE',c:'win'};
  const rl2 = winPlayer===2?{t:'WINNER',c:'win'}:winPlayer===1?{t:'LOSER',c:'lose'}:{t:'TIE',c:'win'};

  document.getElementById('finTr1').textContent=trophy1;
  document.getElementById('finTr2').textContent=trophy2;

  const fw1=document.getElementById('finW1'); fw1.textContent=G.p1; fw1.className='fin-winner p1';
  const fw2=document.getElementById('finW2'); fw2.textContent=G.p2; fw2.className='fin-winner p2';

  const rl1el=document.getElementById('finRL1'); rl1el.textContent=rl1.t; rl1el.className='fin-result-label '+rl1.c;
  const rl2el=document.getElementById('finRL2'); rl2el.textContent=rl2.t; rl2el.className='fin-result-label '+rl2.c;

  const fmtMs=ms=>ms==null?'—':(ms/1000).toFixed(1)+'s';

  // Score is the headline stat; reaction time is revealed here for the
  // first time, as a secondary "how you played" stat, not the win condition.
  const gridHTML=(pClass,score,wrong,b,a)=>`
    <div class="stat-box ${pClass}">
      <div class="sv">${score}</div><div class="sk">CORRECT</div>
    </div>
    <div class="stat-box ${pClass}">
      <div class="sv">${wrong}</div><div class="sk">WRONG</div>
    </div>
    <div class="stat-box ${pClass}">
      <div class="sv" style="font-size:16px">${fmtMs(b)}</div>
      <div class="sk">BEST RT</div>
    </div>
    <div class="stat-box ${pClass}">
      <div class="sv" style="font-size:16px">${fmtMs(a)}</div>
      <div class="sk">AVG RT</div>
    </div>`;

  document.getElementById('finGrid1').innerHTML=gridHTML('p1',G.correct1,G.wrongTotal1,best1,avg1);
  document.getElementById('finGrid2').innerHTML=gridHTML('p2',G.correct2,G.wrongTotal2,best2,avg2);

  // Verdict
  let vTxt='';
  if(G.correct1!==G.correct2){
    const fName=G.correct1>G.correct2?G.p1:G.p2;
    const fScore=Math.max(G.correct1,G.correct2), sScore=Math.min(G.correct1,G.correct2);
    vTxt=`<strong>${fName}</strong> took the match <strong>${fScore}–${sScore}</strong> on correct answers.`;
  } else {
    vTxt=`Dead even at <strong>${G.correct1}–${G.correct2}</strong> — call it a draw.`;
  }
  if(avg1!=null && avg2!=null){
    const rtName=avg1<avg2?G.p1:G.p2;
    vTxt+=` <strong>${rtName}</strong> answered faster on average (${fmtMs(Math.min(avg1,avg2))} vs ${fmtMs(Math.max(avg1,avg2))}), for what it's worth.`;
  }
  document.getElementById('finVerdict').innerHTML=`<div class="vt">⚡ FINAL BREAKDOWN</div><div class="vb">${vTxt}</div>`;

  // Style winner/loser halves
  const h1=document.getElementById('finHalf1'), h2=document.getElementById('finHalf2');
  h1.className='fin-half top'; h2.className='fin-half';
  if(winPlayer===1){ h1.classList.add('winner-bg','winner-flash'); h2.classList.add('loser-bg'); }
  else if(winPlayer===2){ h2.classList.add('winner-bg','winner-flash'); h1.classList.add('loser-bg'); }

  // Clear any leftover content in the old category-table slots (unused now)
  const catEl1=document.getElementById('catTable1');
  const catEl2=document.getElementById('catTable2');
  if(catEl1) catEl1.innerHTML='';
  if(catEl2) catEl2.innerHTML='';

  sndFanfare();
  show('final');
}

document.getElementById('againBtn').addEventListener('click',()=>show('title'));
