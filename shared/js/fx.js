function particles(el,ok){
  const r=el.getBoundingClientRect();
  const cx=r.left+r.width/2, cy=r.top+r.height/2;
  const cols=ok?['#0F9E58','#7FFFC4','#E8A200','#FFD866']:['#D93B14','#FF8F7A'];
  const count=ok?18:7;
  for(let i=0;i<count;i++){
    const p=document.createElement('div'); p.className='particle';
    const sz=4+Math.random()*9;
    const round=Math.random()<0.6;
    const ang=Math.random()*Math.PI*2, dist=(ok?40:25)+Math.random()*(ok?85:45);
    const gravity=ok?20+Math.random()*30:0; // slight downward arc for correct bursts
    const rot=(Math.random()*360-180)+'deg';
    p.style.cssText=`width:${sz}px;height:${sz}px;left:${cx}px;top:${cy}px;background:${cols[Math.floor(Math.random()*cols.length)]};border-radius:${round?'50%':'2px'};--tx:${Math.cos(ang)*dist}px;--ty:${Math.sin(ang)*dist+gravity}px;--rot:${rot};animation-duration:${.45+Math.random()*.3}s`;
    document.body.appendChild(p); setTimeout(()=>p.remove(),900);
  }
}
