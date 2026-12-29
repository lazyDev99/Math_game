// ── BACK GESTURE ─────────────────────────────────────
// Phones send "back" (swipe or button) to the browser's history. While a game
// is anywhere but its title screen we keep one spare history entry, so "back"
// steps inside the game instead of leaving it.
// backAction() returns what "back" should do, or null on the title screen.
function initNav(backAction){
  let armed=!!(history.state && history.state.trap), skip=false;
  function sync(){
    if(skip) return;
    const need=!!backAction();
    if(need && !armed){ history.pushState({trap:1},''); armed=true; }
    else if(!need && armed){ armed=false; skip=true; history.back(); }
  }
  addEventListener('popstate',()=>{
    if(skip){ skip=false; sync(); return; }
    armed=false;
    const act=backAction();
    if(act){ act(); sync(); } else history.back();
  });
  const later=()=>setTimeout(sync,0);
  addEventListener('click',later,true);
  addEventListener('pointerup',later,true);
  new MutationObserver(later).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});

  // The arrow on the title screen returns to the main menu without stacking pages.
  const home=document.querySelector('a.home-link');
  if(home) home.addEventListener('click',e=>{
    const hub=new URL(home.href).pathname.replace(/index\.html$/,'');
    let from=''; try{ from=new URL(document.referrer).pathname.replace(/index\.html$/,''); }catch(err){}
    if(from===hub && history.length>1){ e.preventDefault(); history.back(); }
  });
}
// Restart and quit need a second tap, so one stray touch can't end a match.
function confirmTap(btn,action){
  const label=btn.textContent; let armedAt=0, timer=null;
  const reset=()=>{ armedAt=0; clearTimeout(timer); btn.textContent=label; btn.classList.remove('confirm'); };
  btn.addEventListener('click',()=>{
    const now=performance.now();
    if(!armedAt){ armedAt=now; btn.textContent='Tap again to '+label.toLowerCase(); btn.classList.add('confirm'); timer=setTimeout(reset,3000); return; }
    if(now-armedAt<400) return;       // a double tap is not a confirmation
    reset(); action();
  });
  return reset;
}
