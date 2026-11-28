const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');
const poster = document.querySelector('.poster');
const cards = [...document.querySelectorAll('.plate')];
const originPhoto = document.querySelector('.storyphoto');
const gallery = document.querySelector('.gallery');
const prints = [...gallery.querySelectorAll('.artprint')];
const clamp = (value,min,max) => Math.max(min,Math.min(max,value));
let queued = false;
function paintScroll() {
  queued = false;
  const vh = innerHeight;
  document.body.style.setProperty('--progress', scrollY / Math.max(1,document.documentElement.scrollHeight-vh));
  if (prefersStill.matches) return;
  const cover = clamp(scrollY / vh,0,1);
  poster.style.setProperty('--name-x', -cover*innerWidth*.19+'px');
  poster.style.setProperty('--person-x', cover*innerWidth*.085+'px');
  poster.style.setProperty('--person-y', -cover*vh*.085+'px');
  poster.style.setProperty('--person-r', cover*6+'deg');
  poster.style.setProperty('--sun-size', 1+cover*.85);
  poster.style.setProperty('--sun-y', cover*60+'px');
  const walk = clamp(1-originPhoto.getBoundingClientRect().top/vh,0,1.5);
  originPhoto.style.setProperty('--walk', (1-walk)*35+'px');
  originPhoto.style.setProperty('--tilt', (walk-.5)*9+'deg');
  cards.forEach((card,index) => {
    const next = cards[index+1];
    const covered = next ? clamp(1-next.getBoundingClientRect().top/vh,0,1) : 0;
    card.style.setProperty('--plate-scale',1-covered*.045);
    card.style.setProperty('--window-r',clamp(card.getBoundingClientRect().top/vh,-1,1)*3+'deg');
  });
  const galleryPos = clamp(gallery.getBoundingClientRect().top/vh,-1,1);
  prints.forEach((item,index)=>item.style.setProperty('--art-lift',galleryPos*(index%2?15:-15)+'px'));
}
function queuePaint(){if(!queued){queued=true;requestAnimationFrame(paintScroll)}}
addEventListener('scroll',queuePaint,{passive:true});addEventListener('resize',queuePaint);paintScroll();
const buttons = [...document.querySelectorAll('[data-stage]')];
const stages = [...document.querySelectorAll('.stage')];
function setStage(index){
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  stages.forEach((stage,i)=>stage.hidden=i!==index);
}
buttons.forEach((button,index)=>button.addEventListener('click',()=>setStage(index)));setStage(0);
const dialog = document.querySelector('dialog');
const photo = dialog.querySelector('img');
const caption = dialog.querySelector('b');
let activePrint = 0;
function showPrint(index){
  activePrint=(index+prints.length)%prints.length;
  const print=prints[activePrint];
  photo.src=print.href;photo.alt=print.querySelector('img').alt;
  caption.textContent=print.querySelector('span').textContent;
}
prints.forEach((print,index)=>print.addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();showPrint(index);dialog.showModal();
}));
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.querySelectorAll('[data-dir]').forEach(button=>button.addEventListener('click',()=>showPrint(activePrint+Number(button.dataset.dir))));
dialog.addEventListener('keydown',event=>{
  if(event.key==='ArrowLeft')showPrint(activePrint-1);
  if(event.key==='ArrowRight')showPrint(activePrint+1);
});
