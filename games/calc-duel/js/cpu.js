// ── CPU OPPONENT ──────────────────────────────────────
// The CPU is simulated purely as timing + an accuracy roll — it doesn't
// "see" the masked/hidden display, it just knows the real answer and
// decides whether to get it right. Rather than one flat accuracy/speed
// number per difficulty, "Average" is built up PER QUESTION from the
// equation's own structure, reasoned from well-established arithmetic-
// cognition findings:
//   - the "problem size effect": bigger/more operations = slower & less accurate
//   - multiplication/division facts are retrieved more slowly and less
//     reliably than addition/subtraction facts of the same digit size
//   - each additional operation in a multi-step expression adds real
//     serial "carry the intermediate result forward" processing time —
//     it isn't done in parallel
//   - un-parenthesized order-of-operations (e.g. "a + b × c") is a well
//     known common error source for people who don't routinely apply
//     precedence rules, on top of just being a longer expression
//   - factorial is a less automatic/overlearned fact for most adults
//     than basic arithmetic, so it's treated like a mid-cost retrieval
// This is a reasoned estimate, not measured data — see the in-app note
// next to the difficulty picker. Below/Above Average scale around it
// rather than being independent guesses, so all three tiers stay
// internally consistent with each other.
function estimateHumanPerformance(symbol){
  const opTokens = symbol.match(/[+−×÷]/g) || [];
  const hasFactorial = /!/.test(symbol);
  const hasParens = /\(/.test(symbol);
  const hasMultDiv = /[×÷]/.test(symbol);
  const hasAddSub = /[+−]/.test(symbol);
  const needsOrderOfOps = hasMultDiv && hasAddSub && !hasParens; // e.g. "a + b × c"

  let timeMs = 1000; // base: read the prompt, scan 4 choices, register a tap
  let opCount = 0;
  opTokens.forEach(op=>{
    opCount++;
    timeMs += (op==='×'||op==='÷') ? 1300 : 900; // mult/div facts retrieved more slowly
  });
  if(hasFactorial){ opCount++; timeMs += 1100; }
  if(opCount>1) timeMs += (opCount-1)*1000; // serial cost of carrying an intermediate result forward
  if(needsOrderOfOps) timeMs += 1200; // extra pause to work out precedence correctly

  let accuracy = 0.95;
  if(opCount>1) accuracy -= (opCount-1)*0.05;
  if(hasMultDiv) accuracy -= 0.03;
  if(needsOrderOfOps) accuracy -= 0.12; // precedence mistakes are a common real error source
  if(hasFactorial) accuracy -= 0.05;
  accuracy = Math.max(0.35, Math.min(0.97, accuracy));

  return { timeMs, accuracy };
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
  const base = G.stimulus.cpu || estimateHumanPerformance(G.stimulus.symbol);
  const tierMods = CPU_TIER_MODS[G.cpuDifficulty] || CPU_TIER_MODS.average;

  let accuracy = tierMods.errMult!=null
    ? 1-(1-base.accuracy)*tierMods.errMult
    : base.accuracy*tierMods.accMult;

  let thinkMs = base.timeMs * tierMods.thinkMult;

  // Blackout mode's vanish-and-recall demand taxes the CPU a bit too.
  if(G.mode==='blackout'){ accuracy -= 0.06; thinkMs *= 1.1; }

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
  G.cpuTimer = setTimeout(()=>attemptCpuMove(accuracy), thinkMs);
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
    G.cpuTimer=setTimeout(()=>attemptCpuMove(accuracy), wait);
    return;
  }

  document.getElementById('cpuThinking1').classList.remove('show');
  const row=document.getElementById('btns1');
  const buttons=[...row.querySelectorAll('button')];
  if(buttons.length===0) return;
  const correctBtn = buttons.find(b=>b.dataset.choice===G.stimulus.answer);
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
    G.cpuTimer=setTimeout(()=>attemptCpuMove(retry.accuracy), retry.thinkMs);
  }
}
