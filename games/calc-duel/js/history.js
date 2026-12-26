// ── HISTORY: only the last finished match is kept ──
const HISTORY_KEY='calcduel_last_game';

function saveHistory(){
  const game={ when:Date.now(), mode:G.mode, puzzles:G.puzzles==='only', names:[G.p1,G.p2], vsCPU:G.vsCPU,
               score:[G.correct1,G.correct2], rounds:G.log };
  try{ localStorage.setItem(HISTORY_KEY,JSON.stringify(game)); }catch(e){}
}
function loadHistory(){
  try{ return JSON.parse(localStorage.getItem(HISTORY_KEY)); }catch(e){ return null; }
}

const secs=ms=>ms==null?'—':(ms/1000).toFixed(1)+'s';
function node(tag,cls,text){
  const e=document.createElement(tag);
  if(cls) e.className=cls;
  if(text!=null) e.textContent=text;
  return e;
}
// Stats for one player over a set of rounds.
function playerStats(rounds,p){
  const times=rounds.filter(r=>r.winner===p).map(r=>r.ms);
  return { solved:times.length,
           avg:times.length ? times.reduce((a,b)=>a+b,0)/times.length : null,
           wrong:rounds.reduce((n,r)=>n+r['wrong'+p].length,0) };
}
function statCard(title,rounds,game){
  const card=node('div','h-card');
  card.appendChild(node('div','h-title',title+' · '+rounds.length+(rounds.length===1?' question':' questions')));
  [1,2].forEach(p=>{
    const s=playerStats(rounds,p), row=node('div','h-row');
    row.appendChild(node('span','h-name p'+p,game.names[p-1]));
    row.appendChild(node('span','h-avg',secs(s.avg)));
    row.appendChild(node('span','h-sub',s.solved+' solved · '+s.wrong+' wrong'));
    card.appendChild(row);
  });
  return card;
}
function renderHistory(){
  const body=document.getElementById('historyBody'); body.textContent='';
  const game=loadHistory();
  if(!game){ body.appendChild(node('p','h-note','No finished match yet. Play one and its stats will show up here.')); return; }

  const mode={normal:'Normal',complex:'Complex',hard:'Hard'}[game.mode]||game.mode;
  body.appendChild(node('p','h-note',new Date(game.when).toLocaleString()+' · '+(game.puzzles?'Puzzles, ':'')+mode+' · '+game.score[0]+'–'+game.score[1]));
  body.appendChild(node('p','h-note','Times are average solve times. Only the player who wins a round gets a time.'
    +(game.vsCPU?' CPU times are simulated.':'')));

  body.appendChild(node('h3',null,'Overall'));
  body.appendChild(statCard('All categories',game.rounds,game));
  body.appendChild(node('h3',null,'By category'));
  [...new Set(game.rounds.map(r=>r.cat))].sort().forEach(cat=>
    body.appendChild(statCard(cat,game.rounds.filter(r=>r.cat===cat),game)));

  body.appendChild(node('h3',null,'Every question'));
  game.rounds.forEach((r,i)=>{
    const card=node('div','h-card');
    card.appendChild(node('div','h-title',(i+1)+'. '+r.cat));
    const q=node('div','h-q'+(r.word?' word':''));
    if(r.word){ q.dir='rtl'; q.textContent=r.symbol; } else { q.dir='ltr'; setMath(q,r.symbol); }
    card.appendChild(q);
    const a=node('div','h-a'); a.dir='ltr'; setMath(a,r.word ? r.result : r.result.replace(r.symbol,'').replace(/^ = /,'= '));
    card.appendChild(a);
    if(r.rule) card.appendChild(node('div','h-sub','Rule: '+r.rule));
    card.appendChild(node('div','h-who '+(r.winner?'p'+r.winner:'none'),
      r.winner ? game.names[r.winner-1]+' solved it in '+secs(r.ms) : 'Not solved'));
    [1,2].forEach(p=>{
      if(r['wrong'+p].length) card.appendChild(node('div','h-sub',game.names[p-1]+' wrong at '+r['wrong'+p].map(secs).join(', ')));
    });
    body.appendChild(card);
  });
}

let historyFrom='title';
function openHistory(from){
  historyFrom=from; renderHistory(); show('history');
  document.getElementById('historyScreen').scrollTop=0;
}
document.getElementById('historyBtn').addEventListener('click',()=>openHistory('title'));
document.getElementById('finStatsBtn').addEventListener('click',()=>openHistory('final'));
document.getElementById('historyBack').addEventListener('click',()=>show(historyFrom));
