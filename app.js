'use strict';
(() => {
const one=(sel,root=document)=>root.querySelector(sel);
const all=(sel,root=document)=>[...root.querySelectorAll(sel)];
const motion=matchMedia('(prefers-reduced-motion: no-preference)');
const header=one('.top'), trigger=one('.hamb'), hero=one('.hero'), sticky=one('.sticky-book');
const mobile=matchMedia('(max-width:990px)');
function openNav(state) {
  header.classList.toggle('open',state);
  trigger.setAttribute('aria-expanded',String(state));
  trigger.setAttribute('aria-label',state?'Fermer le menu':'Ouvrir le menu');
  for(const n of all('main,footer,.sticky-book')) n.inert=state;
  if(state) one('#nav a').focus({preventScroll:true});
  else trigger.focus({preventScroll:true});
}
trigger.onclick=()=>openNav(!header.classList.contains('open'));
one('#nav').addEventListener('click',e=>{if(e.target.closest('a')&&mobile.matches)openNav(false)});
document.addEventListener('keydown',e=>{
 if(!header.classList.contains('open'))return;
 if(e.key==='Escape')openNav(false);
 if(e.key==='Tab'){
   let links=all('a,button',header).filter(n=>n.getClientRects().length);
   if(e.shiftKey && document.activeElement===links[0]){e.preventDefault();links.at(-1).focus()}
   else if(!e.shiftKey && document.activeElement===links.at(-1)){e.preventDefault();links[0].focus()}
 }
});
const closeNav=()=>{if(header.classList.contains('open'))openNav(false)};
mobile.addEventListener('change',closeNav);
window.addEventListener('pageshow',closeNav);
const cats=all('.category'),list=one('.categories div');
let lastId, scrollTick=false;
function onScroll(){
 scrollTick=false;
 header.classList.toggle('scrolled',scrollY>24);
 if(hero){
  document.body.classList.toggle('past',one('.actions',hero).getBoundingClientRect().bottom<80);
  if(scrollY<hero.offsetHeight)hero.style.setProperty('--drift',motion.matches?scrollY*.105+'px':'0px');
 }
 if(!cats.length)return;
 let current=cats.filter(n=>n.getBoundingClientRect().top<=header.offsetHeight+list.offsetHeight+70).at(-1)||cats[0];
 if(current.id===lastId)return;
 lastId=current.id;
 for(const a of all('a',list)){
  if(a.hash==='#'+lastId){
    a.setAttribute('aria-current','location');
    list.scrollTo({left:a.offsetLeft-(list.clientWidth-a.offsetWidth)/2,behavior:motion.matches?'smooth':'instant'});
  }else a.removeAttribute('aria-current');
 }
}
onScroll();
function schedule(){if(!scrollTick){scrollTick=true;requestAnimationFrame(onScroll)}}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
if(sticky) new IntersectionObserver(entries=>sticky.classList.toggle('away',entries[0].isIntersecting),{threshold:.05}).observe(one('footer'));
if(motion.matches && 'IntersectionObserver' in window){
 const appear=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){e.target.classList.remove('pending');appear.unobserve(e.target)}
 }),{rootMargin:'100px'});
 all('.reveal').forEach(n=>{if(n.getBoundingClientRect().top>innerHeight){n.classList.add('pending');appear.observe(n)}});
}
function swipe(node,go){
 let p=null;
 node.addEventListener('touchstart',e=>{p=e.touches.length===1?e.touches[0]:null},{passive:true});
 node.addEventListener('touchend',e=>{
   if(!p)return;
   const x=e.changedTouches[0].clientX-p.clientX, y=e.changedTouches[0].clientY-p.clientY;
   if(Math.abs(x)>55 && Math.abs(x)>Math.abs(y)*1.6)go(x<0?1:-1);
   p=null;
 },{passive:true});
}
function pulse(el){el.classList.remove('changed');void el.offsetWidth;el.classList.add('changed')}
if(hero){
 let idx=0;
 const story=one('.story',hero);
 const stories=[story.innerHTML,
  '<p class="eyebrow">Sur pierres volcaniques</p><h1>À la<br><em>braise.</em></h1><p class="lead">Une côte à partager, des frites maison,<br class="wide"> une béarnaise pour la table.</p>',
  '<p class="eyebrow">Le salon de thé</p><h1>La pause<br><em>sucrée.</em></h1><p class="lead">Des virgin mojitos à la menthe fraîche,<br class="wide"> un tiramisu maison à la pistache.</p>'];
 const photos=all('.hero-photo',hero);
 function slide(diff){
  idx=(idx+diff+stories.length)%stories.length;
  if(photos[idx].dataset.src)photos[idx].src=photos[idx].dataset.src;
  hero.dataset.slide=idx;
  story.innerHTML=stories[idx];pulse(story);
  one('.progress b',hero).textContent='0'+(idx+1);
 }
 one('.previous',hero).onclick=()=>slide(-1);
 one('.next',hero).onclick=()=>slide(1);
 swipe(hero,slide);
}
for(const block of all('.cuts')){
 const options=all('[data-cut]',block);
 options.forEach(btn=>btn.onclick=()=>{
   for(const el of options)el.setAttribute('aria-pressed',String(el.dataset.cut===btn.dataset.cut));
   all('.cut-result>div',block).forEach((el,i)=>el.hidden=i!==+btn.dataset.cut);
 });
}
const dialog=one('#viewer');
if(dialog){
 const tiles=all('[data-pic]'), filters=all('[data-filter]');
 let pics=tiles, current=0;
 function show(button){
   current=pics.indexOf(button);
   const original=one('img',button), image=one('img',dialog);
   image.src=original.src;image.alt=original.alt;
   one('figcaption',dialog).textContent=original.alt+' · '+(current+1)+' / '+pics.length;
   if(!dialog.open)dialog.showModal();pulse(image);
 }
 function step(diff){show(pics[(current+diff+pics.length)%pics.length])}
 filters.forEach(f=>f.onclick=()=>{
   filters.forEach(o=>o.setAttribute('aria-pressed',String(o===f)));
   tiles.forEach(b=>b.hidden=f.dataset.filter!=='all'&&b.dataset.group!==f.dataset.filter);
   pics=tiles.filter(b=>!b.hidden);
 });
 tiles.forEach(b=>b.onclick=()=>show(b));
 one('.close',dialog).onclick=()=>dialog.close();
 one('.previous',dialog).onclick=()=>step(-1);one('.next',dialog).onclick=()=>step(1);
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)});
 dialog.addEventListener('click',e=>{if(e.target===one('.view-inner',dialog))dialog.close()});
 swipe(dialog,step);
 const selected=tiles.find(b=>b.dataset.pic===location.hash.slice(1));
 if(selected){show(selected);dialog.addEventListener('close',()=>{selected.focus();try{history.replaceState(null,'',location.pathname)}catch{}},{once:true})}
}
const form=one('#demo');
if(form){
 const date=one('#date'),time=one('#time'),phone=one('#tel'),hint=one('#when'),demo=one('.summary'),days=form.dataset.days.split(',').map(Number);
 const slots=JSON.parse(form.dataset.hours);
 const toMin=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
 const pad=n=>String(n).padStart(2,'0');
 const defaultText=hint.textContent;
 function hours(){
  const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
  const today=now.slice(0,10);
  date.min=today;
  const day=new Date(date.value+'T12:00:00Z').getUTCDay(),old=time.value;
  const blocked=date.value&&(!days.includes(day)||date.value<today);
  time.options.length=1;time.value='';time.setCustomValidity('');
  if(!blocked) for(const [start,end] of slots){
    for(let n=toMin(start);n<toMin(end);n+=15){
     if(date.value===today && n<=toMin(now.slice(-5)))continue;
     const v=pad(Math.floor(n/60))+':'+pad(n%60);
     time.add(new Option(v.replace(':',' h '),v,false,v===old));
    }
  }
  const msg=date.value&&date.value<today?'Veuillez choisir une date à venir.':
   blocked?'Ce service n’est pas proposé en ligne. Pour le dimanche soir, appelez le restaurant.':
   time.options.length<2?'Le dernier horaire de cette journée est passé. Choisissez une autre date.':'';
  date.setCustomValidity(msg);time.disabled=Boolean(msg);
  hint.textContent=msg||defaultText;hint.classList.toggle('alert',Boolean(msg));
 }
 function checkPhone(){
   const value=phone.value.trim().replace(/[\s().-]/g,'');
   phone.setCustomValidity(/^([+]\d{7,15}|0[1-9]\d{8}|00\d{7,15})$/.test(value)?'':'Saisissez un numéro français à 10 chiffres ou un numéro international avec son indicatif.');
 }
 hours();date.addEventListener('input',hours);date.addEventListener('change',hours);phone.addEventListener('input',checkPhone);
 form.addEventListener('submit',e=>{
   e.preventDefault();hours();checkPhone();
   if(!form.reportValidity())return;
   const day=new Date(date.value+'T12:00:00Z').toLocaleDateString('fr-FR',{dateStyle:'full',timeZone:'Europe/Paris'});
   const guests=one('#guests').value;
   one('#recap').textContent=[day+' à '+time.value.replace(':',' h '),guests+(+guests===1?' personne':' personnes'),one('#name').value.trim(),phone.value,one('#email').value.trim(),one('#note').value.trim()].filter(Boolean).join('\n');
   form.hidden=true;demo.hidden=false;demo.focus({preventScroll:true});demo.scrollIntoView({block:'start'});
 });
 one('#change').onclick=()=>{form.hidden=false;demo.hidden=true;one('#recap').textContent='';date.focus({preventScroll:true});form.scrollIntoView({block:'start'})};
 one('[type=submit]',form).disabled=false;
 window.addEventListener('pagehide',()=>{form.reset();phone.setCustomValidity('');one('#recap').textContent='';demo.hidden=true;form.hidden=false;hours()});
}
})();
/* Le navigateur présente ses contrôles de date dans la langue de l'appareil.
   Les messages de saisie restent en français. */
for(const input of document.querySelectorAll('#demo input,#demo select')){
  input.addEventListener('invalid',()=>{
    const v=input.validity;
    if(v.customError)return;
    if(v.valueMissing)input.setCustomValidity('Veuillez renseigner ce champ.');
    else if(v.typeMismatch)input.setCustomValidity('Saisissez une adresse e-mail valide.');
    else if(v.rangeUnderflow||v.stepMismatch||v.badInput)input.setCustomValidity('Indiquez un nombre entier de convives, au moins une personne.');
    else if(v.patternMismatch)input.setCustomValidity('Indiquez votre nom.');
  });
  input.addEventListener('input',()=>input.setCustomValidity(''),true);
}
