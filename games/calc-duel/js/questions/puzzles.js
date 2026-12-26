// ── PUZZLES: find the hidden rule ────────────────────
// Every puzzle is built from a randomly chosen rule and random numbers, then
// kept only if EVERY rule in the matching catalogue that fits the clues gives
// the same answer. To add novelty, add rules to a catalogue.
const rnd=randInt;
const span=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const signed=n=>n===0?'':n>0?' + '+n:' − '+(-n);

// ── two-input rules (mystery operator) ───────────────
// level: easiest mode that may ASK the rule; 9 = only used to check for ambiguity.
const OPS=[];
const addOp=(level,text,f)=>OPS.push({level,text,f});
[1,2,3,-1,-2].forEach(p=>[1,2,3,-1,-2].forEach(q=>span(-5,6).forEach(r=>{
  const easy=(p===1&&q===1&&r!==0&&r>-3&&r<5)||(r===0&&((p===2&&Math.abs(q)===1)||(p===1&&q===2)));
  const mid =(r===0&&((p===3&&Math.abs(q)===1)||(p===1&&q===3)))||((p===2&&q===1)&&Math.abs(r)===1);
  const hard=r===0&&((p===3&&Math.abs(q)===2)||(p===2&&q===3));
  const term=(k,v)=>Math.abs(k)===1?v:Math.abs(k)+v;
  const text=(p<0?'−':'')+term(p,'a')+(q<0?' − ':' + ')+term(q,'b')+signed(r);
  addOp(easy?0:mid?1:hard?2:9, text, (a,b)=>p*a+q*b+r);
})));
span(-6,9).forEach(r=>addOp(r>=-2&&r<=3&&r!==0?0:9,'a × b'+signed(r),(a,b)=>a*b+r));
addOp(0,'a × b − a',(a,b)=>a*b-a);       addOp(0,'a × b + b',(a,b)=>a*b+b);
addOp(1,'a × b + a',(a,b)=>a*b+a);       addOp(1,'a × b − b',(a,b)=>a*b-b);
addOp(1,'a × b + a + b',(a,b)=>a*b+a+b); addOp(1,'a × b − (a + b)',(a,b)=>a*b-a-b);
[2,3,4].forEach(k=>{
  addOp(k===2?0:k===3?1:9,`${k}(a + b)`,(a,b)=>k*(a+b));
  addOp(k<4?1:9,`${k}(a − b)`,(a,b)=>k*(a-b));
});
[2,3].forEach(k=>{
  addOp(9,`a × (b + ${k})`,(a,b)=>a*(b+k)); addOp(9,`b × (a + ${k})`,(a,b)=>b*(a+k));
});
addOp(1,'a² + b',(a,b)=>a*a+b);   addOp(1,'a² − b',(a,b)=>a*a-b);
addOp(1,'b² + a',(a,b)=>b*b+a);   addOp(2,'b² − a',(a,b)=>b*b-a);
addOp(2,'a² + b²',(a,b)=>a*a+b*b); addOp(2,'a² − b²',(a,b)=>a*a-b*b);
addOp(2,'(a − b)²',(a,b)=>(a-b)*(a-b)); addOp(9,'(a + b)²',(a,b)=>(a+b)*(a+b));
addOp(2,'a² − a × b',(a,b)=>a*a-a*b);   addOp(2,'a × b + a²',(a,b)=>a*b+a*a);
addOp(2,'(a + b) × (a − b) + b',(a,b)=>(a+b)*(a-b)+b);

addOp(9,'a to the power b',(a,b)=>a**b); addOp(9,'b to the power a',(a,b)=>b**a);

// ── one-input rules (number machine) ─────────────────
const UNARY=[];
const addU=(level,text,f)=>UNARY.push({level,text,f});
span(1,7).forEach(k=>span(-9,12).forEach(c=>{
  if(k===1&&c===0) return;
  addU(k>=2&&k<=3&&c&&Math.abs(c)<=4?0:k>=4&&k<=5&&c&&Math.abs(c)<=5?1:9, (k===1?'n':k+'n')+signed(c), n=>k*n+c);
}));
span(-6,9).forEach(c=>addU(c&&Math.abs(c)<=3?1:c===0?0:9,'n²'+signed(c),n=>n*n+c));
[-3,-2,-1,1,2,3].forEach(k=>addU(Math.abs(k)===1?1:2,`n × (n${signed(k)})`,n=>n*(n+k)));
span(-3,4).filter(c=>c).forEach(c=>{ addU(2,'n² + n'+signed(c),n=>n*n+n+c); addU(2,'2n²'+signed(c),n=>2*n*n+c); });
addU(2,'n³ − n',n=>n*n*n-n);
// never asked, only there to rule out clues that would also fit them
[2,3].forEach(k=>span(-6,6).forEach(c=>addU(9,k+'ⁿ'+signed(c),n=>k**n+c)));
addU(9,'n³',n=>n*n*n);

