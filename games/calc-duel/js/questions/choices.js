// ═══════════════════════════════════════════════════════
// PERCENTAGES + ALGEBRA  (~70% of every match; the rest is the classic pool above)
// ═══════════════════════════════════════════════════════
// Every question here has an INTEGER answer, and its four choices are built
// to be "close together" so that only actually solving it gives confidence:
//   - all choices sit inside a narrow window around the true answer
//   - wrong choices are seeded from REAL slips (sign errors, forgetting a
//     step, 1%/5%/10% off, "+20% then −20% = back to start", etc.) whenever
//     those slips land inside the window
//   - the true answer's rank among the four is random, so "pick the middle
//     one" doesn't work
//   - parity, "ends in 0/5", sign and digit-count are never a giveaway: at
//     least one wrong choice always shares each of those with the answer
function fmtN(n){ return n<0 ? '−'+(-n) : String(n); }       // proper minus sign, matches the equations
// Difficulty tier 0-3. Normal lives in tiers 0-2 and ramps with the match;
// Complex lives in tiers 2-3, Hard stays at tier 3 (awkward percentages, tougher algebra).
function pickTier(mode,progress){
  if(mode==='normal') return clamp(Math.round(progress*2 + (Math.random()-0.5)), 0, 2);
  if(mode==='hard') return 3;
  return clamp(Math.round(2.25 + progress + (Math.random()-0.5)*0.8), 2, 3);
}

// Build 4 integer choices (1 answer + 3 wrong) packed tightly around `answer`.
// errs = candidate "typical mistake" values; W = half-width of the window.
function buildCloseChoices(answer, errs, W, minVal){
  const need = NUM_CHOICES-1;
  const lo = (minVal==null) ? -Infinity : minVal;
  const feat = v => [v%2===0, v%5===0, v<0, String(Math.abs(v)).length];
  const fa = feat(answer);
  const noGiveaway = ds => fa.every((f,i)=>ds.some(v=>feat(v)[i]===f));
  const take = (S,All,n)=>{
    const out=S.slice(0,n);
    for(const v of shuffle(All.filter(v=>!out.includes(v)))){ if(out.length>=n) break; out.push(v); }
    return out;
  };
  let best=null;
  for(let widen=0; widen<=6 && !(best&&best.good); widen+=2){
    const w=W+widen;
    const near = v => Number.isInteger(v) && v!==answer && v>=lo && Math.abs(v-answer)<=Math.ceil(w*1.5);
    const S=[...new Set((errs||[]).filter(near))];
    const lowAll=[], upAll=[];
    for(let k=1;k<=w;k++){ if(near(answer-k)) lowAll.push(answer-k); if(near(answer+k)) upAll.push(answer+k); }
    for(let attempt=0; attempt<40; attempt++){
      const r=randInt(0,need);                 // how many wrong choices sit BELOW the answer
      let nLow=Math.min(r,lowAll.length), nUp=Math.min(need-r,upAll.length);
      while(nLow+nUp<need){ if(lowAll.length>nLow) nLow++; else if(upAll.length>nUp) nUp++; else break; }
      const ds=[
        ...take(shuffle(S.filter(v=>v<answer)),lowAll,nLow),
        ...take(shuffle(S.filter(v=>v>answer)),upAll,nUp)
      ];
      if(ds.length<need) continue;
      const good=noGiveaway(ds);
      if(!best || (good && !best.good)) best={ds,good};
      if(good) break;
    }
  }
  const ds = best ? best.ds.slice() : [];
  for(let k=1; ds.length<need; k++){
    for(const v of [answer-k,answer+k]){
      if(ds.length<need && v!==answer && v>=lo && !ds.includes(v)) ds.push(v);
    }
  }
  return shuffle([answer,...ds].map(fmtN));
}

function finishQuestion(q, W, minVal){
  return {
    symbol: q.text,
    question: q.label,
    hint: q.hint || '',
    answer: fmtN(q.ans),
    choices: buildCloseChoices(q.ans, q.errs, W, minVal),
    resultText: q.resultText || (q.text+' = '+fmtN(q.ans)),
    kind: q.kind, tier: q.tier,
    cpu: q.cpu
  };
}
