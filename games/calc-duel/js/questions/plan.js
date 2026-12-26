// The Puzzles game is all puzzles. Classic has none: word problems (if on)
// take ~35% of its rounds and the other types share the rest evenly.
function buildPlan(total,useWords,puzzles){
  let slots;
  if(puzzles==='only'){
    // With Arabic word problems on, about a third are told as stories.
    slots=Array.from({length:total},(_,i)=>useWords && i%3===1 ? 'story' : 'puzzle');
  } else {
    const fams=shuffle(['arith','algebra','fraction']);
    const nWord=useWords ? Math.round(total*0.35) : 0;
    slots=Array.from({length:total},(_,i)=>i<nWord ? 'word' : fams[i%fams.length]);
  }
  return [null, ...shuffle(slots)];
}
const CATEGORY={arith:'Arithmetic', algebra:'Algebra', fraction:'Fractions'};
function generateEquation(round,total,plan,mode){
  const progress=(round-1)/Math.max(1,total), slot=plan[round];
  if(slot==='puzzle'||slot==='story') return genPuzzleQuestion(mode,slot==='story');
  if(slot==='word') return genWordQuestion(mode,progress);   // sets its own category
  const q = slot==='algebra' ? genAlgebraQuestion(mode,progress)
          : slot==='fraction' ? genFractionQuestion(mode,progress)
          : genClassicQuestion(slot,progress,mode);
  q.category=CATEGORY[slot];
  return q;
}