// ── rules on the two digits of a number ──────────────
const DIGIT=[];
const addD=(level,text,f)=>DIGIT.push({level,text,f:n=>f(Math.floor(n/10),n%10)});
addD(0,'add the two digits',(x,y)=>x+y);          addD(0,'multiply the two digits',(x,y)=>x*y);
addD(1,'difference of the digits',(x,y)=>Math.abs(x-y));
span(1,5).forEach(k=>{ addD(k<3?1:9,'digit product + '+k,(x,y)=>x*y+k); addD(k<3?1:9,'digit sum + '+k,(x,y)=>x+y+k); });
[2,3].forEach(k=>{ addD(1,`digit sum × ${k}`,(x,y)=>k*(x+y)); addD(2,`digit product × ${k}`,(x,y)=>k*x*y); });
addD(2,'digit product + digit sum',(x,y)=>x*y+x+y);  addD(2,'digit product − digit sum',(x,y)=>x*y-x-y);
addD(2,'square each digit, then add',(x,y)=>x*x+y*y);

// The only additions Complex makes to the Normal rules.
const EXTRA_OPS=['a × b + a','a × b − b','3a + b','3a − b','a + 3b','3(a + b)'];
const EXTRA_UNARY=['n²','n² + 1','n² − 1','4n + 1','4n − 1','5n + 1','5n − 1'];
const EXTRA_DIGIT=['difference of the digits','digit sum × 2'];

// Answer shared by every catalogue rule that fits the clues, else null.
function agreed(rules,fits,answerOf){
  let val=null;
  for(const r of rules){
    if(!fits(r)) continue;
    const v=answerOf(r);
    if(v===null || (val!==null && v!==val)) return null;
    val=v;
  }
  return val;
}
const okNum=v=>Number.isInteger(v)&&v>=0&&v<=200;

function makeOperator(level){
  // Complex = the Normal rules plus a few friendly extras; no squares.
  const rule=pick(level===1 ? OPS.filter(o=>o.level===0||EXTRA_OPS.includes(o.text))
                            : OPS.filter(o=>o.level<=level && (level===0||o.level>=level-1)));
  const pairs=[]; const top=level===1?7:9;
  while(pairs.length<3){ const a=rnd(2,top),b=rnd(2,top); if(a!==b&&!pairs.some(p=>p[0]===a&&p[1]===b)) pairs.push([a,b]); }
  const q=pairs.pop(), ex=pairs.map(([a,b])=>[a,b,rule.f(a,b)]);
  if(!ex.every(e=>okNum(e[2]))) return null;
  const fits=r=>ex.every(([a,b,c])=>r.f(a,b)===c);
  const sym=pick(['★','◆','◇','⊙','▽','◎']);
  const clues=ex.map(([a,b,c])=>`${a} ${sym} ${b} = ${c}`);
  const variant = level<2 ? 'result' : pick(['result','operand','twice']);
  let ask, answer, shown=rule.f(q[0],q[1]);
  if(variant==='result'){
    ask=`${q[0]} ${sym} ${q[1]} = ?`;
    answer=agreed(OPS,fits,r=>r.f(q[0],q[1]));
  } else if(variant==='operand'){
    if(!okNum(shown)) return null;
    ask=`${q[0]} ${sym} ? = ${shown}`;
    answer=agreed(OPS,fits,r=>{ const s=span(0,20).filter(x=>r.f(q[0],x)===shown); return s.length===1?s[0]:s.length?null:-1; });
  } else {
    const c=rnd(2,5), inner=shown;
    if(inner<0||inner>12) return null;
    shown=rule.f(inner,c);
    ask=`(${q[0]} ${sym} ${q[1]}) ${sym} ${c} = ?`;
    answer=agreed(OPS,fits,r=>r.f(r.f(q[0],q[1]),c));
  }
  if(answer===null||!okNum(answer)||(level<2&&answer>100)) return null;
  const firstOnly=OPS.filter(r=>r.f(ex[0][0],ex[0][1])===ex[0][2]).map(r=>r.f(q[0],q[1]));
  return { lines:[...clues,ask], answer, errs:shuffle(firstOnly).slice(0,8), rule:`a ${sym} b = ${rule.text}`, kind:'Hidden operation' };
}

