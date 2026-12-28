function tap(player, choice, btn, isCpu){
  if(!G.roundActive || G.roundOver) return;
  if(isFrozen(player)) return; // frozen — no taps register
  if(player===1 && G.vsCPU && !isCpu) return; // P1's side is CPU-controlled — ignore stray human taps

  if (localStorage.getItem('killerduel_seen_hint')!=='1'){
    localStorage.setItem('killerduel_seen_hint','1');
    document.getElementById('hint1').classList.remove('show');
    document.getElementById('hint2').classList.remove('show');
  }

  const now=performance.now();
  const correct = choice===String(G.puzzle.solution[G.puzzle.target]);

  if(!correct){
    // Freeze scales with how long THIS question normally takes (doubled for a
    // reflex guess); the round's 2nd wrong answer locks the player out.
    const guessN = player===1 ? ++G.roundGuesses1 : ++G.roundGuesses2;
    const lockedNow = guessN>=MAX_GUESSES_PER_ROUND;
    const freezeMs = lockedNow ? 0 : freezeDurationFor(now-G.roundStart);
    if(player===1){ G.wrongTotal1++; if(lockedNow) G.lockedOut1=true; else G.frozenUntil1=now+freezeMs; }
    else { G.wrongTotal2++; if(lockedNow) G.lockedOut2=true; else G.frozenUntil2=now+freezeMs; }
    G.rec['wrong'+player].push(Math.round(now-G.roundStart));
    refreshFreezeVisuals(player);

    btn.classList.add('flash-wrong');
    setTimeout(()=>btn.classList.remove('flash-wrong'),300);
    const card=document.getElementById('stim'+player);
    card.classList.add('wrong'); setTimeout(()=>card.classList.remove('wrong'),300);
    const ov=document.getElementById('penO'+player);
    ov.classList.add('show'); setTimeout(()=>ov.classList.remove('show'),200);
    sndWrong();
    particles(btn,false);
    if(G.lockedOut1 && G.lockedOut2) endRoundNoPoint();   // nobody can answer any more
    return;
  }

  // ── CORRECT — this player takes the round's point, round ends now ──
  const rt=now-G.roundStart;
  G.roundOver=true;
  G.roundActive=false;
  G.rec.winner=player; G.rec.ms=Math.round(rt);
  if(G.cpuTimer){ clearTimeout(G.cpuTimer); G.cpuTimer=null; }
  document.getElementById('cpuThinking1').classList.remove('show');

  if(player===1){ G.correct1++; G.times1.push(rt); }
  else { G.correct2++; G.times2.push(rt); }

  sndCorrect(player);
  btn.classList.add('flash-correct');
  const card=document.getElementById('stim'+player);
  card.classList.add('correct'); setTimeout(()=>card.classList.remove('correct'),350);
  const flash=document.getElementById('flash'+player);
  flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
  document.getElementById('done'+player).classList.add('show');
  particles(card,true);
  particles(btn,true);

  scheduleRoundEnd(player);
}

// ── ROUND END ─────────────────────────────────────────
function scheduleRoundEnd(winner){
  setTimeout(()=>showRoundResult(winner), 350);
}

// Both players locked out: the round ends with no point for anyone.
function endRoundNoPoint(){
  if(G.roundOver) return;
  G.roundOver=true; G.roundActive=false;
  if(G.cpuTimer){ clearTimeout(G.cpuTimer); G.cpuTimer=null; }
  document.getElementById('cpuThinking1').classList.remove('show');
  scheduleRoundEnd(0);
}
