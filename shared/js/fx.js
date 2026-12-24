function particles(el,ok){
  if(!ok) return;                       // only a win gets a burst
  const r=el.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
  const cols=['var(--green)','var(--gold)','var(--ink)'];
  for(let i=0;i<10;i++){
    const p=document.createElement('div'); p.className='particle';
    const a=(i/10)*Math.PI*2, d=55+Math.random()*35, s=5+Math.random()*5;
    p.style.cssText=`width:${s}px;height:${s}px;border-radius:50%;left:${cx}px;top:${cy}px;background:${cols[i%3]};--tx:${Math.cos(a)*d}px;--ty:${Math.sin(a)*d}px`;
    document.body.appendChild(p); setTimeout(()=>p.remove(),550);
  }
}