function makeMachine(level){
  const digits=Math.random()<0.4;
  const list=digits?DIGIT:UNARY;
  const rule=pick(level===1 ? list.filter(o=>o.level===0||(digits?EXTRA_DIGIT:EXTRA_UNARY).includes(o.text))
                             : list.filter(o=>o.level<=level && (level===0||o.level>=level-1)));
  const inputs=[]; const n=4;
  while(inputs.length<n){ const x=digits?rnd(12,98):rnd(1,level<2?9:11); if(!inputs.includes(x)&&(!digits||x%10)) inputs.push(x); }
  const q=inputs.pop(), ex=inputs.slice(0,digits?3:(level?3:2)).map(x=>[x,rule.f(x)]);
  if(!ex.every(e=>okNum(e[1]))) return null;
  const fits=r=>ex.every(([x,y])=>r.f(x)===y);
  const answer=agreed([...UNARY,...DIGIT],r=>fits(r),r=>r.f(q));
  if(answer===null||!okNum(answer)) return null;
  return { lines:[...ex.map(([x,y])=>`${x} → ${y}`),`${q} → ?`], ex, q, answer,
           errs:[answer+ex[1][1]-ex[0][1], ex[1][1]+q-ex[1][0], answer+(q%3)+1],
           rule:digits?rule.text:'n → '+rule.text, kind:digits?'Digit code':'Number machine', digits };
}

// ── sequences ────────────────────────────────────────
const diffs=s=>s.slice(1).map((x,i)=>x-s[i]);
const same=a=>a.every(x=>x===a[0]);
function fitsSequence(s){           // does ANY known family explain s?
  const d=diffs(s), dd=diffs(d);
  if(same(dd)) return true;                                                    // steady or steadily growing steps
  for(const k of [-3,-2,2,3,4]){ const c=s[1]-k*s[0]; if(Math.abs(c)<=20 && s.every((x,i)=>!i||x===k*s[i-1]+c)) return true; }
  if(s.length>=5 && same(d.filter((_,i)=>i%2===0)) && same(d.filter((_,i)=>i%2))) return true;   // two steps taking turns
  for(const q of [2,3]) for(let p=-12;p<=12;p++) for(const first of [0,1])     // add, multiply, add, multiply
    if(s.every((x,i)=>!i||x===((i-1)%2===first ? s[i-1]*q : s[i-1]+p))) return true;
  const even=s.filter((_,i)=>i%2===0), odd=s.filter((_,i)=>i%2);
  if(even.length>=3&&odd.length>=3 && same(diffs(even)) && same(diffs(odd))) return true;       // two sequences woven together
  for(let c=-5;c<=5;c++) if(s.every((x,i)=>i<2||x===s[i-1]+s[i-2]+c)) return true;              // sum of the two before
  if(d.every(x=>x>0&&Number.isInteger(Math.sqrt(x))) && same(diffs(d.map(Math.sqrt)))) return true; // square steps
  return false;
}
// kept for Hard, which sometimes asks these
const SEQ_MID=[
  ()=>{const a=rnd(2,6),c=pick([-3,-1,1,2,3]);const s=[a];for(let i=1;i<9;i++)s.push(2*s[i-1]+c);return [i=>s[i],'double'+signed(c)]},
      ()=>{const s=[rnd(1,5),rnd(3,8)],c=pick([-1,0,1,2]);for(let i=2;i<9;i++)s.push(s[i-1]+s[i-2]+c);return [i=>s[i],'add the two before'+signed(c)]},
      ()=>{const a=rnd(2,20),b=rnd(30,70),d=rnd(2,7),e=-rnd(2,7);return [i=>i%2?b+e*(i-1)/2:a+d*i/2,'two sequences take turns']},
      ()=>{const a=rnd(2,6),p=pick([1,2,3,-1]);const s=[a];for(let i=1;i<9;i++)s.push(i%2?s[i-1]+p:s[i-1]*2);return [i=>s[i],`${p>0?'add '+p:'subtract '+(-p)}, then double`]} ];
