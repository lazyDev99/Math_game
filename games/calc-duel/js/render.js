// Draws {n/d} tokens as real stacked fractions; plain text stays plain text.
function mathHTML(text){
  if(text.indexOf('{')<0) return null;
  return '<span class="mrow">'+text.split(/(\{\w+\/\w+\})/).filter(x=>x!=='').map(x=>{
    const m=x.match(/^\{(\w+)\/(\w+)\}$/);
    if(m) return '<span class="frac"><span class="fn">'+m[1]+'</span><span class="fd">'+m[2]+'</span></span>';
    return '<span class="mop">'+x.replace(/ /g,'&nbsp;').replace(/[()]/g,c=>'<span class="mpar">'+c+'</span>')+'</span>';
  }).join('')+'</span>';
}
function setMath(el,text){
  const h=mathHTML(String(text));
  if(h===null) el.textContent=text; else el.innerHTML=h;
}

// Renders G.stimulus into both cards at the start of a round.
function renderStimulus(){
  [1,2].forEach(p=>{
    const sym=document.getElementById('sSym'+p);
    document.getElementById('sQ'+p).textContent=G.stimulus.question||'';
    document.getElementById('sHint'+p).textContent=G.stimulus.hint||'';
    document.getElementById('stim'+p).classList.toggle('word',!!G.stimulus.word);
    document.getElementById('stim'+p).classList.toggle('puzzle',!!G.stimulus.puzzle);
    setMath(sym,G.stimulus.symbol||'');
    sym.style.fontSize='';
  });
  requestAnimationFrame(fitStimSymbols);
}
// ── BUILD BUTTONS ─────────────────────────────────────
function buildButtons(choices){
  // Each player gets their own order, and no choice sits in the same slot for
  // both, so where the opponent taps says nothing about what they picked.
  const first=shuffle([...choices]);
  let second;
  do{ second=shuffle([...choices]); }while(second.some((c,i)=>c===first[i]));
  [first,second].forEach((order,i)=>{
    const p=i+1, row=document.getElementById('btns'+p);
    row.innerHTML='';
    order.forEach(ch=>{
      const btn=document.createElement('button');
      btn.className='ans-btn'; btn.dataset.choice=ch; setMath(btn,ch);
      btn.addEventListener('pointerdown',e=>{ e.preventDefault(); tap(p,ch,btn); });
      row.appendChild(btn);
    });
  });
  // Auto-fit: shrink text until it clears the button on both axes, so a
  // 4-choice row (e.g. Red/Blue/Green/Yellow) never overflows or clips.
  requestAnimationFrame(fitAnswerButtons);
}

function fitStimSymbols(){
  document.querySelectorAll('.stim-symbol').forEach(el=>{
    const card=el.parentElement;
    if(card.classList.contains('word')){
      let s=17; el.style.fontSize=s+'px';
      while(s>12 && el.offsetHeight>card.clientHeight-4) el.style.fontSize=(--s)+'px';
      return;
    }
    if(card.classList.contains('puzzle')){       // several clue lines: fit both ways
      let s=26; el.style.fontSize=s+'px';
      while(s>13 && (el.offsetHeight>card.clientHeight-36 || el.scrollWidth>card.clientWidth-20)) el.style.fontSize=(--s)+'px';
      return;
    }
    let size = el.querySelector('.frac') ? 30 : 34;   // stacked fractions are about twice as tall
    el.style.fontSize=size+'px';
    while(size>18 && el.scrollWidth>card.clientWidth-20){
      size-=2;
      el.style.fontSize=size+'px';
    }
  });
}

function fitAnswerButtons(){
  document.querySelectorAll('.ans-btn').forEach(btn=>{
    let size=21;
    btn.style.fontSize=size+'px';
    while(size>12 && (btn.scrollWidth>btn.clientWidth+1 || btn.scrollHeight>btn.clientHeight+1)){
      size-=1;
      btn.style.fontSize=size+'px';
    }
  });
}
// ── HELPERS ──────────────────────────────────────────
function updateScoreDisplay(){
  document.getElementById('gScore1').textContent=G.correct1;
  document.getElementById('gScore2').textContent=G.correct2;
  document.getElementById('tugFill').style.width=(50+50*(G.correct1-G.correct2)/G.total)+'%';
}

function updateStreak(){
  const row=document.getElementById('streakRow'); row.innerHTML='';
  for(let i=0;i<G.total;i++){
    const d=document.createElement('div'); d.className='s-dot';
    if(G.streakDots[i]===1) d.classList.add('p1');
    else if(G.streakDots[i]===2) d.classList.add('p2');
    else if(G.streakDots[i]===0) d.classList.add('tie');
    row.appendChild(d);
  }
}
