// Arabic word problems. Level 0: normal (<=35s), 1: complex (<=90s), 2: blackout (a bit harder).
// Each template returns [text, answer (int or [n,d]), typical mistakes]
const R=randInt;
const bag=()=>{const r=R(2,7),b=R(2,7);return [r,b,r+b,`في كيس عدد الكرات الحمراء ${r} وعدد الكرات الزرقاء ${b}. `]};
const WORDS=[
 { arith:[
   ()=>{const p=R(3,12)*5,n=R(3,9),pay=Math.ceil((p*n+20)/100)*100;return [`ثمن الكراس الواحد ${p} دج. اشترت سارة ${n} كراريس ودفعت ${pay} دج. كم دينارًا يبقى لها؟`,pay-p*n,[pay-p*(n-1),pay-p*n+10]]},
   ()=>{const n=R(3,9),q=R(6,15),x=R(3,9);return [`وزّع معلم ${n*q+x} قلمًا على ${n} تلاميذ بالتساوي، وبقيت معه ${x} أقلام. كم قلمًا أخذ كل تلميذ؟`,q,[q+1,q-1]]}],
  geo:[
   ()=>{const l=R(9,30),w=R(3,8);return [`حديقة مستطيلة طولها ${l} م وعرضها ${w} م. ما طول السياج المحيط بها بالمتر؟`,2*(l+w),[l+w,l*w]]},
   ()=>{const s=R(4,12);return [`محيط مربع ${4*s} سم. ما مساحته بالسنتيمتر المربع؟`,s*s,[4*s,s*s+s]]}],
  prob:[
   ()=>{const [r,,n,t]=bag();return [t+'نسحب كرة واحدة عشوائيًا. ما احتمال أن تكون حمراء؟',[r,n],[[n-r,n],[r,n-r]]]},
   ()=>{const k=R(1,4);return [`نرمي حجر نرد مرة واحدة. ما احتمال الحصول على عدد أكبر من ${k}؟`,[6-k,6],[[k,6],[7-k,6]]]}]},
 { arith:[
   ()=>{const v2=R(5,9)*10,t2=R(3,6),t1=R(2,t2-1);const d=v2*t2;if(d%t1)return WORDS[1].arith[0]();return [`قطعت سيارة طريقًا بسرعة ${d/t1} كم/سا في ${t1} ساعات، ثم عادت بسرعة ${v2} كم/سا. كم ساعة استغرقت الرحلة ذهابًا وإيابًا؟`,t1+t2,[t2,2*t1]]},
   ()=>{const k=R(3,6),s=R(6,14);return [`عمر الأب ${k} أضعاف عمر ابنه، ومجموع عمريهما ${(k+1)*s} سنة. كم سيكون عمر الأب بعد ${s} سنوات؟`,k*s+s,[k*s,2*s]]}],
  geo:[
   ()=>{const w=R(6,18),x=R(3,9);return [`محيط قطعة أرض مستطيلة ${4*w+2*x} م، وطولها يزيد على عرضها بمقدار ${x} م. ما مساحتها بالمتر المربع؟`,w*(w+x),[w*w,(w+x)*(w+x)]]},
   ()=>{const l=R(10,20),w=R(6,9),p=R(1,3);return [`حديقة مستطيلة ${l} م × ${w} م، يحيط بها من الخارج ممر عرضه ${p} م. ما مساحة الممر بالمتر المربع؟`,(l+2*p)*(w+2*p)-l*w,[(l+p)*(w+p)-l*w,2*p*(l+w)]]}],
  prob:[
   ()=>{const [r,,n,t]=bag();return [t+'نسحب كرتين الواحدة تلو الأخرى دون إرجاع. ما احتمال أن تكونا حمراوين؟',[r*(r-1),n*(n-1)],[[r*r,n*n],[r,n]]]}]},
 { arith:[
   ()=>{const a=R(3,9)*5,b=R(8,20)*5;return [`ثمن ثلاثة أقلام ودفترين معًا ${3*a+2*b} دج، وثمن قلم واحد ودفترين ${a+2*b} دج. ما ثمن ثلاثة دفاتر؟`,3*b,[b,3*a]]},
   ()=>{const v=R(4,8)*10,u=R(9,12)*10,t=R(3,5);return [`المسافة بين مدينتين ${(u+v)*t+v} كم. انطلقت سيارة من الأولى بسرعة ${v} كم/سا، وبعد ساعة انطلقت من الثانية نحوها سيارة بسرعة ${u} كم/سا. بعد كم ساعة من انطلاق السيارة الأولى تلتقيان؟`,t+1,[t,t+2]]}],
  geo:[
   ()=>{const [a,b,c]=pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25]]),k=R(2,a>5?2:4);return [`قطعة أرض على شكل مثلث قائم، طول وتره ${c*k} م وأحد ضلعيه القائمين ${a*k} م. ما مساحتها بالمتر المربع؟`,a*b*k*k/2,[a*c*k*k/2,a*b*k*k]]}],
  prob:[
   ()=>{const [r,b,n,t]=bag();return [t+'نسحب كرتين معًا. ما احتمال أن تكونا من لونين مختلفين؟',[2*r*b,n*(n-1)],[[r*b,n*(n-1)],[2*r*b,n*n]]]},
   ()=>{const s=R(5,9),w=6-Math.abs(s-7);return [`نرمي حجري نرد معًا. ما احتمال أن يكون مجموع العددين ${s}؟`,[w,36],[[w+1,36],[w,12]]]}]},
];
function genWordQuestion(mode,progress){
  const level = mode==='normal'?0 : mode==='complex'?1 : 2;
  const topic = pick(['arith','geo','prob']);
  let [text,ans,errs] = pick(WORDS[level][topic])();
  let answer, choices;
  if(Array.isArray(ans)){
    const red=([n,d])=>{const g=gcd(n,d);return [n/g,d/g]};
    const [n,d]=red(ans), pool=[...errs.map(red),[n+1,d],[n-1,d],[n,d+1],[n,d-1],[n+2,d],[n,d+2]];
    const set=new Set();
    shuffle(pool).forEach(f=>{const [a,b]=red(f); if(set.size<NUM_CHOICES-1 && a>0 && a<b && a*d!==n*b) set.add(`{${a}/${b}}`);});
    for(let k=2;set.size<NUM_CHOICES-1;k++) if(n*(d+k)!==d*n) set.add(`{${n}/${d+k}}`);
    answer=`{${n}/${d}}`; choices=shuffle([answer,...set]);
  } else {
    answer=fmtN(ans); choices=buildCloseChoices(ans,errs,clamp(Math.round(ans*0.1),3,12),0);
  }
  const timeMs=[22000,55000,70000][level]*(0.85+Math.random()*0.3);
  return { symbol:text, question:'مسألة', hint:'', answer, choices, word:true,
           resultText:'الجواب: '+answer.replace(/[{}]/g,''), cpu:{timeMs,accuracy:[0.85,0.75,0.68][level]} };
}
