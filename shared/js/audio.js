// ── AUDIO ENGINE ─────────────────────────────────────
const SFX_GAIN = 0.88; // slight overall trim for headroom
let audioCtx = null;
function getCtx(){
  if(!audioCtx) audioCtx = new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, type, gainVal, startDelay, duration, fadeOut=true){
  const ctx=getCtx();
  const osc=ctx.createOscillator();
  const gain=ctx.createGain();
  osc.connect(gain); gain.connect(ctx.destination);
  osc.type=type; osc.frequency.value=freq;
  const t=ctx.currentTime+startDelay;
  gain.gain.setValueAtTime(gainVal*SFX_GAIN,t);
  if(fadeOut) gain.gain.exponentialRampToValueAtTime(0.001,t+duration);
  osc.start(t); osc.stop(t+duration+0.05);
}

function noise(gainVal, startDelay, duration, filterFreq=180, filterType='bandpass'){
  const ctx=getCtx();
  const bufSize=ctx.sampleRate*duration;
  const buf=ctx.createBuffer(1,bufSize,ctx.sampleRate);
  const data=buf.getChannelData(0);
  for(let i=0;i<bufSize;i++) data[i]=(Math.random()*2-1);
  const src=ctx.createBufferSource();
  src.buffer=buf;
  const gain=ctx.createGain();
  const filter=ctx.createBiquadFilter();
  filter.type=filterType; filter.frequency.value=filterFreq; filter.Q.value=0.8;
  src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  const t=ctx.currentTime+startDelay;
  gain.gain.setValueAtTime(gainVal*SFX_GAIN,t);
  gain.gain.exponentialRampToValueAtTime(0.001,t+duration);
  src.start(t); src.stop(t+duration+0.05);
}

// Correct — a short percussive "click" transient underneath two rising tones,
// so the hit reads as an impact rather than just a beep.
function sndCorrect(player){
  const base = player===1 ? 520 : 440;
  noise(0.18, 0, 0.035, 3200, 'highpass'); // tight bright transient click — the "punch"
  tone(base,      'sine', 0.26, 0,    0.08);
  tone(base*1.25, 'sine', 0.20, 0.07, 0.10);
  tone(base*2,    'sine', 0.06, 0,    0.05); // subtle high sparkle for sheen
}

// Wrong — low thud
function sndWrong(){
  noise(0.32, 0, 0.12);
  tone(110, 'sawtooth', 0.15, 0, 0.10);
}

// Timeout — descending two-tone
function sndTimeout(){
  tone(330, 'sine', 0.20, 0,    0.12);
  tone(220, 'sine', 0.15, 0.10, 0.14);
}

// Round end — neutral soft chord
function sndRoundEnd(){
  tone(440, 'sine', 0.12, 0,    0.18);
  tone(554, 'sine', 0.09, 0.04, 0.16);
}

// Tick — very short click in last second
let lastTick=0;
function sndTick(){
  const now=Date.now();
  if(now-lastTick < 120) return;
  lastTick=now;
  tone(900, 'square', 0.06, 0, 0.025, true);
}

// Fanfare — ascending three-note chord
function sndFanfare(){
  tone(523, 'sine', 0.22, 0,    0.3);
  tone(659, 'sine', 0.20, 0.1,  0.3);
  tone(784, 'sine', 0.25, 0.22, 0.45);
}
