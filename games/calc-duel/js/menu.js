// ── SCREENS ──────────────────────────────────────────
const SCR = {history:'historyScreen',title:'titleScreen',countdown:'countdownScreen',game:'gameScreen',result:'roundResult',final:'finalScreen'};
function show(name){ Object.values(SCR).forEach(id=>document.getElementById(id).classList.toggle('hidden',id!==SCR[name])); }

// ── localStorage NAME PERSISTENCE ───────────────────
function loadNames(){
  const n1=localStorage.getItem('calcduel_name1')||'';
  const n2=localStorage.getItem('calcduel_name2')||'';
  document.getElementById('name1').value=n1;
  document.getElementById('name2').value=n2;
}
function saveNames(){
  localStorage.setItem('calcduel_name1',document.getElementById('name1').value.trim());
  localStorage.setItem('calcduel_name2',document.getElementById('name2').value.trim());
}
loadNames();

// ── DARK MODE ────────────────────────────────────────
const darkToggle=document.getElementById('darkToggle');
function applyDark(on){
  document.body.classList.toggle('dark',on);
  darkToggle.textContent=on?'☀️':'🌙';
  localStorage.setItem('calcduel_dark',on?'1':'0');
}
applyDark(localStorage.getItem('calcduel_dark')==='1');
darkToggle.addEventListener('click',()=>applyDark(!document.body.classList.contains('dark')));

// ── ABOUT MODAL ──────────────────────────────────────
const aboutModal=document.getElementById('aboutModal');
document.getElementById('aboutBtn').addEventListener('click',()=>aboutModal.classList.add('open'));
document.getElementById('modalClose').addEventListener('click',()=>aboutModal.classList.remove('open'));
aboutModal.addEventListener('click',e=>{ if(e.target===aboutModal) aboutModal.classList.remove('open'); });

// ── MODE SELECTOR ────────────────────────────────────
let mode='normal';
const modeNormalBtn=document.getElementById('modeNormalBtn');
const modeComplexBtn=document.getElementById('modeComplexBtn');
const modeHardBtn=document.getElementById('modeHardBtn');
const modeDesc=document.getElementById('modeDesc');
const MODE_DESCRIPTIONS={
  normal:'Arithmetic, algebra and fractions. Starts gentle, ramps up.',
  complex:'Multi-step questions with close answers, from round one.',
  hard:'The toughest: longer expressions, harder algebra, fractions and word problems.'
};
function setMode(m){
  mode=m;
  modeNormalBtn.classList.toggle('active',m==='normal');
  modeComplexBtn.classList.toggle('active',m==='complex');
  modeHardBtn.classList.toggle('active',m==='hard');
  modeDesc.textContent=MODE_DESCRIPTIONS[m];
}
modeNormalBtn.addEventListener('click',()=>setMode('normal'));
modeComplexBtn.addEventListener('click',()=>setMode('complex'));
modeHardBtn.addEventListener('click',()=>setMode('hard'));

// ── OPPONENT SELECTOR — Friend vs CPU ─────────────────
let opponent='friend';
let cpuDifficulty='average';
const oppFriendBtn=document.getElementById('oppFriendBtn');
const oppCpuBtn=document.getElementById('oppCpuBtn');
const cpuDiffCtrl=document.getElementById('cpuDiffCtrl');
const cpuDiffDesc=document.getElementById('cpuDiffDesc');
const name2Input=document.getElementById('name2');
const name2Wrap=document.getElementById('name2Wrap');
const diffBtns={ below:document.getElementById('diffEasyBtn'), average:document.getElementById('diffMediumBtn'), above:document.getElementById('diffHardBtn'), elite:document.getElementById('diffEliteBtn') };
const CPU_LABEL={ below:'🤖 CPU (Below Avg)', average:'🤖 CPU (Average)', above:'🤖 CPU (Above Avg)', elite:'🤖 CPU (Elite)' };
const CPU_DIFF_DESC={
  below:'Slower to answer and more error-prone than a typical player.',
  average:"My best estimate of a typical player's speed and accuracy on this game, reasoned from arithmetic-cognition research — not measured data.",
  above:'Faster and considerably more accurate than a typical player.',
  elite:"My estimate of roughly 99th-percentile performance on this game — very fast, rarely wrong. Same reasoning as Average, pushed to a plausible human ceiling — still not measured data."
};

