// ── STATE ────────────────────────────────────────────
let G = {};

function freshState(p1,p2,total,mode,vsCPU,cpuDifficulty,useWords){
  return {
    p1, p2, total, mode,
    vsCPU: !!vsCPU, cpuDifficulty: cpuDifficulty||'average',
    cpuTimer: null,          // pending "thinking" timeout for the CPU's next move
    round: 0,
    // Only Normal mode gets 2 randomized warm-up rounds; Complex and
    // Blackout both skip straight to the complex/factorial pool every round.
    plan: buildPlan(total, useWords),   // per-round question kind: 'percent' | 'algebra' | 'classic'
    roundOver: false,        // true once someone has answered correctly this round
    frozenUntil1: 0, frozenUntil2: 0,   // performance.now() timestamp when freeze ends
    wrongTotal1: 0, wrongTotal2: 0,     // cumulative wrong answers across the WHOLE match
    correct1: 0, correct2: 0,           // correct-answer counts — this decides the winner
    times1: [], times2: [],             // reaction times (ms) for correct answers only — shown at the end
    streakDots: [],                     // per-round point winner, for the streak row
    roundActive: false,
    roundStart: 0,
    stimulus: null,
    freezeIv1: null, freezeIv2: null,   // countdown-display intervals
    // Blackout mode only:
    isBlackoutRound: false,             // true if THIS round does the flash-then-hide cycle
    stimPhase: 'visible',               // 'visible' | 'hidden' — only meaningful when isBlackoutRound
    blackoutHideTimer: null, blackoutRevealTimer: null,
    solvedFromMemory: false,            // true if the winning tap landed while hidden — for the round-result badge
    roundWrong1: 0, roundWrong2: 0,     // wrong answers THIS ROUND per player — drives digit-masking count
    roundGuesses1: 0, roundGuesses2: 0, // wrong answers this round — 2nd one locks you out
    lockedOut1: false, lockedOut2: false,
    maskRevertTimer1: null, maskRevertTimer2: null,  // reverts the mask back to real digits when the freeze thaws
  };
}
