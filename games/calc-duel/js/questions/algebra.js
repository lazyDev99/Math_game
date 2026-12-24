// ── ALGEBRA ──────────────────────────────────────────
function xTerm(a){ return a===1 ? 'x' : a===-1 ? '−x' : fmtN(a)+'x'; }
function lin(a,b){ let s=xTerm(a); if(b>0) s+=' + '+b; else if(b<0) s+=' − '+(-b); return s; }
function pickX(tier,allowNeg){
  if(!allowNeg || tier<2) return tier===0 ? randInt(2,9) : randInt(2,12);
  return tier===2 ? randNZ(-8,12) : randNZ(-10,15);
}
function algCpu(tier,kind){
  const T=[3600,5200,7800,11000][tier], A=[0.92,0.88,0.78,0.66][tier];
  if(['sys','sys2','dist','cubic','frac','twovar'].includes(kind)) return { timeMs:T+1500, accuracy:A-0.04 };
  if(['plug','plug2'].includes(kind)) return { timeMs:T-800, accuracy:A+0.02 };
  return { timeMs:T, accuracy:A };
}

function genAlgebraQuestion(mode,progress){
  const tier=pickTier(mode,progress);
  const allowNeg = mode!=='normal' && tier>=2;
  const KINDS=[
    ['lin+','plug'],
    ['lin+','lin-','div','paren','plug2'],
    ['both','paren','quad','prod','sys','twovar','div'],
    ['both','dist','cubic','frac','sys2','quad','prod','twovar']
  ];
  const HARD_KINDS=['both','dist','dist','cubic','frac','sys2','sys2','quad','twovar'];
  const kind=pick(mode==='hard' ? HARD_KINDS : KINDS[tier]);
  let x=pickX(tier,allowNeg);
  let text,label='Find x',hint='',ans=x,errs=[],resultText,solve=true;
  const near=[x+1,x-1,x+2,x-2];

  switch(kind){
    case 'lin+': { // ax + b = c
      const a=randInt(2,6), b=randInt(1,15), c=a*x+b;
      text=`${a}x + ${b} = ${c}`;
      errs=[...near, Math.round((c+b)/a), c-b, Math.round(c/a)];
      break; }
    case 'lin-': { // ax − b = c
      const a=randInt(2,6), b=randInt(1,Math.min(15,a*x-1)), c=a*x-b;
      text=`${a}x − ${b} = ${c}`;
      errs=[...near, Math.round((c-b)/a), c+b, Math.round(c/a)];
      break; }
    case 'div': { // x ÷ a + b = c
      const a=randInt(2,5), k=randInt(2,9)*(allowNeg&&Math.random()<0.4?-1:1), b=randInt(1,12), c=k+b;
      x=a*k; ans=x;
      text=`x ÷ ${a} + ${b} = ${fmtN(c)}`;
      errs=[x+a,x-a,(c+b)*a,c*a-b,c*a+b,x+1,x-1];
      break; }
    case 'paren': { // a(x ± b) = c
      const a=randInt(2,6);
      const bb = allowNeg ? randNZ(-9,9) : randNZ(-Math.min(8,x-1),9);
      const c=a*(x+bb);
      text=`${a}(${lin(1,bb)}) = ${fmtN(c)}`;
      errs=[c/a+bb, Math.round((c-bb)/a), c/a, ...near];
      break; }
    case 'plug': { // x = 4: 3x + 2
      const a=randInt(2,6), b=randInt(1,9); let s=Math.random()<0.5?1:-1;
      if(a*x+s*b<1) s=1;
      ans=a*x+s*b; solve=false; label='Work it out';
      text=`x = ${x}: ${a}x ${s>0?'+':'−'} ${b}`;
      errs=[a+x+s*b, a*x-s*b, Number(`${a}${x}`)+s*b, a*(x+s*b), ans+1, ans-1];
      break; }
    case 'plug2': { // x = 6: x² − 5
      let s=Math.random()<0.5?1:-1; const b=randInt(1,Math.min(15,x*x-1));
      if(x*x+s*b<1) s=1;
      ans=x*x+s*b; solve=false; label='Work it out';
      text=`x = ${x}: x² ${s>0?'+':'−'} ${b}`;
      errs=[2*x+s*b, x*x-s*b, ans+x, ans-x, ans+1, ans-1];
      break; }
    case 'both': { // ax + b = cx + d
      const a=randInt(3,9), c=randInt(1,a-1);
      const b = allowNeg ? randNZ(-9,12) : randInt(1,12);
      const d=(a-c)*x+b;
      text=`${lin(a,b)} = ${lin(c,d)}`;
      errs=[...near, Math.round((d+b)/(a-c)), Math.round((d-b)/(a+c)), -x, Math.round((d-b)/a)];
      break; }
    case 'quad': { // x = −4: 2x² + 3x − 5
      const a=pick([1,2,3]), b=randNZ(-6,6), c=randNZ(-9,9);
      x = allowNeg ? randNZ(-6,7) : randInt(2,7);
      ans=a*x*x+b*x+c; solve=false; label='Work it out';
      const poly=`${a===1?'':a}x²${b>0?' + ':' − '}${Math.abs(b)===1?'':Math.abs(b)}x${c>0?' + '+c:' − '+(-c)}`;
      text=`x = ${fmtN(x)}: ${poly}`;
      errs=[a*x*x-b*x+c, -a*x*x+b*x+c, a*x*x+b*x-c, ans+a, ans-a, ans+Math.abs(b), ans-Math.abs(b)];
      break; }
    case 'prod': { // x = 8: (x+3)(x−3)
      const a=randInt(2,7), b=randInt(2,7);
      x = allowNeg ? randNZ(-8,10) : randInt(3,10);
      ans=(x+a)*(x-b); solve=false; label='Work it out';
      text=`x = ${fmtN(x)}: (x+${a})(x−${b})`;
      errs=[x*x-a*b, x*x+(a+b)*x-a*b, (x+a)*(x+b), x*x+(a-b)*x+a*b, ans+a, ans-b];
      break; }
    case 'sys': { // x+y=s | x−y=d
      const y=randInt(1,9), s=x+y, dd=x-y;
      label='Two clues, find x';
      text=`x+y=${fmtN(s)} | x−y=${fmtN(dd)}`;
      errs=[y, Math.round(s/2), Math.round(dd/2), ...near];
      break; }
    case 'twovar': { // ax + by = c, y = k
      const a=randInt(2,5), b=randInt(2,6), k=randInt(2,7), c=a*x+b*k;
      text=`${a}x + ${b}y = ${fmtN(c)}, y = ${k}`;
      errs=[Math.round((c+b*k)/a), Math.round(c/a), Math.round((c-b)/a), ...near];
      break; }
    case 'dist': { // a(bx + c) = dx + e
      const a=randInt(2,4), b=randInt(2,3), c=randNZ(-9,9);
      let d=randInt(1,9); if(d===a*b) d=a*b+1;
      const m=a*b-d, e=m*x+a*c;
      text=`${a}(${lin(b,c)}) = ${lin(d,e)}`;
      errs=[Math.round(e/m), Math.round((e+a*c)/m), Math.round((e-a*c)/(a*b+d)), Math.round((e-c)/m), -x, ...near];
      break; }
    case 'cubic': { // x = −3: x³ + 2x²
      x=randNZ(-4,4); solve=false; label='Work it out';
      if(Math.random()<0.5){
        const a=randInt(1,4);
        ans=x**3+a*x*x;
        text=`x = ${fmtN(x)}: x³ + ${a===1?'':a}x²`;
        errs=[Math.abs(x)**3+a*x*x, x**3-a*x*x, ans+a, ans-a, ans+x, ans-x];
      } else {
        const b=randInt(2,6);
        ans=x**3-b*x;
        text=`x = ${fmtN(x)}: x³ − ${b}x`;
        errs=[x**3+b*x, Math.abs(x)**3-b*x, ans+b, ans-b, ans+x, ans-x];
      }
      break; }
    case 'frac': { // (x ± a) ÷ b = c
      const a=randNZ(-9,9), b=randInt(2,6), c=randNZ(-6,8);
      x=b*c-a; ans=x;
      text=`(x ${a>=0?'+':'−'} ${Math.abs(a)}) ÷ ${b} = ${fmtN(c)}`;
      errs=[b*c+a, c-a, b*c, (c-a)*b, x+b, x-b, -x];
      break; }
    default: { // 'sys2': ax+y=s | x−y=d
      const a=randInt(2,4), y=randInt(1,9), s=a*x+y, dd=x-y;
      label='Two clues, find x';
      text=`${a}x+y=${fmtN(s)} | x−y=${fmtN(dd)}`;
      errs=[y, Math.round(s/(a+1)), Math.round(dd/2), ...near];
    }
  }
  if(solve) resultText=`x = ${fmtN(ans)}`;
  else resultText=`${text} = ${fmtN(ans)}`;
  const W = solve ? clamp(Math.round(Math.abs(ans)*0.1),3,8)
                  : clamp(Math.round(Math.abs(ans)*(tier>=2?0.12:0.18)),3,12);
  const minVal = (allowNeg || ans<=0) ? null : 1;
  return finishQuestion({text,label,hint,ans,errs,kind,tier,resultText,cpu:algCpu(tier,kind)}, W, minVal);
}