function setOpponent(o){
  opponent=o;
  oppFriendBtn.classList.toggle('active',o==='friend');
  oppCpuBtn.classList.toggle('active',o==='cpu');
  cpuDiffCtrl.classList.toggle('show',o==='cpu');
  cpuDiffDesc.classList.toggle('show',o==='cpu');
  name2Wrap.classList.toggle('cpu-locked',o==='cpu');
  name2Input.disabled = (o==='cpu');
  name2Input.placeholder = o==='cpu' ? CPU_LABEL[cpuDifficulty] : 'Red Player';
  if(o==='cpu') name2Input.value='';
}
function setCpuDifficulty(d){
  cpuDifficulty=d;
  Object.entries(diffBtns).forEach(([k,btn])=>btn.classList.toggle('active',k===d));
  cpuDiffDesc.textContent=CPU_DIFF_DESC[d];
  if(opponent==='cpu') name2Input.placeholder=CPU_LABEL[d];
}
oppFriendBtn.addEventListener('click',()=>setOpponent('friend'));
oppCpuBtn.addEventListener('click',()=>setOpponent('cpu'));
diffBtns.below.addEventListener('click',()=>setCpuDifficulty('below'));
diffBtns.average.addEventListener('click',()=>setCpuDifficulty('average'));
diffBtns.above.addEventListener('click',()=>setCpuDifficulty('above'));
diffBtns.elite.addEventListener('click',()=>setCpuDifficulty('elite'));


// ── ROUNDS COUNTER ───────────────────────────────────
let rounds=10;
document.getElementById('rMinus').addEventListener('click',()=>{ if(rounds>3){rounds--;document.getElementById('rVal').textContent=rounds;} });
document.getElementById('rPlus').addEventListener('click',()=>{ if(rounds<30){rounds++;document.getElementById('rVal').textContent=rounds;} });

let useWords=false;
const wordBtns=[document.getElementById('wordsOffBtn'),document.getElementById('wordsOnBtn')];
wordBtns.forEach((b,i)=>b.addEventListener('click',()=>{ useWords=!!i; wordBtns.forEach((x,j)=>x.classList.toggle('active',i===j)); }));

// ── START ────────────────────────────────────────────
document.getElementById('startBtn').addEventListener('click',()=>{
  saveNames();
  const humanName=document.getElementById('name1').value.trim()||'Blue Player';
  const isCPU = opponent==='cpu';
  let n1, n2;
  if(isCPU){
    n1 = CPU_LABEL[cpuDifficulty]; // CPU always ends up as P1 — the rotated/far half, fine since nobody needs to read it upright
    n2 = humanName;                 // the solo human always ends up as P2 — the near/normal half, readable without flipping the phone
  } else {
    n1 = humanName;
    n2 = document.getElementById('name2').value.trim()||'Red Player';
  }
  G=freshState(n1,n2,rounds,mode,isCPU,cpuDifficulty,useWords);
  countdown(()=>nextRound());
});

// ── COUNTDOWN ────────────────────────────────────────
function countdown(cb){
  show('countdown');
  let n=3;
  function set(val,go){
    ['cdN1','cdN2'].forEach(id=>{
      const el=document.getElementById(id);
      el.textContent=val; el.className='cd-num'+(go?' go':'');
      el.style.animation='none'; void el.offsetWidth;
      el.style.animation='popIn .32s cubic-bezier(.34,1.56,.64,1)';
    });
  }
  set(n);
  const iv=setInterval(()=>{
    n--;
    if(n===0){ set('GO!',true); clearInterval(iv); setTimeout(cb,580); }
    else set(n);
  },750);
}
