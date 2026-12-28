// ── CPU OPPONENT ──────────────────────────────────────
// Simulated as timing + an accuracy roll. Time grows with how many deductions
// the puzzle needs. These are estimates, not measured data.
function estimatePerformance(p){
  const perStep={normal:5, complex:5, hard:4.5}[G.mode];
  return { timeMs:(10+p.work*perStep)*1000, accuracy:{normal:.95, complex:.9, hard:.85}[G.mode] };
}

// Below/Average/Above/Elite all derive from the same per-question estimate
// above — Below is slower with a scaled-up error rate, Above and Elite are
// faster with the error rate cut down by different amounts, rather than
// four disconnected flat numbers.
const CPU_TIER_MODS = {
  below:   { thinkMult:1.6,  accMult:0.75 },
  average: { thinkMult:1.0,  accMult:1.0  },
  above:   { thinkMult:0.6,  errMult:0.4  }, // cuts the error rate by 60% instead of scaling accuracy up
  elite:   { thinkMult:0.35, errMult:0.12 }, // ~99th-percentile estimate: cuts the error rate by 88%, ~3x faster than Average — a plausible human ceiling, not near-instant/perfect
};

function computeCpuMove(){
  const base = estimatePerformance(G.puzzle);
  const tierMods = CPU_TIER_MODS[G.cpuDifficulty] || CPU_TIER_MODS.average;

  let accuracy = tierMods.errMult!=null
    ? 1-(1-base.accuracy)*tierMods.errMult
    : base.accuracy*tierMods.accMult;

  let thinkMs = base.timeMs * tierMods.thinkMult;

  accuracy = Math.max(0.1, Math.min(0.98, accuracy));
  // Small jitter so back-to-back rounds don't feel identical — this is NOT
  // an attempt to model real human RT-distribution variance, just enough
  // to avoid a robotic, perfectly repeating cadence.
  thinkMs = Math.round(thinkMs * (0.92 + Math.random()*0.16));

  return { accuracy, thinkMs };
}

function scheduleCpuMove(){
  if(!G.vsCPU || !G.roundActive || G.roundOver) return;
  const { accuracy, thinkMs } = computeCpuMove();
  if(G.cpuTimer) clearTimeout(G.cpuTimer);
  document.getElementById('cpuThinking1').classList.add('show');
  armCpu(accuracy, thinkMs);
}

function attemptCpuMove(accuracy){
  G.cpuTimer=null;
  if(!G.vsCPU || !G.roundActive || G.roundOver){
    document.getElementById('cpuThinking1').classList.remove('show');
    return;
  }

  if(G.lockedOut1){ document.getElementById('cpuThinking1').classList.remove('show'); return; }
  if(isFrozen(1)){
    // Still frozen from a previous wrong guess — check back right after it thaws.
    document.getElementById('cpuThinking1').classList.remove('show');
    const wait=Math.max(150, G.frozenUntil1-performance.now()+150);
    armCpu(accuracy, wait);
    return;
  }

  document.getElementById('cpuThinking1').classList.remove('show');
  const row=document.getElementById('btns1');
  const buttons=[...row.querySelectorAll('button')];
  if(buttons.length===0) return;
  const correctBtn = buttons.find(b=>b.dataset.choice===String(G.puzzle.solution[G.puzzle.target]));
  const wrongBtns = buttons.filter(b=>b!==correctBtn);
  const willBeCorrect = Math.random() < accuracy;
  const chosenBtn = (willBeCorrect || wrongBtns.length===0) ? correctBtn : wrongBtns[randInt(0,wrongBtns.length-1)];
  if(!chosenBtn) return;

  tap(1, chosenBtn.dataset.choice, chosenBtn, true);

  // If that was correct, G.roundOver is now true and the guard at the top
  // stops any further attempts. If it was wrong, re-derive fresh timing for
  // the retry (same reasoning as the first attempt) — the next attempt will
  // see isFrozen(1) and wait out the freeze automatically before it fires.
  if(!G.roundOver && !G.lockedOut1){
    const retry = computeCpuMove();
    document.getElementById('cpuThinking1').classList.add('show');
    armCpu(retry.accuracy, retry.thinkMs);
  }
}

function armCpu(accuracy,ms){
  G.cpuAcc=accuracy; G.cpuDue=performance.now()+ms;
  G.cpuTimer=setTimeout(()=>attemptCpuMove(accuracy), ms);
}
function resumeCpu(){
  if(G.lockedOut1) return;
  document.getElementById('cpuThinking1').classList.add('show');
  armCpu(G.cpuAcc, Math.max(150, G.cpuDue-performance.now()));
}
