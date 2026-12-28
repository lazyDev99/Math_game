function freezeDurationFor(elapsedMs){
  const T=TIMING[G.mode];
  const guess=elapsedMs < T.typical*1000*FAST_WRONG_FRAC;
  return Math.round(T.freeze*1000*(guess?FAST_WRONG_MULT:1));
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

  const lab=overlay.querySelector('.freeze-label');
  const tick=()=>{
    const locked = player===1 ? G.lockedOut1 : G.lockedOut2;
    if(locked){
      overlay.classList.add('show'); wrap.classList.add('frozen'); row.style.pointerEvents='none';
      label.textContent='OUT'; lab.textContent='Locked out';
      return;
    }
    lab.textContent='Frozen';
    const until = player===1 ? G.frozenUntil1 : G.frozenUntil2;
    const remain = until - performance.now();
    if(remain<=0){
      if(overlay.classList.contains('show') && G.roundActive) sndThaw();
      overlay.classList.remove('show');
      wrap.classList.remove('frozen');
      row.style.pointerEvents='';
      clearInterval(G[iv]); G[iv]=null;
      return;
    }
    overlay.classList.add('show');
    wrap.classList.add('frozen');
    row.style.pointerEvents='none';
    label.textContent=(remain/1000).toFixed(1)+'s';
  };
  tick();
  G[iv]=setInterval(tick,100);
}
