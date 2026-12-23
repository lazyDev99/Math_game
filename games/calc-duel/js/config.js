// ── CONFIG ──────────────────────────────────────────
const BETWEEN_MS    = 1600;   // pause between rounds
const NUM_CHOICES   = 5;      // multiple-choice options per question

// Freeze penalty for a wrong answer: escalates every wrong answer across
// the whole match (not per-round). 3s, 5s, 7s, 9s...
// ── ANTI-GUESSING RULES ──────────────────────────────
// A wrong answer only hurts if the penalty is about as long as it takes the
// opponent to solve THAT question, so the freeze scales with the question's
// typical solve time (not with how many mistakes you've made all match).
//   1st wrong answer in a round → freeze ≈ 1.25× typical solve time
//                                  (doubled if it came in the first quarter
//                                   of that time — that's a guess, not a slip)
//   2nd wrong answer in a round → locked out until the next round
// If both players get locked out, nobody scores the round.
const FREEZE_MULT = 1.25;
const FREEZE_MIN_MS = 3000, FREEZE_MAX_MS = 10000, FREEZE_HARD_CAP_MS = 15000;
const FAST_WRONG_FRAC = 0.25;     // wrong within 25% of typical solve time = a guess
const FAST_WRONG_MULT = 2;
const MAX_GUESSES_PER_ROUND = 2;
