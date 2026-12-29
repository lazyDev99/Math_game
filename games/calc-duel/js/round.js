// ── NEXT ROUND ───────────────────────────────────────
function nextRound(){
  G.round++;
  G.roundOver=false;
  G.roundActive=false;

  // Freeze is scoped to the round it happened in — clear any leftover
  // freeze from the previous round so it never carries over.
  G.frozenUntil1=0; G.frozenUntil2=0;
  G.roundGuesses1=0; G.roundGuesses2=0; G.lockedOut1=false; G.lockedOut2=false;
  refreshFreezeVisuals(1); refreshFreezeVisuals(2);

  const txt=`${G.round} of ${G.total}`;
  document.getElementById('gRound1').textContent=txt;
  document.getElementById('gRound2').textContent=txt;
  document.getElementById('gName1').textContent=G.p1;
  document.getElementById('gName2').textContent=G.p2;
  document.getElementById('modeBadge').classList.toggle('show',G.mode!=='normal');
  document.getElementById('modeBadge').textContent = G.mode==='hard' ? 'HARD MODE' : 'COMPLEX MODE';
  updateScoreDisplay();
  updateStreak();

  // Reset point overlays
  document.getElementById('done1').classList.remove('show');
  document.getElementById('done2').classList.remove('show');

  if(G.cpuTimer){ clearTimeout(G.cpuTimer); G.cpuTimer=null; }
  document.getElementById('cpuThinking1').classList.remove('show');
  // Generate equation for this round
  G.stimulus=generateEquation(G.round,G.total,G.plan,G.mode);
  G.rec={cat:G.stimulus.category, symbol:G.stimulus.symbol, result:G.stimulus.resultText,
         word:!!G.stimulus.word, rule:G.stimulus.rule, winner:0, ms:null, wrong1:[], wrong2:[]};
  renderStimulus();
  buildButtons(G.stimulus.choices);

  // First-ever round for this device: show an inline tap hint instead of
  // requiring the About modal. Dismissed permanently after the first tap.
  if (G.round===1 && localStorage.getItem('calcduel_seen_hint')!=='1'){
    document.getElementById('hint1').classList.add('show');
    document.getElementById('hint2').classList.add('show');
  } else {
    document.getElementById('hint1').classList.remove('show');
    document.getElementById('hint2').classList.remove('show');
  }

  show('game');

  startRound();
}
// The short beat before answers count.
function startRound(){
  clearTimeout(G.startTimer);
  G.startTimer=setTimeout(()=>{
    G.roundActive=true;
    G.roundStart=performance.now();
    if(G.vsCPU) scheduleCpuMove();
    if(document.hidden) pauseMatch();
  },300);
}
