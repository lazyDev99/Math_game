// ═══════════════════════════════════════════════════════
// FRACTIONS (addition + multiplication) — answers are fractions in LOWEST TERMS
// ═══════════════════════════════════════════════════════
// Text uses {n/d} tokens; setMath() draws them as real stacked fractions.
// Operands are always in lowest terms, and so are all four choices. The three
// wrong choices are fractions numerically close to the answer, with a strong
// preference for ones that LOOK like it (same denominator, numerator off by
// one or two) and for classic slips: adding tops and bottoms, forgetting to
// convert numerators, being one step off, etc. The answer's rank by value is
// random, and at least one wrong choice shares its denominator while at least
// one doesn't, so neither "the odd denominator" nor "the extreme value" tells.
function fReduce(n,d){ const g=gcd(n,d); return [n/g,d/g]; }
function fTok(f){ return `{${f[0]}/${f[1]}}`; }
function fAdd(a,b){ return fReduce(a[0]*b[1]+b[0]*a[1], a[1]*b[1]); }
function fMul(a,b){ return fReduce(a[0]*b[0], a[1]*b[1]); }
function fLowest(f){ return f[1]>=2 && f[0]>=1 && gcd(f[0],f[1])===1; }

// P/D is the answer over the NATURAL common denominator (the lcd for sums, the
// product of denominators for products), before reducing. Every wrong choice
// is (P±k)/D reduced, so every denominator divides D: there is no
// "that denominator is impossible" shortcut, only exact arithmetic works.
function buildFractionChoices(ans, P, D, errs){
  const need=NUM_CHOICES-1, n=ans[0], d=ans[1], av=n/d;
  const struct=new Set();
  (errs||[]).forEach(e=>{
    if(Number.isInteger(e[0])&&Number.isInteger(e[1])&&e[0]>=1&&e[1]>=2){ const f=fReduce(e[0],e[1]); struct.add(f[0]+'/'+f[1]); }
  });
  const wpick=(arr,k)=>{
    const out=[], a=arr.slice();
    while(out.length<k && a.length){
      let tot=a.reduce((s,x)=>s+x.w,0), r=Math.random()*tot, i=0;
      for(;i<a.length-1;i++){ r-=a[i].w; if(r<=0) break; }
      out.push(a.splice(i,1)[0]);
    }
    return out;
  };
  let best=null;
  for(const widen of [1,1.5,2.2,3.5]){
    const Wv=clamp(0.14*av, 3.5/D, 0.3)*widen;
    const K=Math.max(2,Math.floor(Wv*D));
    const low=[], up=[];
    for(let k=-K;k<=K;k++){
      if(k===0 || P+k<1) continue;
      const f=fReduce(P+k,D);
      if(f[1]<2) continue;
      const w=(1/Math.abs(k))*(struct.has(f[0]+'/'+f[1])?5:1)*(f[1]===d?2:1);
      (k<0?low:up).push({f,w});
    }
    if(low.length+up.length<need) continue;
    for(let t=0;t<80;t++){
      const r=randInt(0,need);                         // how many wrong choices sit below the answer
      let nl=Math.min(r,low.length), nu=Math.min(need-r,up.length);
      while(nl+nu<need){ if(low.length>nl) nl++; else if(up.length>nu) nu++; else break; }
      const ds=[...wpick(low,nl),...wpick(up,nu)].map(x=>x.f);
      if(ds.length<need) continue;
      const dens=ds.map(f=>f[1]);
      // the answer's denominator must be neither uniquely the biggest nor uniquely the smallest
      const ok2 = !dens.every(x=>x<d) && !dens.every(x=>x>d);
      if(!best) best=ds;
      if(ok2){ best=ds; break; }
    }
    if(best) break;
  }
  if(best) return shuffle([ans,...best].map(fTok));
  const set=new Set([fTok(ans)]);   // fallback when too few near values exist
  for(let k=1;set.size<NUM_CHOICES;k++) for(const m of [n+k,n-k]) if(m>0 && set.size<NUM_CHOICES) set.add(fTok(fReduce(m,d)));
  return shuffle([...set]);
}

function fracCpu(tier,kind){
  const T={add:[3000,5200,8000,11500], mul:[3200,4800,7000,10000]}[kind==='add'?'add':'mul'][tier];
  const A=[0.93,0.86,0.76,0.64][tier];
  return { timeMs:T+(kind==='combo'?2500:0), accuracy:A-(kind==='combo'?0.06:0) };
}

