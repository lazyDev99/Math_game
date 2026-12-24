// ── MATH EQUATION ENGINE ─────────────────────────────
// All operands are single digits (1-9) — the RESULT is free to be larger.
// Exactly two rounds in the whole match are "simple" (one plain addition,
// one plain subtraction) — WHICH round gets which is randomized per match
// via G.simpleMap so it's never predictable. Every other round draws from
// a complex two-step pool that itself gets harder as the match goes on.
function d(){ return randInt(1,9); } // a single digit, 1-9


// Pick a single-digit dividend/divisor pair that divides evenly, e.g. 8÷2.
function divisiblePair(){
  const DIVISORS={1:[1],2:[1,2],3:[1,3],4:[1,2,4],5:[1,5],6:[1,2,3,6],7:[1,7],8:[1,2,4,8],9:[1,3,9]};
  const a=d();
  const divs=DIVISORS[a];
  const b=divs[randInt(0,divs.length-1)];
  return {a,b,q:a/b};
}

function genSimpleAdd(){
  const a=d(), b=d();
  return { text:`${a} + ${b}`, answer:a+b };
}
function genSimpleSub(){
  let a=d(), b=d();
  if(a<b) [a,b]=[b,a];
  return { text:`${a} − ${b}`, answer:a-b };
}

// Two-step but the gentler half of the complex pool: a single multiply or
// exact divide combined with one add/sub, or a plain three-term add/sub
// chain — varied forms, still just one "harder" operation at most.
const COMPLEX_EASY = [
  // (a × b) ± c
  function(){
    const a=d(), b=d(), c=d();
    const op=Math.random()<0.5?'+':'−';
    const product=a*b;
    if(op==='−' && product<c) return COMPLEX_EASY[0]();
    const answer = op==='+' ? product+c : product-c;
    return { text:`(${a} × ${b}) ${op} ${c}`, answer };
  },
  // (a ÷ b) ± c — exact division
  function(){
    const {a,b,q}=divisiblePair();
    const c=d();
    const op=Math.random()<0.5?'+':'−';
    if(op==='−' && q<c) return COMPLEX_EASY[1]();
    const answer = op==='+' ? q+c : q-c;
    return { text:`(${a} ÷ ${b}) ${op} ${c}`, answer };
  },
  // a × b ± c — same math as #1 but unparenthesized (× still binds first)
  function(){
    const a=d(), b=d(), c=d();
    const op=Math.random()<0.5?'+':'−';
    const product=a*b;
    if(op==='−' && product<c) return COMPLEX_EASY[2]();
    const answer = op==='+' ? product+c : product-c;
    return { text:`${a} × ${b} ${op} ${c}`, answer };
  },
  // a + b − c — three-term add/sub chain, no multiplication at all
  function(){
    const a=d(), b=d(), c=d();
    const mid=a+b;
    if(mid<c) return COMPLEX_EASY[3]();
    return { text:`${a} + ${b} − ${c}`, answer:mid-c };
  },
  // a − b + c — three-term add/sub chain, other order
  function(){
    let a=d(), b=d(); const c=d();
    if(a<b) [a,b]=[b,a];
    return { text:`${a} − ${b} + ${c}`, answer:(a-b)+c };
  },
];

// The harder half: distribution / order-of-operations forms, triple
// products, and order-of-operations division — same single digits, but
// you have to apply the right operator precedence.
const COMPLEX_HARD = [
  // (a + b) × c — grouped, sum first
  function(){
    const a=d(), b=d(), c=d();
    return { text:`(${a} + ${b}) × ${c}`, answer:(a+b)*c };
  },
  // (a − b) × c — grouped, difference first
  function(){
    let a=d(), b=d(); const c=d();
    if(a<b) [a,b]=[b,a];
    return { text:`(${a} − ${b}) × ${c}`, answer:(a-b)*c };
  },
  // a + b × c — no parentheses, standard order of operations (× before +)
  function(){
    const a=d(), b=d(), c=d();
    return { text:`${a} + ${b} × ${c}`, answer:a+b*c };
  },
  // a − b × c — no parentheses, standard order of operations (× before −)
  function(){
    const a=d(), b=d(), c=d();
    return { text:`${a} − ${b} × ${c}`, answer:a-b*c };
  },
  // c + a ÷ b — order of operations, division before addition, exact
  function(){
    const {a,b,q}=divisiblePair();
    const c=d();
    return { text:`${c} + ${a} ÷ ${b}`, answer:c+q };
  },
  // c − a ÷ b — order of operations, division before subtraction, exact
  function(){
    const {a,b,q}=divisiblePair();
    const c=d();
    return { text:`${c} − ${a} ÷ ${b}`, answer:c-q };
  },
];

// Probability of drawing from the HARD half climbs as the match progresses,
// so the complex rounds themselves ramp up in difficulty over time.
// Three-operation forms: a few in Complex, all of Hard's arithmetic.
const THREE_STEP = [
  function(){ const a=d(), b=d(), c=d(), e=d(); return { text:`${a} × ${b} + ${c} × ${e}`, answer:a*b+c*e }; },
  function(){ const a=d(), b=d(), c=d(), e=d(); return { text:`${a} × ${b} − ${c} × ${e}`, answer:a*b-c*e }; },
  function(){ const a=d(), b=d(); let c=d(), e=d(); if(c<e) [c,e]=[e,c]; return { text:`(${a} + ${b}) × (${c} − ${e})`, answer:(a+b)*(c-e) }; },
  function(){ const {a,b,q}=divisiblePair(); const c=d(), e=d(); return { text:`${c} × ${e} − ${a} ÷ ${b}`, answer:c*e-q }; },
];
// Hard only: a two-digit operand.
const TWO_DIGIT = [
  function(){ const a=randInt(12,29), b=randInt(3,9), c=randInt(11,49); return { text:`${a} × ${b} − ${c}`, answer:a*b-c }; },
  function(){ const a=randInt(12,29), b=randInt(3,9), c=d(), e=d(); return { text:`${a} × ${b} + ${c} × ${e}`, answer:a*b+c*e }; },
  function(){ const b=randInt(3,9), q=randInt(11,25), c=d(), e=d(); return { text:`${b*q} ÷ ${b} + ${c} × ${e}`, answer:q+c*e }; },
];

function genEquationComplex(progress,mode){
  if(mode==='hard') return pick(Math.random()<0.5 ? THREE_STEP : TWO_DIGIT)();
  if(mode==='complex' && Math.random() < 0.2+progress*0.2) return pick(THREE_STEP)();
  const hardChance = (mode==='complex'?0.35:0.25) + progress*0.6;
  const pool = Math.random() < hardChance ? COMPLEX_HARD : COMPLEX_EASY;
  const gen = pool[randInt(0,pool.length-1)];
  return gen();
}

function genClassicQuestion(kind,progress,mode){
  const eq = genEquationComplex(progress,mode);
  // Same close-choice builder as the other types, so the answer's rank is random.
  const answer = eq.answer;
  const W = clamp(Math.round(Math.abs(answer)*0.1),3,8);
  const choices = buildCloseChoices(answer,
    [answer+1,answer-1,answer+2,answer-2,answer+10,answer-10], W, answer>2 ? 0 : null);

  return {
    symbol: eq.text,
    question: 'Solve',
    hint: '',
    answer: fmtN(answer),
    choices,
    resultText: eq.text+' = '+fmtN(answer)
  };
}
