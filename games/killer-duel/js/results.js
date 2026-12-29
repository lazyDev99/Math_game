// ── FINAL ─────────────────────────────────────────────
function showFinal(){
  const cell=(v,k)=>`<div><div class="sv">${v}</div><div class="sk">${k}</div></div>`;
  [1,2].forEach(p=>{
    const me=G.p[p-1], win=G.winner===p;
    const l=byP('finRL',p); l.textContent=win?'You win':'You lose'; l.className='fin-result-label '+(win?'win':'lose');
    const n=byP('finW',p); n.textContent=me.name; n.className='fin-winner p'+p;
    byP('finScore',p).textContent=me.done.length+' – '+G.p[2-p].done.length;
    const avg=me.done.length ? me.done.reduce((a,d)=>a+d.ms,0)/me.done.length : null;
    byP('finGrid',p).innerHTML=cell(clockText(G.total),'Match time')+cell(avg==null?'—':clockText(avg),'Per grid')+cell(me.wrong,'Wrong taps');
  });
  saveHistory();
  show('final');
}
// Play again keeps the same settings; Menu goes back to the title.
document.getElementById('againBtn').addEventListener('click',()=>document.getElementById('startBtn').click());
document.getElementById('homeBtn').addEventListener('click',()=>show('title'));
