function typicalSolveMs(){
  const b = G.stimulus.cpu || estimateHumanPerformance(G.stimulus.symbol);
  return b.timeMs;
}
function freezeDurationFor(elapsedMs){ // elapsedMs = time since the round started
  const typ = typicalSolveMs();
  let ms = clamp(typ*FREEZE_MULT, FREEZE_MIN_MS, FREEZE_MAX_MS);
  if(G.stimulus.word){   // long problems need longer freezes to deter guessing
    ms = clamp(typ*0.75, 15000, 45000);
    return Math.round(elapsedMs < typ*FAST_WRONG_FRAC ? Math.min(ms*FAST_WRONG_MULT,60000) : ms);
  }
  if(elapsedMs < typ*FAST_WRONG_FRAC) ms = Math.min(ms*FAST_WRONG_MULT, FREEZE_HARD_CAP_MS);
  return Math.round(ms);
}
// ── FREEZE HELPERS ────────────────────────────────────
function isFrozen(player){
  if(player===1 ? G.lockedOut1 : G.lockedOut2) return true;   // locked out for the rest of the round
  const until = player===1 ? G.frozenUntil1 : G.frozenUntil2;
  return performance.now() < until;
}

// Applies/removes the visual freeze state on a player's half and (re)starts
// its own countdown display. Safe to call anytime, e.g. at the top of a
// fresh round, to reflect a freeze that carried over from a previous round.
// The player can still fully see and think about the problem while frozen —
// only tapping is disabled.
function refreshFreezeVisuals(player){
  const iv = player===1 ? 'freezeIv1' : 'freezeIv2';
  if(G[iv]){ clearInterval(G[iv]); G[iv]=null; }

  const row=document.getElementById('btns'+player);
  const wrap=row.closest('.answer-row-wrap');
  const overlay=document.getElementById('freezeOv'+player);
  const label=document.getElementById('freezeSec'+player);

  const ic=overlay.querySelector('.freeze-ic'), lab=overlay.querySelector('.freeze-label');
  const tick=()=>{
    const locked = player===1 ? G.lockedOut1 : G.lockedOut2;
    if(locked){
      overlay.classList.add('show'); wrap.classList.add('frozen'); row.style.pointerEvents='none';
      ic.textContent='🔒'; label.textContent='🚫'; lab.textContent='خارج الجولة';
      return;
    }
    ic.textContent='❄️'; lab.textContent='مجمّد';
    const until = player===1 ? G.frozenUntil1 : G.frozenUntil2;
    const remain = until - performance.now();
    if(remain<=0){
      overlay.classList.remove('show');
      wrap.classList.remove('frozen');
      row.style.pointerEvents='';
      clearInterval(G[iv]); G[iv]=null;
      return;
    }
    overlay.classList.add('show');
    wrap.classList.add('frozen');
    row.style.pointerEvents='none';
    label.textContent=(remain/1000).toFixed(1)+' ث';
  };
  tick();
  G[iv]=setInterval(tick,100);
}
