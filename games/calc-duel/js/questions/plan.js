// Every category appears equally often (counts differ by at most 1), in random order.
function buildPlan(total,useWords){
  const fams=shuffle(['arith','factorial','algebra','fraction',...(useWords?['word']:[])]);
  return [null, ...shuffle(Array.from({length:total},(_,i)=>fams[i%fams.length]))];
}
function generateEquation(round,total,plan,mode){
  const progress=(round-1)/Math.max(1,total), slot=plan[round];
  if(slot==='word') return genWordQuestion(mode,progress);
  if(slot==='algebra'){
    const q=genAlgebraQuestion(mode,progress);
    q.question = /PLUG/.test(q.question) ? 'عوّض واحسب' : 'جد قيمة x'; q.hint=''; return q;
  }
  if(slot==='fraction') return Object.assign(genFractionQuestion(mode,progress),{question:'احسب الكسر',hint:'في أبسط صورة'});
  return Object.assign(genClassicQuestion(slot,progress),{question:'احسب'});
}