const SEQ={
  0:[ ()=>{const a=rnd(1,20),d=pick([3,4,6,7,8,9,11,12]);return [i=>a+d*i,`add ${d} each time`]},
      ()=>{const a=rnd(1,9),d=rnd(1,4),e=rnd(1,3);return [i=>a+d*i+e*i*(i-1)/2,`the step grows by ${e}`]},
      ()=>{const a=rnd(1,15),p=rnd(2,7),q=rnd(8,12);return [i=>a+Math.ceil(i/2)*p+Math.floor(i/2)*q,`add ${p}, then ${q}, and repeat`]},
      ()=>{const a=rnd(1,5);return [i=>a*2**i,'double each time']} ],
  1:[ ()=>{const a=rnd(1,15),d=rnd(2,9),e=rnd(1,3);return [i=>a+d*i+e*i*(i-1)/2,`the step grows by ${e}`]},
      ()=>{const a=rnd(2,5),c=pick([-1,1]);const s=[a];for(let i=1;i<9;i++)s.push(2*s[i-1]+c);return [i=>s[i],'double'+signed(c)]},
      ()=>{const s=[rnd(1,4),rnd(3,6)];for(let i=2;i<9;i++)s.push(s[i-1]+s[i-2]);return [i=>s[i],'add the two before']},
      ()=>{const a=rnd(1,30),p=rnd(5,9),q=rnd(1,3);return [i=>a+Math.ceil(i/2)*p-Math.floor(i/2)*q,`add ${p}, then subtract ${q}, and repeat`]} ],
  2:[ ()=>{const a=rnd(1,9),k=rnd(1,3);return [i=>a+span(0,i).slice(1).reduce((t,j)=>t+(j+k-1)**2,0),'the steps are square numbers']},
      ()=>{const a=rnd(2,4),c=pick([-2,-1,1,2]);const s=[a];for(let i=1;i<9;i++)s.push(3*s[i-1]+c);return [i=>s[i],'triple'+signed(c)]},
      ()=>{const a=rnd(1,6),b=rnd(2,9),d=rnd(3,8),e=rnd(2,6);return [i=>i%2?b*2**((i-1)/2):a+d*i/2+e,'two different sequences take turns']} ]
};
function makeSequence(level){
  const lv=level===2 && Math.random()<0.3 ? 1 : level;
  const made=pick(level===2&&lv===1 ? SEQ_MID : SEQ[lv]).call(null);
  const [f,text]=made, len=text.includes('take turns')&&text.includes('sequences')?7:6;
  const s=span(0,len-1).map(f);
  if(!s.every(v=>Number.isInteger(v)&&v>=0&&v<=400)) return null;
  const gap=level<2||Math.random()<0.65?len-1:rnd(2,len-2);
  const vals=[]; const t=[...s];
  for(let v=-60;v<=420 && vals.length<2;v++){ t[gap]=v; if(fitsSequence(t)) vals.push(v); }
  if(vals.length!==1||vals[0]!==s[gap]) return null;
  const shown=s.map((v,i)=>i===gap?'?':v);
  const answer=s[gap], step=s[gap-1]-s[gap-2];
  return { lines:[shown.join(',  ')], seq:s, gap, answer, errs:[s[gap-1]+step, answer+step, answer-2, s[gap-1]+s[gap-2]], rule:text, kind:'Sequence' };
}

// ── shape exchange and "use the clue" ────────────────
function makeShapes(level){
  const [x,y,z]=shuffle(['▲','●','■','◆','★']).slice(0,3);
  const p=rnd(2,level===1?5:6+level), q=rnd(2,level===1?9:8+level), n=rnd(2,level===1?4:5+level);
  const lines=[`${x} = ${p} ${y}`,`${y} = ${q} ${z}`]; let answer, ask;
  if(level===0){ ask=`${n} ${x} = ? ${z}`; answer=n*p*q; }
  else if(level===1){ const m=rnd(1,p-1); ask=`${x} + ${m} ${y} = ? ${z}`; answer=(p+m)*q; }
  else { const m=rnd(1,p-1); ask=`${n} ${x} − ${m} ${y} = ? ${z}`; answer=(n*p-m)*q; }
  return { lines:[...lines,ask], answer, errs:[n*p+q, p*q, answer+q, answer-q, p+q+n], rule:`${x} = ${p*q} ${z}`, kind:'Exchange' };
}
function makeClue(level){
  const a=rnd(13,level>1?49:25), b=rnd(12,level>1?39:19), c=a*b;
  const forms=[
    [[a,b+1], c+a, `one more group of ${a}`], [[a,b-1], c-a, `one group of ${a} fewer`],
    [[a*2,b], 2*c, 'one factor doubled'],      [[a+1,b], c+b, `one more group of ${b}`],
    ...(level?[[[a,b+2],c+2*a,`two more groups of ${a}`],[[a*2,b*2],4*c,'both factors doubled'],[[a,b*10],10*c,'ten times as much']]:[]),
    ...(level>1?[[[a+1,b+1],c+a+b+1,`add ${a}, ${b} and 1`],[[a-1,b+1],c+a-b-1,`add ${a}, take away ${b} and 1`],[[a*3,b],3*c,'one factor tripled']]:[])
  ];
  const [[m,n],answer,why]=pick(level>1?forms.slice(-5):forms);   // hard: only the less obvious moves
  return { lines:[`${a} × ${b} = ${c}`,`${m} × ${n} = ?`], answer, errs:[c+1, c+b, c+a, answer+10, answer-10, c+10], rule:why, kind:'Use the clue' };
}

