// ── STATE ────────────────────────────────────────────
let G = {};

function freshState(p1,p2,total,mode,vsCPU,cpuDifficulty,useWords,puzzles){
  return {
    p1, p2, total, mode, puzzles,
    vsCPU: !!vsCPU, cpuDifficulty: cpuDifficulty||'average',
    cpuTimer: null,          // pending "thinking" timeout for the CPU's next move
    round: 0,
    // Only Normal mode gets 2 randomized warm-up rounds; Complex and
    // Hard both skip straight to the complex pool every round.
    plan: buildPlan(total, useWords, puzzles),   // per-round question kind: 'percent' | 'algebra' | 'classic'
    roundOver: false,        // true once someone has answered correctly this round
    frozenUntil1: 0, frozenUntil2: 0,   // performance.now() timestamp when freeze ends
    wrongTotal1: 0, wrongTotal2: 0,     // cumulative wrong answers across the WHOLE match
    correct1: 0, correct2: 0,           // correct-answer counts — this decides the winner
    times1: [], times2: [],             // reaction times (ms) for correct answers only — shown at the end
    streakDots: [],                     // per-round point winner, for the streak row
    roundActive: false,
    roundStart: 0,
    stimulus: null,
    seenPuzzles: new Set(), familyBag: [],
    usedWords: new Set(),                 // word templates already asked this match
    rec: null, log: [],                  // per-round record, saved for the history screen
    freezeIv1: null, freezeIv2: null,   // countdown-display intervals
    roundGuesses1: 0, roundGuesses2: 0, // wrong answers this round — 2nd one locks you out
    lockedOut1: false, lockedOut2: false,
  };
}