function genFractionQuestion(mode,progress){
  const tier=pickTier(mode,progress);
  const kinds = tier===0 ? ['add','mul']
              : tier===1 ? ['add','mul','add3']
              : tier===2 ? ['add','mul','add3','mul3']
              : ['add','mul','add3','mul3','combo'];
  const kind=pick(mode==='hard' ? ['add','add3','mul3','combo','combo'] : kinds);
  const D1=[2,3,4,5,6,8,10,12], D2=[3,4,5,6,7,8,9], D3=[5,6,7,8,9,11,12];
  const prop=(d)=>[randInt(1,d-1),d];
  const okAns=f=>f[1]>=2 && f[0]<=60 && f[1]<=72 && f[0]/f[1]<4;
  const cancels=(a,b)=>gcd(a[0],b[1])>1 || gcd(b[0],a[1])>1;
  for(let tries=0;tries<600;tries++){
    let text,label,errs=[],ans,k=kind,P,D;
    if(kind==='add'){
      let a,b;
      if(tier===0){ const d=pick([4,5,6,7,8,9,10]); a=prop(d); b=prop(d); }
      else if(tier===1){ const d=pick(D1), m=pick([2,3]); a=prop(d); b=prop(d*m<=24?d*m:d); }
      else if(tier===2){ a=prop(pick(D2)); b=prop(pick(D2)); }
      else { a=prop(pick(D3)); b=prop(pick(D3)); }
      if(!fLowest(a)||!fLowest(b)) continue;
      if(tier>=2 && a[1]===b[1]) continue;
      ans=fAdd(a,b); text=`${fTok(a)} + ${fTok(b)}`; label='Add the fractions';
      const l=lcm(a[1],b[1]), s=a[0]*(l/a[1])+b[0]*(l/b[1]);
      P=s; D=l;
      errs=[[a[0]+b[0],l],[s+1,l],[s-1,l],[s+2,l],[s-2,l]];
    } else if(kind==='add3'){
      const ds=tier===1?[2,3,4,6]:tier===2?[2,3,4,5,6,8]:[3,4,5,6,8,9,12];
      const a=prop(pick(ds)), b=prop(pick(ds)), c=prop(pick(ds));
      if(![a,b,c].every(fLowest)) continue;
      ans=fAdd(fAdd(a,b),c); text=`${fTok(a)} + ${fTok(b)} + ${fTok(c)}`; label='Add the fractions'; k='add';
      const l=lcm(lcm(a[1],b[1]),c[1]), s=a[0]*(l/a[1])+b[0]*(l/b[1])+c[0]*(l/c[1]);
      P=s; D=l;
      errs=[[a[0]+b[0]+c[0],l],[s+1,l],[s-1,l],[s+2,l],[s-2,l]];
    } else if(kind==='mul'){
      let a,b;
      if(tier===0){ a=prop(pick([2,3,4,5])); b=prop(pick([2,3,4,5])); }
      else if(tier===1){ a=prop(pick([2,3,4,6,8,9,10])); b=prop(pick([2,3,4,6,8,9,10])); }
      else { const x=pick([4,5,6,7,8,9,10,12]), y=pick([4,5,6,7,8,9,10,12,14,15]); a=[randInt(1,x+3),x]; b=[randInt(1,y+3),y]; }
      if(!fLowest(a)||!fLowest(b)) continue;
      if((tier===1||tier===2) && !cancels(a,b)) continue;    // there is something to cross-cancel
      if(a[0]>a[1] && b[0]>b[1]) continue;
      ans=fMul(a,b); text=`${fTok(a)} × ${fTok(b)}`; label='Multiply the fractions';
      const n=a[0]*b[0], d=a[1]*b[1];
      P=n; D=d;
      errs=[[n+1,d],[n-1,d],[n+2,d],[n-2,d]];
    } else if(kind==='mul3'){
      const ds=tier===2?[2,3,4,5,6]:[3,4,5,6,8,9];
      const a=[randInt(1,pick(ds)+1),pick(ds)], b=[randInt(1,pick(ds)+1),pick(ds)], c=[randInt(1,pick(ds)+1),pick(ds)];
      if(![a,b,c].every(fLowest)) continue;
      if([a,b,c].some(f=>f[0]>f[1])) continue;
      ans=fMul(fMul(a,b),c); text=`${fTok(a)} × ${fTok(b)} × ${fTok(c)}`; label='Multiply the fractions'; k='mul';
      const n=a[0]*b[0]*c[0], d=a[1]*b[1]*c[1];
      P=n; D=d;
      errs=[[n+1,d],[n-1,d],[n+2,d],[n-2,d]];
    } else { // combo: (a + b) × c
      const a=prop(pick(D2)), b=prop(pick(D2)), c=[randInt(1,9),pick([2,3,4,5,6,8,9,10])];
      if(![a,b,c].every(fLowest) || a[1]===b[1]) continue;
      const sum=fAdd(a,b); ans=fMul(sum,c);
      text=`(${fTok(a)} + ${fTok(b)}) × ${fTok(c)}`; label='Brackets first'; k='combo';
      const l=lcm(a[1],b[1]), s=a[0]*(l/a[1])+b[0]*(l/b[1]);
      P=s*c[0]; D=l*c[1];
      errs=[[P+1,D],[P-1,D],[P+2,D],[P-2,D]];
    }
    if(!okAns(ans) || ans[1]<2) continue;
    if(tier>=2 && ans[0]/ans[1]>2.5) continue;
    const choices=buildFractionChoices(ans,P,D,errs);
    if(choices.length!==NUM_CHOICES) continue;
    return { symbol:text, question:label, hint:'lowest terms', answer:fTok(ans), choices,
             resultText:`${text} = ${fTok(ans)}`, kind:'fraction-'+k, tier, cpu:fracCpu(tier,k) };
  }
  return genClassicQuestion('arith',progress,mode);   // safety net, should never trigger
}
