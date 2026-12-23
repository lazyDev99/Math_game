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

  const txt=`الجولة ${G.round} / ${G.total}`;
  document.getElementById('gRound1').textContent=txt;
  document.getElementById('gRound2').textContent=txt;
  document.getElementById('gName1').textContent=G.p1;
  document.getElementById('gName2').textContent=G.p2;
  document.getElementById('modeBadge').classList.toggle('show',G.mode!=='normal');
  document.getElementById('modeBadge').textContent = G.mode==='blackout' ? 'مستوى التعتيم' : 'المستوى الصعب';
  updateScoreDisplay();
  updateStreak();

  // Reset point overlays
  document.getElementById('done1').classList.remove('show');
  document.getElementById('done2').classList.remove('show');

  // Clear any blackout timers/state left over from a previous round
  clearBlackoutTimers();
  if(G.cpuTimer){ clearTimeout(G.cpuTimer); G.cpuTimer=null; }
  document.getElementById('cpuThinking1').classList.remove('show');
  if(G.maskRevertTimer1){ clearTimeout(G.maskRevertTimer1); G.maskRevertTimer1=null; }
  if(G.maskRevertTimer2){ clearTimeout(G.maskRevertTimer2); G.maskRevertTimer2=null; }
  G.solvedFromMemory=false;
  G.roundWrong1=0; G.roundWrong2=0;
  G.isBlackoutRound = G.mode==='blackout' && G.round%2===0;
  G.stimPhase='visible';
  setBlackoutVisual(false);

  // Generate equation for this round
  G.stimulus=generateEquation(G.round,G.total,G.plan,G.mode);
  renderStimulus();
  buildButtons(G.stimulus.choices);

  if(G.isBlackoutRound) scheduleBlackoutCycle();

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

  setTimeout(()=>{
    G.roundActive=true;
    G.roundStart=performance.now();
    if(G.vsCPU) scheduleCpuMove();
  },300);
}
