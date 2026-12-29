// ── AUDIO: small synthesised sounds, no files to load ──
let audioCtx=null, master=null;
let muted=false;
try{ muted=localStorage.getItem('calcduel_muted')==='1'; }catch(e){}

function getCtx(){
  if(!audioCtx){
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null;
    audioCtx=new AC({latencyHint:'interactive'});
    const comp=audioCtx.createDynamicsCompressor();
    master=audioCtx.createGain(); master.gain.value=.8;
    master.connect(comp); comp.connect(audioCtx.destination);
  }
  if(audioCtx.state==='suspended') audioCtx.resume();
  return audioCtx;
}
// Browsers only allow sound after a touch: wake the context on the first one.
addEventListener('pointerdown',()=>{ if(!muted) getCtx(); },{capture:true,once:true});

function setMuted(m){ muted=m; try{ localStorage.setItem('calcduel_muted',m?'1':'0'); }catch(e){} }

// One note: soft attack, exponential tail, optional pitch glide.
function tone(freq,{type='sine',gain=.2,at=0,len=.12,to=null}={}){
  if(muted) return;
  const ctx=getCtx(); if(!ctx) return;
  const osc=ctx.createOscillator(), g=ctx.createGain(), t=ctx.currentTime+at;
  osc.type=type; osc.frequency.setValueAtTime(freq,t);
  if(to) osc.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(.0001,t);
  g.gain.exponentialRampToValueAtTime(gain,t+.008);
  g.gain.exponentialRampToValueAtTime(.0001,t+len);
  osc.connect(g); g.connect(master); osc.start(t); osc.stop(t+len+.02);
}
function buzz(p){ if(!muted && navigator.vibrate) try{ navigator.vibrate(p); }catch(e){} }

const sndUi     =()=>tone(620,{type:'triangle',gain:.12,len:.05});
const sndCount  =()=>tone(440,{type:'triangle',gain:.22,len:.11});
const sndGo     =()=>{ tone(880,{type:'triangle',gain:.24,len:.22}); tone(1320,{gain:.08,len:.22}); };
function sndCorrect(player){           // each player has their own pitch
  const b=player===1?659:523;
  [1,1.25,1.5,2].forEach((m,i)=>tone(b*m,{type:'triangle',gain:.2,at:i*.05,len:.2}));
  buzz(25);
}
const sndWrong  =()=>{ tone(190,{type:'square',gain:.1,len:.16,to:90}); buzz([30,40,30]); };
const sndThaw   =()=>tone(700,{gain:.1,len:.12,to:1050});
const sndNoPoint=()=>{ tone(330,{type:'triangle',gain:.18,len:.16}); tone(247,{type:'triangle',gain:.18,at:.13,len:.24}); };
function sndFanfare(){
  [523,659,784,1047].forEach((f,i)=>tone(f,{type:'triangle',gain:.2,at:i*.1,len:.3}));
  [523,659,784].forEach(f=>tone(f,{gain:.1,at:.42,len:.8}));
}
// a digit lands; a brighter pair when it completes a line or cage
const sndPlace=(player,big)=>{ const b=player===1?784:659; tone(b,{type:'triangle',gain:.16,len:.09}); if(big) tone(b*1.5,{type:'triangle',gain:.14,at:.07,len:.18}); buzz(12); };
