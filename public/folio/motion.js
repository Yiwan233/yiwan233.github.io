const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const pi=Math.PI,tau=pi*2,{sin,cos}=Math;
const W=600,H=138;
let mounted,ctx,visible=false,enabled=false,paused=false,raf=0,last=0,time=0;
let ink,dark;
const pointer={x:0,y:0,strength:0,inside:false};
let ripple=null;
const hills=new Image();
hills.src='/folio/ridges.svg';
function ellipse(x,y,rx,ry,color,alpha=1,fill=true,rotation=0) {
  ctx.globalAlpha=alpha;
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,rotation,0,tau);
  if(fill){ctx.fillStyle=color;ctx.fill()}else{ctx.strokeStyle=color;ctx.stroke()}
}
const boat=new Path2D('M-18 0 Q-3 3 18 0 L11 4 H-13 Z M-1 -37 Q-6 -18 -15 -4 L-1 -6 Z M1 -29 Q6 -16 15 -3 L1 -5 Z');
function sail(t) {
  const sun=dark?'#efb780':'#d36e4e',accent=dark?'#a9d5c9':'#164b45';
  const sunY=43+6*cos(t*.24);
  const haze=ctx.createRadialGradient(315,sunY,12,315,sunY,70);
  haze.addColorStop(0,dark?'#ffbd8140':'#efb07942');haze.addColorStop(1,dark?'#ffbd8100':'#efb07900');
  ctx.fillStyle=haze;ctx.fillRect(240,0,150,110);ellipse(315,sunY,22,22,sun,.86);
  ctx.save();if(dark)ctx.filter='brightness(1.5) saturate(.68)';
  ctx.drawImage(hills,0,0,W,H);ctx.restore();
  // Wind-driven bands of ripples, warm beneath the sun.
  for(let k=0;k<153;k++){
    const u=(k*.61803399)%1;
    const x=58+524*u+5*sin(1.18*t+k),z=((k*79)%157)/157;
    const y=104+24*z*z+sin(k+1.9*t)*.85;
    const bright=Math.abs(x-310)<10+z*23;
    ellipse(x,y,(1+8*(1+sin(1.39*t+k)))*(1.1-z*.48),.68,bright?sun:ink,
      (.29+.13*cos(k+t*1.67))*(bright?1.7:1)*Math.min(1,u*6,(1-u)*6));
  }
  // Long crossing with a short fade at the edge, near-surface reflection and wake.
  const u=(t/42+.41)%1, bx=72+468*u,by=113+1.1*sin(2*t);
  const alpha=Math.min(1,u*10,(1-u)*10);
  ctx.save();ctx.translate(bx,by);ctx.rotate(.043*sin(2*t+.8));
  ctx.globalAlpha=alpha;ctx.fillStyle=accent;ctx.fill(boat);
  for(let n=0;n<5;n++){
    ellipse(3*sin(t*1.6+n),7+3.4*n,Math.max(1,12-2*n+2*sin(n+t*3)),.87,accent,alpha*(.44-.075*n));
    ellipse(-18-9*n,2+1.75*n,6+5*cos(n+t*2),.78,ink,alpha*(.55-.11*n),true,-.12);
  }
  ctx.restore();
  // Birds glide in formation with independently articulated wings.
  ctx.strokeStyle=accent;ctx.lineWidth=2;ctx.lineCap='round';
  for(const [i,x0,y0,size] of [[0,0,0,1],[1,34,-10,.77],[2,-26,11,.69]]){
    const q=(.23+t/27)%1,x=q*650-25+x0,y=39+y0+7*sin(.57*t+i*.67)-8*sin(q*pi);
    const flap=-5+6*sin(t*4.2+i)*Math.pow(.5+.5*cos(t*1.3+i),2);
    ctx.globalAlpha=Math.min(1,Math.max(0,x/90),Math.max(0,(600-x)/60));
    ctx.beginPath();ctx.moveTo(x-12*size,y+flap*size);
    ctx.quadraticCurveTo(x-4*size,y+(flap-1.5)*size,x,y);
    ctx.quadraticCurveTo(x+4*size,y+(flap-3)*size,x+11*size,y+(flap-2)*size);ctx.stroke();
  }
  if(ripple) {
    for(let i=0;i<3;i++){
      const f=(t-ripple.t-i*.21)/1.48;
      if(f>0&&f<1)ellipse(ripple.x,117,63*f,12*f,ink,.65*(1-f),false);
    }
  }
}
function frame(now){
  raf=0;
  if(!enabled||!visible||document.hidden||!mounted?.isConnected)return;
  if(last&&now-last<30){raf=requestAnimationFrame(frame);return}
  const dt=last?Math.min((now-last)/1000,.07):0;
  last=now;
  if(!paused)time+=dt;
  if(ripple&&time-ripple.t>2.1)ripple=null;
  pointer.strength+=((pointer.inside?1:0)-pointer.strength)*Math.min(1,dt*5);
  if(hills.naturalWidth){
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,mounted.width,mounted.height);
    ctx.setTransform(mounted.width/W,0,0,mounted.height/H,0,0);ctx.globalAlpha=1;
    sail(time);
    if(!mounted.hasAttribute('data-painted')) mounted.setAttribute('data-painted','');
  }
  if(!paused)raf=requestAnimationFrame(frame);
}
function run(){if(!raf&&enabled&&visible&&!document.hidden){last=0;raf=requestAnimationFrame(frame)}}
const watch=new IntersectionObserver(entries=>{
  for(const row of entries)if(row.target===mounted){visible=row.isIntersecting;if(visible)run()}
});
function colors(){ink=getComputedStyle(root).getPropertyValue('--accent').trim();dark=root.classList.contains('dark');run()}
function mount(){
  const title=document.querySelector('#part-about h2');
  if(mounted?.isConnected&&title===mounted.parentNode)return;
  if(mounted){watch.unobserve(mounted);mounted.remove();mounted=null;visible=false}
  if(!enabled||!title)return;
  mounted=document.createElement('canvas');
  mounted.width=W*2;mounted.height=H*2;
  mounted.className='folio-scene lake';
  mounted.style.objectFit='contain';
  mounted.style.objectPosition='right center';
  mounted.tabIndex=0;mounted.setAttribute('role','button');
  const zh=root.lang.startsWith('zh');
  function label(){
    const l=paused?(zh?'继续播放插画':'Resume illustration'):(zh?'暂停插画':'Pause illustration');
    mounted.title=l;mounted.setAttribute('aria-label',l);
  }
  function toggle(){paused=!paused;label();run()}
  function point(e){
    const rect=mounted.getBoundingClientRect(),s=Math.min(rect.width/W,rect.height/H);
    pointer.x=(e.clientX-rect.left-(rect.width-W*s))/s;
    pointer.y=Math.min(H,Math.max(0,(e.clientY-rect.top-(rect.height-H*s)/2)/s));
  }
  mounted.onpointermove=e=>{point(e);pointer.inside=true};
  mounted.onpointerenter=e=>{point(e);pointer.inside=true;ripple={x:pointer.x,t:time}};
  mounted.onpointerleave=()=>pointer.inside=false;
  mounted.onclick=toggle;
  mounted.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();toggle()}};
  label();ctx=mounted.getContext('2d');if(!ctx)return;
  title.appendChild(mounted);watch.observe(mounted);colors();
}

