// ── MATH EQUATION ENGINE ─────────────────────────────
// All operands are single digits (1-9) — the RESULT is free to be larger.
// Exactly two rounds in the whole match are "simple" (one plain addition,
// one plain subtraction) — WHICH round gets which is randomized per match
// via G.simpleMap so it's never predictable. Every other round draws from
// a complex two-step pool that itself gets harder as the match goes on.
// A factorial question shows up in roughly 3 of every 10 classic rounds, with varied
// templates so it doesn't always land on the same couple of numbers.
function d(){ return randInt(1,9); } // a single digit, 1-9

function fact(n){ let r=1; for(let i=2;i<=n;i++) r*=i; return r; }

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
function genEquationComplex(progress){
  const hardChance = 0.25 + progress*0.6; // ~25% early → ~85% late
  const pool = Math.random() < hardChance ? COMPLEX_HARD : COMPLEX_EASY;
  const gen = pool[randInt(0,pool.length-1)];
  return gen();
}

// Find single-digit (2-9) divisors of a factorial result, for the exact
// "a! ÷ b" template below.
function factorialDivisors(fa){
  const out=[];
  for(let n=2;n<=9;n++){ if(fa%n===0) out.push(n); }
  return out;
}

// Varied factorial templates — argument ranges 2-6 (max 720), combined with
// add/sub, multiply-first order-of-operations, exact division, or a second
// smaller factorial — so it isn't always "3! ± b" or "5! ± b".
const FACTORIAL_TEMPLATES = [
  // a!  (bare)
  function(a,fa){ return { text:`${a}!`, answer:fa }; },
  // a! ± b
  function(a,fa){
    const b=d(); const op=Math.random()<0.5?'+':'−';
    if(op==='−' && fa<b) return FACTORIAL_TEMPLATES[1](a,fa);
    return { text:`${a}! ${op} ${b}`, answer: op==='+'?fa+b:fa-b };
  },
  // a! + b × c — order of operations, multiply first
  function(a,fa){
    const b=d(), c=d();
    return { text:`${a}! + ${b} × ${c}`, answer:fa+b*c };
  },
  // a! − b × c — order of operations, multiply first
  function(a,fa){
    const b=d(), c=d();
    return { text:`${a}! − ${b} × ${c}`, answer:fa-b*c };
  },
  // b × a!  (multiply the factorial itself by a small digit)
  function(a,fa){
    const b=randInt(2,4);
    return { text:`${b} × ${a}!`, answer:b*fa };
  },
  // a! ÷ b — exact division of the factorial by one of its single-digit divisors
  function(a,fa){
    const divs=factorialDivisors(fa);
    if(divs.length===0) return FACTORIAL_TEMPLATES[1](a,fa); // fallback, shouldn't happen for a>=2
    const b=divs[randInt(0,divs.length-1)];
    return { text:`${a}! ÷ ${b}`, answer:fa/b };
  },
  // a! − b!  (difference of two factorials, smaller argument second)
  function(a,fa){
    const b=randInt(2,Math.max(2,a-1));
    if(b>=a) return FACTORIAL_TEMPLATES[1](a,fa); // a was already 2, can't go lower — fallback
    return { text:`${a}! − ${b}!`, answer:fa-fact(b) };
  },
];

function genEquationFactorial(){
  const a=randInt(2,5); // 2..5 → up to 5!=120, still computable by hand rather than memorized
  const fa=fact(a);
  const template = FACTORIAL_TEMPLATES[randInt(0,FACTORIAL_TEMPLATES.length-1)];
  return template(a,fa);
}

function genClassicQuestion(kind,progress){
  const eq = kind==='factorial' ? genEquationFactorial() : genEquationComplex(progress);
  // Same close-choice builder as the other types, so the answer's rank is random.
  const answer = eq.answer;
  const W = clamp(Math.round(Math.abs(answer)*0.1),3,8);
  const choices = buildCloseChoices(answer,
    [answer+1,answer-1,answer+2,answer-2,answer+10,answer-10], W, answer>2 ? 0 : null);

  return {
    symbol: eq.text,
    question: 'SOLVE',
    hint: '',
    answer: fmtN(answer),
    choices,
    resultText: eq.text+' = '+fmtN(answer)
  };
}
