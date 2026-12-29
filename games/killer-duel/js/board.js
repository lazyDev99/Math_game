// ── BOARD: the grid is drawn as SVG (100 units per cell) ──
const SVGNS='http://www.w3.org/2000/svg';
function svg(tag,attrs,text){
  const e=document.createElementNS(SVGNS,tag);
  for(const k in attrs) e.setAttribute(k,attrs[k]);
  if(text!=null) e.textContent=text;
  return e;
}
// Dashed outline of one cage, inset from the cell edges.
function cagePath(cage,n){
  const has=(r,c)=>r>=0&&c>=0&&r<n&&c<n&&cage.cells.includes(r*n+c);
  const d=7; let path='';
  cage.cells.forEach(i=>{
    const r=Math.floor(i/n), c=i%n, x=c*100, y=r*100;
    // for each side: outward neighbour (or,oc), and the direction along the side (ar,ac)
    [[-1,0,0,1],[1,0,0,1],[0,-1,1,0],[0,1,1,0]].forEach(([or,oc,ar,ac])=>{
      if(has(r+or,c+oc)) return;
      const end=s=>{       // where this side stops toward direction s (-1 or +1)
        if(!has(r+ar*s,c+ac*s)) return s<0 ? d : 100-d;          // outer corner
        if(has(r+ar*s+or,c+ac*s+oc)) return s<0 ? -d : 100+d;    // inner corner
        return s<0 ? 0 : 100;                                    // runs straight on
      };
      if(ac){ const yy=y+(or<0?d:100-d); path+=`M${x+end(-1)} ${yy}H${x+end(1)}`; }
      else  { const xx=x+(oc<0?d:100-d); path+=`M${xx} ${y+end(-1)}V${y+end(1)}`; }
    });
  });
  return path;
}

// Soft tint per cage, chosen so touching cages differ.
const TINTS=['#FFE3E0','#E0EDFF','#E2F6E6','#FFF1CC','#EFE5FF','#DDF4F6'];
function cageColors(pz){
  const n=pz.n, owner=[]; pz.cages.forEach((c,k)=>c.cells.forEach(i=>owner[i]=k));
  const col=[];
  pz.cages.forEach((c,k)=>{
    const near=new Set();
    c.cells.forEach(i=>{ const r=Math.floor(i/n), x=i%n;
      [[r-1,x],[r+1,x],[r,x-1],[r,x+1]].forEach(([a,b])=>{ if(a>=0&&b>=0&&a<n&&b<n) near.add(col[owner[a*n+b]]); }); });
    const free=TINTS.map((_,t)=>t).filter(t=>!near.has(t));
    col[k]=free[k%free.length];
  });
  return col.map(t=>TINTS[t]);
}