const animated=new Set();
let seen=new WeakSet();
const reveal=new IntersectionObserver(rows=>{
  if(!enabled)return;
  let index=0;
  for(const r of rows){
    if(!r.isIntersecting||seen.has(r.target))continue;
    const el=r.target;
    seen.add(el);reveal.unobserve(el);
    // Animate content inside the measured scroll anchors, never the anchors themselves.
    const a=el.animate([
      {opacity:.44,translate:'0 16px'},
      {opacity:1,translate:'0 0'}
    ],{duration:720,delay:Math.min(5,index++)*58,easing:'cubic-bezier(.2,.72,.2,1)',fill:'backwards'});
    animated.add(a);a.onfinish=a.oncancel=()=>animated.delete(a);
  }
},{rootMargin:'0px 0px -3% 0px'});
function refresh(){
  mount();
  if(!enabled)return;
  // The journal follows the viewport in CSS. Avoid layering a one-shot entrance over it.
  const intro='.profile-avatar,.profile-heading,#part-about .flow-root';
  const targets=CSS.supports('animation-timeline: view()') ? intro :
    intro+',#part-news [id^=news-]>p,main section[id] h2.text-2xl:not(#part-about h2),[id^=pub-]>.flex,[id^=post-]>a,[id^=photo-]>a,article header,article .prose-neutral';
  for(const el of document.querySelectorAll(targets))if(!seen.has(el))reveal.observe(el);
}
let progressId=0;
function progress(){
  progressId=0;
  if(!enabled)return;
  const max=root.scrollHeight-innerHeight;
  const value=max?Math.min(1,Math.max(0,scrollY/max)):0;
  root.style.setProperty('--read-frac',value.toFixed(5));
}
function update(enabledNow){
  if(enabledNow===enabled)return;
  const start=enabledNow&&!enabled;
  enabled=enabledNow;
  if(!enabled){
    cancelAnimationFrame(raf);raf=0;reveal.disconnect();
    for(const a of animated)a.cancel();
  }
  if(enabled){
    root.dataset.folioMotion='lake';
    if(start){time=0;paused=false;seen=new WeakSet()}
    refresh();progress();run();
  }else{
    delete root.dataset.folioMotion;root.style.removeProperty('--read-frac');
    watch.disconnect();mounted?.remove();mounted=null;visible=false;
  }
}
let queued=0;
function init(){
  new MutationObserver(()=>{
    if(!queued)queued=requestAnimationFrame(()=>{queued=0;refresh()})
  }).observe(document.body,{subtree:true,childList:true});
  new MutationObserver(colors).observe(root,{attributes:true,attributeFilter:['class','data-theme']});
  document.addEventListener('visibilitychange',run);
  addEventListener('scroll',()=>{if(enabled&&!progressId)progressId=requestAnimationFrame(progress)},{passive:true});
  addEventListener('resize',progress);
  const setting=new URLSearchParams(location.search).get('motion');
  const sync=()=>update(setting==='on'||(setting!=='off'&&!reduced.matches));
  sync();reduced.addEventListener('change',sync);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
