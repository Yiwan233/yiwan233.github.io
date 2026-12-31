import posts from './posts.js';
const root=document.documentElement;
const zh=()=>root.lang.startsWith('zh');
const contents=['about','news','publications','more','awards','blog','gallery','contact'];
const questions={
  'pub-luo2026forcesafety':[
    'How can geometry limit the contact force of a robotic ultrasound probe?',
    '怎样把超声探头的接触力限制，转化为机器人运动的几何约束？'],
  'pub-fan2026deephedging':[
    'In a rough volatility model, which part of the hedge does a neural network actually need to learn?',
    '在粗糙波动率模型中，对冲策略的哪一部分需要神经网络来学？']
};
const make=(tag,cls,text)=>{
  const el=document.createElement(tag);el.className=cls;
  if(text)el.textContent=text;
  return el;
};
const fmt=i=>String(i).padStart(2,'0');
function enrich(){
  const cn=zh(),lang=cn?'zh':'en',list=posts[lang];
  const target=location.hash&&document.getElementById(location.hash.slice(1));
  const top=target?.getBoundingClientRect?.().top;
  const restoring=target&&top>-4&&top<155&&!document.querySelector('#about .page-end');
  for(const [i,key] of contents.entries()){
    const section=document.getElementById(key);
    if(!section)continue;
    const end=section.querySelector(':scope > .page-end');
    if(end?.lang===lang)continue;
    end?.remove();
    const next=contents[i+1]||'top';
    const heading=document.querySelector('#'+next+' :is(h1,h2).text-2xl');
    const tail=make('div','page-end');
    tail.lang=lang;
    const count=make('span','ordinal',fmt(i+1)+' / '+fmt(contents.length));
    const link=make('a','chapter-link');link.href='/#'+next;
    const label=next==='top'?(cn?'回到首页':'Back to top'):heading?.textContent||next;
    if(next!=='top')link.append(make('small','',cn?'下一章':'Next'));
    link.append(make('span','',label));
    const arrow=document.createElementNS('http://www.w3.org/2000/svg','svg');
    arrow.setAttribute('viewBox','0 0 32 16');arrow.setAttribute('aria-hidden','true');
    const line=document.createElementNS(arrow.namespaceURI,'path');
    line.setAttribute('d',next==='top'?'M16 15V1m-6 6 6-6 6 6':'M1 8h29m-7-6 7 6-7 6');
    arrow.append(line);link.append(arrow);
    const track=make('span','chapter-track');
    track.setAttribute('aria-hidden','true');
    tail.append(count,track,link);section.append(tail);
  }
  for(const [i,id] of Object.keys(questions).entries()){
    const title=document.querySelector('#'+id+' h3');
    if(!title)continue;
    const prev=title.parentNode.querySelector('.paper-question');
    if(prev?.lang===lang)continue;
    const line=make('div','paper-question');line.lang=lang;
    line.append(make('span','','Q'+fmt(i+1)),document.createTextNode(questions[id][Number(cn)]));
    prev?.remove();title.before(line);
  }
  for(const item of list){
    const h=document.querySelector('#post-'+item.slug+' h3');if(!h)continue;
    const box=h.parentElement;
    if(box.querySelector('.folio-summary')?.lang===lang)continue;
    box.querySelectorAll('time,.folio-summary').forEach(e=>e.remove());
    const stamp=make('time','',item.date);stamp.dateTime=item.date;
    const summary=make('p','folio-summary',item.summary);summary.lang=lang;
    h.before(stamp);h.after(summary);
  }
  if(restoring)scrollBy({top:target.getBoundingClientRect().top-top,behavior:'instant'});
  const article=document.querySelector('main article');
  const index=list.findIndex(item=>location.pathname==='/blog/'+item.slug+'/');
  if(article&&index!==-1){
    const links=article.querySelector('.more-reading');
    if(links?.lang===lang&&links.dataset.slug===list[index].slug)return;
    links?.remove();
    const pager=make('div','more-reading');pager.lang=lang;pager.dataset.slug=list[index].slug;
    pager.setAttribute('role','navigation');pager.setAttribute('aria-label',cn?'文章翻页':'Article navigation');
    for(const delta of [-1,1]){
      const item=list[index+delta];
      const a=make('a','');a.href=item?'/blog/'+item.slug+'/':'/#blog';
      a.rel=delta===1?'next':'prev';
      const direction=delta===1?(cn?'下一篇 →':'Next →'):(cn?'← 上一篇':'← Previous');
      a.append(make('small','',direction),make('span','',item?.title||(cn?'全部文章':'All posts')));
      pager.append(a);
    }
    article.append(pager);
  }
}
let queued=false;
const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;enrich()})}};
const start=()=>{
  // Wait for the app's mounted controls before enhancing any server-rendered children.
  if(!document.querySelector('nav button[title]')){
    const ready=new MutationObserver(()=>{
      if(document.querySelector('nav button[title]')){ready.disconnect();schedule();start()}
    });
    ready.observe(document.body,{subtree:true,childList:true});
    return;
  }
  new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
  new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['lang']});
  enrich();
};
if(document.readyState==='loading')addEventListener('DOMContentLoaded',start,{once:true});else start();