// view: fill {cell:digit}, sel, solved (show answer)
// fx:   deal, pop (cell), wave (cells) + from, wrong (cell) + v, nudge
function drawBoard(host,pz,view={},fx={}){
  const n=pz.n, S=n*100, {bh,bw}=KILLER_SHAPES[n], fill=view.fill||{}, sel=view.sel;
  const xy=i=>[i%n*100, Math.floor(i/n)*100];
  const root=svg('svg',{viewBox:`-6 -6 ${S+12} ${S+12}`, class:'grid'+(fx.deal?' deal':'')+(fx.nudge?' nudge':'')});
  const value=i=>view.solved || pz.given.includes(i) || fill[i]!=null ? pz.solution[i] : null;
  root.appendChild(svg('rect',{x:0,y:0,width:S,height:S,rx:10,class:'g-bg'}));

  const colors=cageColors(pz);
  pz.cages.forEach((c,k)=>c.cells.forEach(i=>{ const [x,y]=xy(i);
    root.appendChild(svg('rect',{x,y,width:100,height:100,fill:colors[k]})); }));

  if(sel!=null){             // row, column and box of the chosen cell, and matching digits
    const units=geometry(n).units.filter(u=>u.includes(sel));
    const cross=new Set(units.flat()), v=value(sel);
    for(let i=0;i<n*n;i++){
      const [x,y]=xy(i);
      if(v!=null && value(i)===v) root.appendChild(svg('rect',{x,y,width:100,height:100,class:'g-same'}));
      else if(cross.has(i)) root.appendChild(svg('rect',{x,y,width:100,height:100,class:'g-cross'}));
    }
  }
  for(let k=1;k<n;k++){
    root.appendChild(svg('path',{d:`M${k*100} 0V${S}`,class:k%bw?'g-thin':'g-thick'}));
    root.appendChild(svg('path',{d:`M0 ${k*100}H${S}`,class:k%bh?'g-thin':'g-thick'}));
  }
  root.appendChild(svg('rect',{x:0,y:0,width:S,height:S,rx:10,class:'g-frame'}));
  if(fx.wave) fx.wave.forEach(i=>{ const [x,y]=xy(i), [fx0,fy0]=xy(fx.from);
    const r=svg('rect',{x:x+4,y:y+4,width:92,height:92,rx:12,class:'g-wave'});
    r.style.animationDelay=(Math.abs(x-fx0)+Math.abs(y-fy0))*.55+'ms'; root.appendChild(r); });
  pz.cages.forEach(c=>{
    root.appendChild(svg('path',{d:cagePath(c,n),class:'g-cage'}));
    const [x,y]=xy(c.cells[0]);
    root.appendChild(svg('text',{x:x+11,y:y+32,class:'g-sum'},c.sum));
  });
  if(sel!=null){ const [x,y]=xy(sel); root.appendChild(svg('rect',{x:x+4,y:y+4,width:92,height:92,rx:12,class:'g-sel'})); }
  if(fx.wrong!=null){ const [x,y]=xy(fx.wrong);
    const g=svg('g',{class:'g-shake'});
    g.appendChild(svg('rect',{x:x+4,y:y+4,width:92,height:92,rx:12,class:'g-wrong'}));
    g.appendChild(svg('text',{x:x+50,y:y+79,class:'g-digit bad'},fx.v));
    root.appendChild(g);
  }
  for(let i=0;i<n*n;i++){
    const [x,y]=xy(i), v=value(i);
    if(v!=null) root.appendChild(svg('text',{x:x+50,y:y+79,
      class:'g-digit'+(pz.given.includes(i)?'':' mine')+(fx.pop===i?' pop':'')},v));
    if(view.onCell){
      const hit=svg('rect',{x,y,width:100,height:100,class:'g-hit','data-cell':i});
      hit.addEventListener('pointerdown',e=>{ e.preventDefault(); view.onCell(i); });
      root.appendChild(hit);
    }
  }
  host.textContent=''; host.appendChild(root);
}

function paintBoard(p,fx){
  const me=G.p[p-1];
  drawBoard(byP('board',p), me.pz, { fill:me.fill, sel:me.sel,
    onCell:i=>{
      if(!G.active || me.busy || (p===1 && G.vsCPU)) return;
      me.sel=i; sndUi(); paintBoard(p);
    }
  }, fx);
}

// Keys stay in number order. A digit with every copy placed dims out.
function buildAnswers(p){
  const n=G.p[p-1].pz.n, row=byP('btns',p);
  row.textContent=''; row.style.gridTemplateColumns=`repeat(${n},1fr)`;
  for(let v=1;v<=n;v++){
    const b=document.createElement('button'); b.className='ans-btn'; b.dataset.choice=v; b.textContent=v;
    b.addEventListener('pointerdown',e=>{ e.preventDefault(); if(!(p===1 && G.vsCPU)) press(p,v,b); });
    row.appendChild(b);
  }
  paintKeys(p);
}
function paintKeys(p){
  const me=G.p[p-1], n=me.pz.n;
  byP('btns',p).querySelectorAll('button').forEach(b=>{
    const v=+b.dataset.choice;
    b.classList.toggle('used', range(n*n).filter(i=>isShown(me,i) && me.pz.solution[i]===v).length===n);
  });
}
