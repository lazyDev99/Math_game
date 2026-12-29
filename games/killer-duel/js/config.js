// ── CONFIG ──────────────────────────────────────────
const DEFAULT_COUNT={normal:3, complex:2, hard:2};   // puzzles per match
// Anti-guessing: this many wrong digits inside the window freezes that side.
// Right digits don't reset the count, or guessing would still pay.
const WRONG_LIMIT=3, WRONG_WINDOW_MS=30000;
const PENALTY_MS=15000, PENALTY_STEP_MS=5000, PENALTY_MAX_MS=30000;
const NEXT_PUZZLE_MS=1300;      // celebration before the next grid
// CPU seconds per digit (estimates, not measured data)
const CPU_PACE={normal:6, complex:7, hard:10};
