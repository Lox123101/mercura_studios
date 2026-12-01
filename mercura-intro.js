/* Letter-only intro: two seconds including the final dissolve. */
(()=>{
  const overlay=document.querySelector('#preload');if(!overlay)return;
  const started=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const later=(fn,at)=>setTimeout(fn,Math.max(0,at-(performance.now()-started)));
  later(()=>overlay.classList.add('done'),2000-(reduced?120:380));
  later(()=>overlay.remove(),2000);
})();
