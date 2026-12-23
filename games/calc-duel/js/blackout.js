function setBlackoutVisual(hidden){
  document.getElementById('stim1').classList.toggle('blackout-hidden',hidden);
  document.getElementById('stim2').classList.toggle('blackout-hidden',hidden);
}

function clearBlackoutTimers(){
  if(G.blackoutHideTimer){ clearTimeout(G.blackoutHideTimer); G.blackoutHideTimer=null; }
  if(G.blackoutRevealTimer){ clearTimeout(G.blackoutRevealTimer); G.blackoutRevealTimer=null; }
}

// Show the equation for ~2.2s, then mask it for a random 2-4s while the
// answer choices stay fully tappable underneath — the player has to solve
// from memory during the hidden window. Reveals again afterward so it
// stays forgiving rather than punishing.
function scheduleBlackoutCycle(){
  clearBlackoutTimers();
  G.stimPhase='visible';
  setBlackoutVisual(false);
  G.blackoutHideTimer=setTimeout(()=>{
    G.stimPhase='hidden';
    setBlackoutVisual(true);
    const hideMs = randInt(2000,4000);
    G.blackoutRevealTimer=setTimeout(()=>{
      G.stimPhase='visible';
      setBlackoutVisual(false);
    }, hideMs);
  }, G.stimulus.word ? G.stimulus.cpu.timeMs*0.35 : 2200);   // time to read first
}
// ── DIGIT MASKING (Blackout mode) ─────────────────────
// Replaces `count` random operand tokens (a digit, or a digit+"!") in an
// equation's display text with "X" — operators are never touched, since
// they're structural, not something the player needs to have memorized.
function maskEquationText(text, count){
  const MASK = /[\u0600-\u06FF]/.test(text) ? '؟' : /x/.test(text) ? '?' : 'X';   // algebra already uses lowercase x
  const re=/\d+!?/g;
  const tokens=[]; let m;
  while((m=re.exec(text))){ tokens.push({start:m.index,end:m.index+m[0].length}); }
  if(tokens.length===0) return text;
  count=Math.min(count, tokens.length);
  const idx=[...tokens.keys()];
  for(let i=idx.length-1;i>0;i--){ const j=randInt(0,i); [idx[i],idx[j]]=[idx[j],idx[i]]; }
  const chosen=new Set(idx.slice(0,count));
  let out='', last=0;
  tokens.forEach((t,i)=>{
    out+=text.slice(last,t.start);
    out+= chosen.has(i) ? MASK : text.slice(t.start,t.end);
    last=t.end;
  });
  out+=text.slice(last);
  return out;
}
