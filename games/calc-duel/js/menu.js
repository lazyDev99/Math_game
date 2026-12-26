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
  document.querySelector('meta[name=theme-color]').content=on?'#171A30':'#EDEFF7';
  localStorage.setItem('calcduel_dark',on?'1':'0');
}
applyDark(localStorage.getItem('calcduel_dark')!=='0');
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
  paintModeDesc();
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
const CPU_LABEL={ below:'CPU (below avg)', average:'CPU (average)', above:'CPU (above avg)', elite:'CPU (elite)' };
const CPU_DIFF_DESC={
  below:'Slower and makes more mistakes than a typical player.',
  average:'An estimate of a typical player, not measured data.',
  above:'Faster and more accurate than a typical player.',
  elite:'Very fast and rarely wrong. An estimate, not measured data.'
};
cpuDiffDesc.textContent=CPU_DIFF_DESC.average;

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

let useWords=true;
const wordBtns=[document.getElementById('wordsOffBtn'),document.getElementById('wordsOnBtn')];
wordBtns.forEach((b,i)=>b.addEventListener('click',()=>{ useWords=!!i; wordBtns.forEach((x,j)=>x.classList.toggle('active',i===j)); }));

// Classic and Puzzles are separate games; each has the three difficulty levels.
const PUZZLE_DESCRIPTIONS={
  normal:'Find the hidden rule. Small numbers, one simple step.',
  complex:'Find the hidden rule. A little more to spot, still quick.',
  hard:'Trickier rules with more than one step.'
};
let gameStyle='classic';
try{ gameStyle=localStorage.getItem('calcduel_style')==='puzzle'?'puzzle':'classic'; }catch(e){}
const styleBtns={classic:document.getElementById('styleClassicBtn'), puzzle:document.getElementById('stylePuzzleBtn')};
function paintModeDesc(){ modeDesc.textContent=(gameStyle==='puzzle'?PUZZLE_DESCRIPTIONS:MODE_DESCRIPTIONS)[mode]; }
function setStyle(v){
  gameStyle=v; try{ localStorage.setItem('calcduel_style',v); }catch(e){}
  Object.entries(styleBtns).forEach(([k,b])=>b.classList.toggle('active',k===v));
  paintModeDesc();
}
Object.entries(styleBtns).forEach(([k,b])=>b.addEventListener('click',()=>setStyle(k)));
setStyle(gameStyle);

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
  G=freshState(n1,n2,rounds,mode,isCPU,cpuDifficulty,useWords,gameStyle==='puzzle'?'only':'off');
  countdown(()=>nextRound());
});

// ── COUNTDOWN ────────────────────────────────────────
// A match opens with 3-2-1; later rounds only get a short "Round n" card.
let cdTimers=[];
function cdShow(text,sub,word){
  [1,2].forEach(i=>{
    const el=document.getElementById('cdN'+i);
    el.textContent=text; el.className='cd-num'+(word?' word':'');
    el.style.animation='none'; void el.offsetWidth; el.style.animation='popIn .16s var(--ease)';
    document.getElementById('cdS'+i).textContent=sub;
  });
}
function clearCountdown(){ cdTimers.forEach(clearTimeout); cdTimers=[]; }
function countdown(cb){
  clearCountdown(); show('countdown');
  [3,2,1].forEach((n,i)=>cdTimers.push(setTimeout(()=>{ cdShow(n,'Get ready'); sndCount(); },i*600)));
  cdTimers.push(setTimeout(()=>{ sndGo(); cb(); },1800));
}
function interlude(cb){
  clearCountdown(); show('countdown');
  cdShow('Round '+(G.round+1),G.round+1===G.total?'Last one':'',true); sndCount();
  cdTimers.push(setTimeout(cb,650));
}
