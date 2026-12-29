// ── HISTORY: only the last finished match is kept ──
const HISTORY_KEY='killerduel_last_game';

function saveHistory(){
  const game={ v:2, when:Date.now(), mode:G.mode, names:G.p.map(x=>x.name), vsCPU:G.vsCPU, winner:G.winner, total:G.total,
    wrong:G.p.map(x=>x.wrong), times:G.p.map(x=>x.done), set:G.set };
  try{ localStorage.setItem(HISTORY_KEY,JSON.stringify(game)); }catch(e){}
}
function loadHistory(){
  try{ return JSON.parse(localStorage.getItem(HISTORY_KEY)); }catch(e){ return null; }
}

const secs=ms=>ms==null?'—':clockText(ms);
function node(tag,cls,text){
  const e=document.createElement(tag);
  if(cls) e.className=cls;
  if(text!=null) e.textContent=text;
  return e;
}
function renderHistory(){
  const body=document.getElementById('historyBody'); body.textContent='';
  const game=loadHistory();
  if(!game || game.v!==2){ body.appendChild(node('p','h-note','No finished match yet. Play one and its stats will show up here.')); return; }
  const mode={normal:'Normal, 4×4',complex:'Complex, 6×6',hard:'Hard, 6×6'}[game.mode];
  body.appendChild(node('p','h-note',new Date(game.when).toLocaleString()+' · '+mode));
  body.appendChild(node('p','h-note',game.names[game.winner-1]+' won in '+clockText(game.total)+(game.vsCPU?'. CPU times are simulated.':'.')));

  body.appendChild(node('h3',null,'Overall'));
  const card=node('div','h-card');
  [0,1].forEach(p=>{
    const done=game.times[p], row=node('div','h-row');
    row.appendChild(node('span','h-name p'+(p+1),game.names[p]));
    row.appendChild(node('span','h-avg',done.length ? secs(done.reduce((a,d)=>a+d.ms,0)/done.length) : '—'));
    row.appendChild(node('span','h-sub',done.length+' solved · '+game.wrong[p]+' wrong'));
    card.appendChild(row);
  });
  body.appendChild(card);

  body.appendChild(node('h3',null,'Every puzzle'));
  game.set.forEach((pz,id)=>{
    const c=node('div','h-card');
    c.appendChild(node('div','h-title','Puzzle '+(id+1)));
    const q=node('div','h-board'); c.appendChild(q); drawBoard(q,pz,{solved:true});
    [0,1].forEach(p=>{
      const d=game.times[p].find(x=>x.id===id);
      c.appendChild(node('div','h-who p'+(p+1),game.names[p]+': '+(d?secs(d.ms):'not finished')));
    });
    body.appendChild(c);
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