// Let the site router commit before revealing the new page. Do not take over wheel or touch scrolling.
let running=null,replaying=false;
const canTurn=()=>root.dataset.folioMotion==='lake'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.hidden;
const tick=()=>new Promise(resolve=>setTimeout(resolve,12));
function prepare(type,back){
  root.dataset.turn=type;root.toggleAttribute('data-reverse',back);
  if(!document.querySelector('.paper-edge'))document.body.append(make('div','paper-edge'));
}
function finish(v){
  if(v!==running)return;
  delete root.dataset.turn;root.removeAttribute('data-reverse');running=null;
}
function chapter(id){
  const selected=id==='top'?0:contents.indexOf(id==='part-story'?'more':id);
  const current=document.querySelector('nav a[data-nav-href][aria-current]')?.hash?.slice(1);
  return selected<contents.indexOf(current);
}
function turn(commit,type,back){
  if(!canTurn()||!document.startViewTransition){commit();return}
  running?.skipTransition();
  prepare(type,back);
  const view=document.startViewTransition(async()=>{
    await commit();await tick();enrich();await tick();
    if(type==='article'&&location.pathname==='/'&&location.hash){
      const hashTarget=document.getElementById(location.hash.slice(1));
      if(hashTarget)hashTarget.scrollIntoView({behavior:'instant',block:'start'});
    }
  });
  running=view;
  view.ready.catch(()=>{});
  view.finished.then(()=>finish(view),()=>finish(view));
}
const settled=async path=>{
  const limit=performance.now()+270;
  while(location.pathname!==path&&performance.now()<limit)await tick();
};
window.addEventListener('click',e=>{
  if(!canTurn()||replaying||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest('a[href]');
  if(!a||a.origin!==location.origin||a.target==='_blank'||a.hasAttribute('download'))return;
  const id=a.hash.slice(1);
  const home=location.pathname==='/'&&a.pathname==='/'&&id&&document.getElementById(id);
  const route=a.pathname!==location.pathname;
  if(!home&&!route)return;
  const back=home?chapter(id):a.rel==='prev'||a.pathname==='/';
  // Pager links use normal cross-document navigation, including modified clicks.
  if(a.closest('.more-reading')){sessionStorage.setItem('paperDirection',back?'back':'forward');return}
  e.preventDefault();e.stopImmediatePropagation();
  turn(async()=>{
    replaying=true;
    try{a.click()}finally{replaying=false}
    if(route)await settled(a.pathname);
  },home?'chapter':'article',back);
},true);
window.addEventListener('pageJump',e=>{
  const {id,apply}=e.detail;
  if(!canTurn()||!document.startViewTransition)return;
  e.preventDefault();
  turn(apply,'chapter',chapter(id));
});
function pageSwap(e){
  const v=e.viewTransition;
  if(!v)return; v.ready.catch(()=>{});
  const direction=sessionStorage.getItem('paperDirection');
  if(!direction||matchMedia('(prefers-reduced-motion: reduce)').matches){v.skipTransition();return}

  prepare('article',direction==='back');
  running=v;v.finished.then(()=>finish(v),()=>finish(v));
}
addEventListener('pageswap',pageSwap);

new MutationObserver(()=>{
  if(!canTurn())running?.skipTransition();
}).observe(root,{attributes:true,attributeFilter:['data-folio-motion']});
