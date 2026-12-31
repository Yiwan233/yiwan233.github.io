// Retain the original article URL. A reader can retry an image without reloading the page.
(()=>{
  function unavailable(img) {
    if(!(img instanceof HTMLImageElement) || !img.matches('article img') ||
      img.naturalWidth || !img.complete || img.hidden || !img.isConnected) return;
    const retry=document.createElement('button');
    retry.type='button';
    retry.className='retry-figure';
    const zh=document.documentElement.lang.startsWith('zh');
    retry.textContent=(img.alt?img.alt+' · ':'')+(zh?'图片未能加载，点此重试':'Image unavailable. Retry');
    img.hidden=true;
    img.after(retry);
    retry.onclick=()=>{
      retry.remove();img.hidden=false;
      img.src=img.getAttribute('src');
    };
  }
  window.addEventListener('error',e=>{
    if(e.target instanceof HTMLImageElement)setTimeout(()=>unavailable(e.target),200);
  },true);
  window.addEventListener('load',()=>setTimeout(()=>document.querySelectorAll('article img').forEach(unavailable),500));
})();

// Motion enhancement is optional. The server-rendered artwork remains the fallback.
import('/folio/motion.js').catch(()=>{});

{
  // This handler must be registered in the head, before first paint of the destination.
  addEventListener('pagereveal',e=>{
    const v=e.viewTransition;
    const dir=sessionStorage.getItem('paperDirection');
    sessionStorage.removeItem('paperDirection');
    if(!v)return; v.ready.catch(()=>{});
    if(!dir||matchMedia('(prefers-reduced-motion: reduce)').matches){v.skipTransition();return}
    const root=document.documentElement;
    root.dataset.turn='leaf';
    root.toggleAttribute('data-reverse',dir==='back');
    v.finished.finally(()=>{
      if(root.dataset.turn!=='leaf')return;
      delete root.dataset.turn;root.removeAttribute('data-reverse');
    });
  });
  import('/folio/chapters.js');
}