// ── Arabic story versions ────────────────────────────
function storyMachine(level){
  const m=makeMachine(level); if(!m||m.digits) return null;
  const clues=m.ex.map(([x,y])=>`إذا أدخلنا ${x} أخرجت ${y}`).join('، و');
  return {...m, text:`في ورشة آلة عجيبة تتبع قاعدة ثابتة: ${clues}. ما العدد الذي تخرجه إذا أدخلنا ${m.q}؟`, kind:'Machine story'};
}
function storySequence(level){
  const m=makeSequence(level); if(!m) return null;
  if(m.gap!==m.seq.length-1 || !m.seq.every((v,i)=>!i||v>m.seq[i-1])) return null;
  return {...m, text:`يدّخر ياسين مبلغًا كل أسبوع وفق نمط ثابت. هذه مبالغ الأسابيع الأولى بالدينار: ${m.seq.slice(0,-1).join('، ')}. كم دينارًا يدّخر في الأسبوع الموالي؟`, kind:'Pattern story'};
}
function storyCoins(level){
  const p=rnd(3,level===1?5:6+level), q=rnd(3,level===1?6:8+level), n=rnd(2,level===1?4:6+level);
  const coins=k=>k>=3&&k<=10?`${k} قطع`:`${k} قطعة`;
  const gold=n===2?'قطعتين ذهبيتين':`${coins(n)} ذهبية`;
  const m=level>1?rnd(1,p-1):0;
  const extra=m?` و${m===1?'قطعة فضية واحدة':m===2?'قطعتين فضيتين':coins(m)+' فضية'}`:'';
  const answer=(n*p+m)*q;
  return { text:`في مملكة خيالية: قيمة القطعة الذهبية ${coins(p)} فضية، وقيمة القطعة الفضية ${coins(q)} نحاسية. كم قطعة نحاسية تساوي ${gold}${extra}؟`,
           answer, errs:[n*p+q, n*p*q, answer+q, p*q+m], rule:`${n} × ${p}${m?' + '+m:''} = ${n*p+m}, × ${q}`, kind:'Coin story' };
}

const PUZZLE_MAKERS={operator:makeOperator, machine:makeMachine, sequence:makeSequence, shapes:makeShapes, clue:makeClue};
const STORY_MAKERS=[storyMachine,storySequence,storyCoins];
// Operators, machines and sequences have the most variety, so they come up most.
const FAMILY_BAG=['operator','operator','operator','machine','machine','sequence','sequence','shapes','clue'];

function genPuzzleQuestion(mode,story){
  const level=mode==='normal'?0:mode==='complex'?1:2;
  const g=(typeof G!=='undefined'&&G)||{};
  const seen=g.seenPuzzles||new Set();
  if(!g.familyBag || !g.familyBag.length) g.familyBag=shuffle([...FAMILY_BAG]);
  const family=g.familyBag.pop();
  let p=null, key='';
  for(let i=0;i<400 && !p;i++){
    p = story ? pick(STORY_MAKERS)(level) : PUZZLE_MAKERS[family](level);
    if(p){ key=p.text||p.lines.join('\n'); if(seen.has(key)) p=null; }
  }
  if(!p){ p=makeShapes(level); key=p.lines.join('\n'); story=false; }
  seen.add(key);
  const choices=buildCloseChoices(p.answer,p.errs,clamp(Math.round(p.answer*0.1),3,10),0);
  const time=[14000,20000,30000][level]+(story?10000:0);
  return { symbol:key, question:story?'Word puzzle':'Find the pattern', hint:'', answer:fmtN(p.answer), choices,
           word:!!story, puzzle:!story, rule:p.rule, resultText:'Answer: '+fmtN(p.answer),
           category:'Puzzle · '+p.kind, cpu:{timeMs:time*(0.85+Math.random()*0.3), accuracy:[0.82,0.72,0.62][level]} };
}
