// ── KILLER SUDOKU GENERATOR ──────────────────────────
// 1. random solved grid  2. random cages  3. a LOGIC solver (no guessing) must
// finish it. Every deduction is sound, so a finished solve also proves the
// solution is unique. The same solve grades the difficulty.
const KILLER_SHAPES={4:{bh:2,bw:2},6:{bh:2,bw:3}};
const range=n=>Array.from({length:n},(_,i)=>i);
const bitsOf=m=>{ const a=[]; for(let v=1;m>>v;v++) if(m>>v&1) a.push(v); return a; };
const single=m=>(m&(m-1))===0;

const geoCache={};
function geometry(n){
  if(geoCache[n]) return geoCache[n];
  const {bh,bw}=KILLER_SHAPES[n];
  const rows=range(n).map(r=>range(n).map(c=>r*n+c));
  const cols=range(n).map(c=>range(n).map(r=>r*n+c));
  const boxes=range(n).map(b=>range(n).map(i=>(Math.floor(b/(n/bw))*bh+Math.floor(i/bw))*n+(b%(n/bw))*bw+i%bw));
  const units=[...rows,...cols,...boxes];
  const peers=range(n*n).map(i=>new Set(units.filter(u=>u.includes(i)).flat().filter(j=>j!==i)));
  // regions whose total is known: runs of whole rows / columns, and each box
  const regions=[];
  [rows,cols].forEach(lines=>{ for(let k=1;k<=n/2;k++) for(let s=0;s+k<=n;s++) regions.push({k,cells:lines.slice(s,s+k).flat()}); });
  boxes.forEach(b=>regions.push({k:1,cells:b}));
  return geoCache[n]={n,bh,bw,units,peers,regions};
}

function randomSolution(n){
  const g=geometry(n), grid=Array(n*n).fill(0);
  (function fill(i){
    if(i===n*n) return true;
    for(const v of shuffle(range(n).map(x=>x+1))){
      if([...g.peers[i]].some(j=>grid[j]===v)) continue;
      grid[i]=v; if(fill(i+1)) return true; grid[i]=0;
    }
    return false;
  })(0);
  return grid;
}

// Grows connected cages with no repeated digit. sizes = list to draw from.
function randomCages(n,sol,sizes,maxSingles){
  const owner=Array(n*n).fill(-1), cages=[];
  const near=i=>{ const r=Math.floor(i/n), c=i%n;
    return [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([a,b])=>a>=0&&b>=0&&a<n&&b<n).map(([a,b])=>a*n+b); };
  for(const start of shuffle(range(n*n))){
    if(owner[start]>=0) continue;
    const cells=[start], want=pick(sizes); owner[start]=cages.length;
    while(cells.length<want){
      const opts=cells.flatMap(near).filter(j=>owner[j]<0 && !cells.some(k=>sol[k]===sol[j]));
      if(!opts.length) break;
      const j=pick(opts); owner[j]=cages.length; cells.push(j);
    }
    cages.push({cells:cells.sort((a,b)=>a-b), sum:cells.reduce((s,i)=>s+sol[i],0)});
  }
  return cages.filter(c=>c.cells.length===1).length>maxSingles ? null : cages;
}

// Keeps only digits that take part in some way of reaching `sum` over `cells`.
function fitSum(g,cand,cells,sum,allDiff){
  const keep=cells.map(()=>0), chosen=[];
  let must=-1;
  const lo=cells.map(i=>bitsOf(cand[i])[0]), hi=cells.map(i=>bitsOf(cand[i]).pop());
  if(cells.some(i=>!cand[i])) return null;
  (function walk(k,left){
    if(k===cells.length){
      if(left===0){ let m=0; chosen.forEach((v,j)=>{ keep[j]|=1<<v; m|=1<<v; }); must&=m; }
      return;
    }
    let min=0,max=0; for(let j=k+1;j<cells.length;j++){ min+=lo[j]; max+=hi[j]; }
    for(const v of bitsOf(cand[cells[k]])){
      if(left-v<min || left-v>max) continue;
      if(chosen.some((w,j)=>w===v && (allDiff || g.peers[cells[k]].has(cells[j])))) continue;
      chosen.push(v); walk(k+1,left-v); chosen.pop();
    }
  })(0,sum);
  return {keep, must:must===-1?0:must};
}

