// ── CONFIG ──────────────────────────────────────────
// Times are estimates; tune them after a few real matches.
const TIMING={
  //          typical solve, freeze on a wrong tap, first hint, then every
  normal:  {typical:40,  freeze:10, hint:90,  every:30},
  complex: {typical:90,  freeze:18, hint:150, every:40},
  hard:    {typical:150, freeze:25, hint:240, every:60},
};
const FAST_WRONG_FRAC = 0.25;   // wrong within 25% of typical time = a guess
const FAST_WRONG_MULT = 1.6;
const MAX_GUESSES_PER_ROUND = 2;
const CELL_FREEZE_MS = 5000;    // wrong digit in an ordinary cell
const FLASH_MS = 900;           // how long right/wrong feedback shows
const RESULT_MS = 6000;         // solved grid stays up (tap to skip)
