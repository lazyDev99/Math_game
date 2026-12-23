function randInt(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }
function gcd(a,b){ a=Math.abs(a); b=Math.abs(b); while(b){ const t=a%b; a=b; b=t; } return a; }
function lcm(a,b){ return a/gcd(a,b)*b; }
function pick(arr){ return arr[randInt(0,arr.length-1)]; }
function shuffle(arr){ for(let i=arr.length-1;i>0;i--){ const j=randInt(0,i); [arr[i],arr[j]]=[arr[j],arr[i]]; } return arr; }
function clamp(v,lo,hi){ return Math.max(lo,Math.min(hi,v)); }
function randNZ(lo,hi){ let v=0; while(v===0) v=randInt(lo,hi); return v; }