// Returns null if stuck, else {steps, tier, order: cells in the order solved, at: step each cell fell}.
function logicSolve(n,cages,maxTier,given=[],sol=[]){
  const g=geometry(n), total=n*(n+1)/2;
  const cand=Array(n*n).fill((1<<(n+1))-2);
  const at=Array(n*n).fill(null), order=[];
  let steps=0, tier=1;
  given.forEach(i=>cand[i]=1<<sol[i]);

  const narrow=(i,mask)=>{ const m=cand[i]&mask; if(m===cand[i]) return false; cand[i]=m; return true; };
  const apply=(cells,res)=>{ let ch=false; if(res) cells.forEach((i,k)=>{ if(narrow(i,res.keep[k])) ch=true; }); return ch; };
  const settle=()=>{       // remove solved digits from their peers
    let again=true;
    while(again){
      again=false;
      for(let i=0;i<n*n;i++) if(cand[i] && single(cand[i]) && at[i]===null){
        at[i]=steps; order.push(i); again=true;
        g.peers[i].forEach(j=>narrow(j,~cand[i]));
      }
    }
  };

  const techniques=[
    // 1: what can this cage be?
    ()=>cages.some(c=>apply(c.cells,fitSum(g,cand,c.cells,c.sum,true))),
    // 1: only one place left for a digit in a row, column or box
    ()=>g.units.some(u=>range(n).some(d=>{
      const b=1<<(d+1), spots=u.filter(i=>cand[i]&b);
      return spots.length===1 && narrow(spots[0],b);
    })),
    // 2: a digit every version of a cage needs can't appear elsewhere in its line/box
    ()=>cages.some(c=>{
      const res=fitSum(g,cand,c.cells,c.sum,true); if(!res) return false;
      return bitsOf(res.must).some(d=>{
        const spots=c.cells.filter(i=>cand[i]>>d&1);
        let ch=false;
        g.units.forEach(u=>{ if(spots.every(i=>u.includes(i))) u.forEach(i=>{ if(!c.cells.includes(i) && narrow(i,~(1<<d))) ch=true; }); });
        return ch;
      });
    }),
    // 2: rows/columns/boxes always total the same, so the cells left over are known
    ()=>g.regions.some(({k,cells})=>{
      const inside=new Set(cells);
      const whole=cages.filter(c=>c.cells.every(i=>inside.has(i)));
      const touch=cages.filter(c=>c.cells.some(i=>inside.has(i)));
      const covered=new Set(whole.flatMap(c=>c.cells));
      const innies=cells.filter(i=>!covered.has(i));
      const outies=touch.flatMap(c=>c.cells).filter(i=>!inside.has(i));
      const sumOf=list=>list.reduce((s,c)=>s+c.sum,0);
      if(innies.length && innies.length<=3 && apply(innies,fitSum(g,cand,innies,k*total-sumOf(whole),false))) return true;
      return outies.length>0 && outies.length<=3 && apply(outies,fitSum(g,cand,outies,sumOf(touch)-k*total,false));
    }),
    // 3: two cells sharing the same two digits, or a digit boxed into one line
    ()=>g.units.some(u=>{
      for(const i of u) for(const j of u){
        if(i<j && cand[i]===cand[j] && bitsOf(cand[i]).length===2){
          let ch=false; u.forEach(x=>{ if(x!==i && x!==j && narrow(x,~cand[i])) ch=true; }); if(ch) return true;
        }
      }
      return range(n).some(d=>{
        const b=1<<(d+1), spots=u.filter(i=>cand[i]&b); if(spots.length<2) return false;
        let ch=false;
        g.units.forEach(o=>{ if(o!==u && spots.every(i=>o.includes(i))) o.forEach(i=>{ if(!spots.includes(i) && narrow(i,~b)) ch=true; }); });
        return ch;
      });
    }),
  ];
  const TIER=[1,1,2,2,3];

  settle();
  while(order.length<n*n){
    let moved=false;
    for(let t=0;t<techniques.length;t++){
      if(TIER[t]>maxTier) continue;
      if(techniques[t]()){ steps++; tier=Math.max(tier,TIER[t]); moved=true; break; }
    }
    if(!moved || cand.some(m=>!m)) return null;
    settle();
  }
  return {steps,tier,at,order,values:cand.map(m=>bitsOf(m)[0])};
}

// ── DIFFICULTY ───────────────────────────────────────
// givens = digits shown from the start. The logic solver must be able to fill
// the WHOLE grid from them, so no puzzle ever needs a guess.
const LEVELS={
  normal:  {n:4, sizes:[2,2,3],   givens:3, maxTier:1},
  complex: {n:6, sizes:[2,2,3],   givens:8, maxTier:2},
  hard:    {n:6, sizes:[2,3,3,4], givens:3, maxTier:3, minTier:2},
};
function genKiller(mode){
  const L=LEVELS[mode], t0=Date.now();
  let fallback=null;
  for(;;){
    const sol=randomSolution(L.n);
    const cages=randomCages(L.n,sol,L.sizes,1);
    if(!cages) continue;
    const singles=cages.filter(c=>c.cells.length===1).map(c=>c.cells[0]);
    const given=singles.concat(shuffle(range(L.n*L.n).filter(i=>!singles.includes(i))).slice(0,L.givens-singles.length));
    const res=logicSolve(L.n,cages,L.maxTier,given,sol);
    if(!res) continue;
    const puzzle={n:L.n, cages, solution:sol, given, tier:res.tier, order:res.order.filter(i=>!given.includes(i))};
    if(res.tier>=(L.minTier||1)) return puzzle;
    fallback=puzzle;
    if(Date.now()-t0>800) return fallback;
  }
}

// Mirror image of a puzzle (left-right or top-bottom). Same logic, same
// difficulty, but every digit sits somewhere else.
function mirrorPuzzle(pz,axis){
  const n=pz.n;
  const f=i=>{ const r=Math.floor(i/n), c=i%n; return axis==='lr' ? r*n+(n-1-c) : (n-1-r)*n+c; };
  const solution=[]; pz.solution.forEach((v,i)=>solution[f(i)]=v);
  return {n, tier:pz.tier, solution, given:pz.given.map(f), order:pz.order.map(f),
          cages:pz.cages.map(c=>({sum:c.sum, cells:c.cells.map(f).sort((a,b)=>a-b)}))};
}
