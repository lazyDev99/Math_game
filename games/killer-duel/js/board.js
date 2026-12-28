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

// opts: solved (show answer), notes {cell:digit}, revealed Set, onCell(i)
function drawBoard(host,pz,opts={}){
  const n=pz.n, S=n*100, {bh,bw}=KILLER_SHAPES[n];
  const root=svg('svg',{viewBox:`-4 -4 ${S+8} ${S+8}`, class:'grid n'+n});
  root.appendChild(svg('rect',{x:0,y:0,width:S,height:S,class:'g-bg'}));
  const tx=pz.target%n*100, ty=Math.floor(pz.target/n)*100;
  root.appendChild(svg('rect',{x:tx,y:ty,width:100,height:100,class:'g-target'}));
  for(let k=1;k<n;k++){
    root.appendChild(svg('path',{d:`M${k*100} 0V${S}`,class:k%bw?'g-thin':'g-thick'}));
    root.appendChild(svg('path',{d:`M0 ${k*100}H${S}`,class:k%bh?'g-thin':'g-thick'}));
  }
  root.appendChild(svg('rect',{x:0,y:0,width:S,height:S,class:'g-frame'}));
  pz.cages.forEach(c=>{
    root.appendChild(svg('path',{d:cagePath(c,n),class:'g-cage'}));
    const f=c.cells[0], x=f%n*100, y=Math.floor(f/n)*100;
    root.appendChild(svg('rect',{x:x+3,y:y+3,width:String(c.sum).length*17+8,height:28,class:f===pz.target?'g-tag t':'g-tag'}));
    root.appendChild(svg('text',{x:x+6,y:y+28,class:'g-sum'},c.sum));
  });
  const f=opts.flash;
  if(f) root.appendChild(svg('rect',{x:f.cell%n*100,y:Math.floor(f.cell/n)*100,width:100,height:100,class:f.ok?'g-right':'g-wrong'}));
  for(let i=0;i<n*n;i++){
    const x=i%n*100, y=Math.floor(i/n)*100;
    const single=pz.cages.some(c=>c.cells.length===1 && c.cells[0]===i);   // a free digit
    const shown=!single && opts.revealed && opts.revealed.has(i);
    let text=null, cls='g-digit';
    if(opts.solved){ text=pz.solution[i]; if(i===pz.target) cls+=' answer'; }
    else if(single){ text=pz.solution[i]; }
    else if(shown){ text=pz.solution[i]; cls+=' revealed'; }
    else if(i===pz.target){ text='?'; cls+=' q'; }
    else if(opts.notes && opts.notes[i]){ text=opts.notes[i]; cls+=' note'; }
    if(f && f.cell===i && !opts.solved){ text=f.v; cls='g-digit flashed'; }
    if(text!=null) root.appendChild(svg('text',{x:x+50,y:y+79,class:cls},text));
    if(opts.onCell && !single && !shown){
      const hit=svg('rect',{x,y,width:100,height:100,class:'g-hit','data-cell':i});
      hit.addEventListener('pointerdown',e=>{ e.preventDefault(); opts.onCell(i); });
      root.appendChild(hit);
    }
  }
  if(opts.selected!=null){
    const i=opts.selected;
    root.appendChild(svg('rect',{x:i%n*100+5,y:Math.floor(i/n)*100+5,width:90,height:90,class:'g-sel'}));
  }
  host.textContent=''; host.appendChild(root);
}

function paintBoard(p){
  drawBoard(document.getElementById('board'+p), G.puzzle, {
    notes:G.notes[p-1], revealed:G.revealed, selected:G.sel[p-1], flash:G.flash[p-1],
    onCell:i=>{
      if(!G.roundActive || (p===1 && G.vsCPU)) return;
      G.sel[p-1]=i; paintBoard(p);
    }
  });
}
// A bottom key fills the selected cell. On the "?" cell it is your final answer.
function press(p,v,btn){
  if(!G.roundActive || G.roundOver || isFrozen(p) || (p===1 && G.vsCPU)) return;
  const i=G.sel[p-1], pz=G.puzzle;
  if(i===pz.target){ tap(p,String(v),btn); return; }
  if(G.notes[p-1][i] || G.revealed.has(i)) return;       // already solved
  const ok=pz.solution[i]===v, round=G.round;
  if(ok){ G.notes[p-1][i]=v; sndUi(); }
  else {                                                 // a short freeze stops trial and error
    G['frozenUntil'+p]=performance.now()+CELL_FREEZE_MS;
    refreshFreezeVisuals(p); sndWrong();
  }
  const flash=G.flash[p-1]={cell:i,v,ok};
  paintBoard(p);
  setTimeout(()=>{ if(G.round===round && G.flash[p-1]===flash){ G.flash[p-1]=null; paintBoard(p); } },FLASH_MS);
}
function paintBoards(){ paintBoard(1); paintBoard(2); }

// Answer keys stay in number order: faster to find than a shuffled row.
function buildAnswers(n){
  [1,2].forEach(p=>{
    const row=document.getElementById('btns'+p); row.textContent=''; row.style.gridTemplateColumns=`repeat(${n},1fr)`;
    for(let v=1;v<=n;v++){
      const b=document.createElement('button'); b.className='ans-btn'; b.dataset.choice=v; b.textContent=v;
      b.addEventListener('pointerdown',e=>{ e.preventDefault(); press(p,v,b); });
      row.appendChild(b);
    }
  });
}
