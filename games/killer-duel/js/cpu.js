// ── CPU OPPONENT ──────────────────────────────────────
// Simulated: it fills its grid in logical order at a fixed pace with some
// jitter. These speeds are estimates, not measured data.
const CPU_TIER={below:1.6, average:1, above:.65, elite:.4};
function cpuDelay(){ return CPU_PACE[G.mode]*1000*CPU_TIER[G.cpuDifficulty]*(.6+Math.random()*.8); }
function armCpu(ms){
  G.cpuDue=performance.now()+ms;
  clearTimeout(G.cpuTimer);
  G.cpuTimer=setTimeout(cpuMove,ms);
}
function cpuMove(){
  if(!G.active) return;
  const me=G.p[0];
  if(!me.busy){
    const i=me.pz.order.find(x=>me.fill[x]==null);
    if(i!=null){ me.sel=i; press(1,me.pz.solution[i]); }
  }
  if(G.active) armCpu(cpuDelay());
}
