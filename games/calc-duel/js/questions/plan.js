// Word problems (if on) take ~35% of rounds; the other types share the rest evenly.
function buildPlan(total,useWords){
  const fams=shuffle(['arith','algebra','fraction']);
  const nWord=useWords ? Math.round(total*0.35) : 0;
  return [null, ...shuffle(Array.from({length:total},(_,i)=>i<nWord ? 'word' : fams[i%fams.length]))];
}
const CATEGORY={arith:'Arithmetic', algebra:'Algebra', fraction:'Fractions'};
function generateEquation(round,total,plan,mode){
  const progress=(round-1)/Math.max(1,total), slot=plan[round];
  if(slot==='word') return genWordQuestion(mode,progress);   // sets its own category
  const q = slot==='algebra' ? genAlgebraQuestion(mode,progress)
          : slot==='fraction' ? genFractionQuestion(mode,progress)
          : genClassicQuestion(slot,progress,mode);
  q.category=CATEGORY[slot];
  return q;
}
