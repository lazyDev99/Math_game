function tap(player, choice, btn, isCpu){
  if(!G.roundActive || G.roundOver) return;
  if(isFrozen(player)) return; // frozen — no taps register
  if(player===1 && G.vsCPU && !isCpu) return; // P1's side is CPU-controlled — ignore stray human taps

  if (localStorage.getItem('calcduel_seen_hint')!=='1'){
    localStorage.setItem('calcduel_seen_hint','1');
    document.getElementById('hint1').classList.remove('show');
    document.getElementById('hint2').classList.remove('show');
  }

  const now=performance.now();
  const correct = choice===G.stimulus.answer;

  if(!correct){
    // Freeze scales with how long THIS question normally takes (doubled for a
    // reflex guess); the round's 2nd wrong answer locks the player out.
    const guessN = player===1 ? ++G.roundGuesses1 : ++G.roundGuesses2;
    const lockedNow = guessN>=MAX_GUESSES_PER_ROUND;
    const freezeMs = lockedNow ? 0 : freezeDurationFor(now-G.roundStart);
    if(player===1){ G.wrongTotal1++; if(lockedNow) G.lockedOut1=true; else G.frozenUntil1=now+freezeMs; }
    else { G.wrongTotal2++; if(lockedNow) G.lockedOut2=true; else G.frozenUntil2=now+freezeMs; }
    refreshFreezeVisuals(player);

    // Blackout mode: a wrong guess blanks out 1-2 digits on THIS player's
    // card (never the other player's) — they now have to recall the
    // number(s) they just saw rather than simply re-reading them. The mask
    // is temporary: it reverts back to the real digits exactly when the
    // freeze thaws, same as a normal "decoy" window.
    if(G.mode==='blackout'){
      if(player===1) G.roundWrong1++; else G.roundWrong2++;
      const rw = player===1 ? G.roundWrong1 : G.roundWrong2;
      const maskCount = Math.min(rw,2);
      const sym=document.getElementById('sSym'+player);
      setMath(sym,maskEquationText(G.stimulus.symbol,maskCount));
      sym.style.fontSize='';
      requestAnimationFrame(fitStimSymbols);

      const rtKey='maskRevertTimer'+player;
      if(G[rtKey]) clearTimeout(G[rtKey]); // a repeat wrong guess extends freeze — reschedule the revert to match
      if(!lockedNow) G[rtKey]=setTimeout(()=>{   // locked out: stays masked until the round ends
        G[rtKey]=null;
        if(G.roundOver) return; // round already moved on — nextRound() will render the real equation fresh
        setMath(sym,G.stimulus.symbol);
        sym.style.fontSize='';
        requestAnimationFrame(fitStimSymbols);
      }, freezeMs);
    }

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
  G.solvedFromMemory = G.isBlackoutRound && G.stimPhase==='hidden';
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
  sndRoundEnd();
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
