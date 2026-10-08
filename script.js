const motionAvailable = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
document.querySelectorAll('.design-notes').forEach(detail => detail.addEventListener('toggle', () => {
  if (motionAvailable) ScrollTrigger.refresh();
}));
const filterButtons = [...document.querySelectorAll('[data-filter]')];
const workCategories = [...document.querySelectorAll('[data-work-category]')];
function filterWork(category) {
  filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
  workCategories.forEach(group => { group.hidden = category !== 'all' && group.dataset.workCategory !== category; });
  const count = workCategories.filter(group => !group.hidden).reduce((sum, group) => sum + (group.dataset.workCategory === 'internship' ? 8 : group.querySelectorAll('.project').length), 0);
  const label = {all:'전체',internship:'실무',personal:'개인',team:'팀'}[category];
  const groupingNote = category === 'all' || category === 'internship' ? ' · 실무 8개는 2개 기업 포트폴리오로 묶어 소개합니다.' : '';
  document.querySelector('#filter-status').textContent = label + ' 프로젝트 ' + count + '개' + groupingNote;
  requestAnimationFrame(() => { if (motionAvailable) ScrollTrigger.refresh(); });
}
filterButtons.forEach(button => button.addEventListener('click', () => filterWork(button.dataset.filter)));
function revealHashCategory() {
  const target = ['internship-work','personal-work','team-work'].find(id => location.hash === '#' + id);
  if (target) filterWork(target.split('-')[0]);
}
addEventListener('hashchange', revealHashCategory);
revealHashCategory();
document.querySelector('#copy-email')?.addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  try { await navigator.clipboard.writeText('leejinho970715@gmail.com'); status.textContent = '이메일 주소를 복사했습니다.'; }
  catch { status.textContent = '복사하지 못했습니다. 표시된 이메일 주소를 직접 복사해주세요.'; }
});
if(motionAvailable) gsap.registerPlugin(ScrollTrigger);
let smoothScroll;
addEventListener('pageshow', () => {
  smoothScroll?.scrollTo(0, {immediate:true, force:true});
});
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Native sticky scrolling keeps touch, keyboard, and reverse scrolling available.
const intro=document.querySelector('.process-intro');
const introSteps=[...document.querySelectorAll('.intro-step')];
if(intro && !reduced && !intro.classList.contains('compact-process')){
  intro.classList.add('is-scroll-intro');
  let currentStage=-1, pending=false;
  const updateIntro=()=>{
    pending=false;
    const distance=intro.offsetHeight-intro.querySelector('.intro-sticky').offsetHeight;
    const progress=Math.max(0,Math.min(1,-intro.getBoundingClientRect().top/Math.max(1,distance)));
    const stage=Math.min(3,Math.floor(progress*4));
    if(stage!==currentStage){
      introSteps.forEach((step,i)=>{step.classList.toggle('is-active',i===stage);step.setAttribute('aria-hidden',String(i!==stage));});
      currentStage=stage;
    }
    intro.querySelector('.intro-progress i').style.transform=`scaleX(${(stage+1)/4})`;
  };
  addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(updateIntro)}},{passive:true});
  addEventListener('resize',updateIntro);
  updateIntro();
}

const canvas = document.querySelector('#stars');
const ctx = canvas.getContext('2d');
let stars = [];
function makeStars(){
  const dpr = Math.min(devicePixelRatio,2);
  canvas.width = innerWidth*dpr; canvas.height = innerHeight*dpr;
  canvas.style.width=innerWidth+'px'; canvas.style.height=innerHeight+'px';
  ctx.setTransform(dpr,0,0,dpr,0,0);
  stars=Array.from({length:Math.min(180,Math.floor(innerWidth/6))},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.2+.15,a:Math.random()*.7+.15,s:Math.random()*.08+.015}));
}
function drawStars(t=0){ctx.clearRect(0,0,innerWidth,innerHeight);stars.forEach(s=>{const a=s.a*(.65+.35*Math.sin(t*.001+s.x));ctx.beginPath();ctx.fillStyle='rgba(210,202,235,'+a+')';ctx.arc(s.x,(s.y+t*s.s)%innerHeight,s.r,0,Math.PI*2);ctx.fill()});if(!reduced)requestAnimationFrame(drawStars)}
makeStars(); addEventListener('resize',makeStars); if(!reduced) requestAnimationFrame(drawStars); else drawStars(0);

// Small silver sparkles rotate and fall in response to page scrolling.
(() => {
  const layer=document.querySelector('#scroll-stars');
  const paint=layer?.getContext('2d');
  const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
  if(!paint)return;
  let particles=[],frame=0,lastTime=0,lastEmit=0,lastY=scrollY;
  function resize(){
    const dpr=Math.min(devicePixelRatio,2);
    layer.width=innerWidth*dpr;layer.height=innerHeight*dpr;
    paint.setTransform(dpr,0,0,dpr,0,0);
  }
  function stop(){
    cancelAnimationFrame(frame);frame=0;lastTime=0;particles=[];
    paint.clearRect(0,0,innerWidth,innerHeight);
  }
  function draw(time){
    const dt=lastTime?Math.min((time-lastTime)/1000,.05):0;
    lastTime=time;
    paint.clearRect(0,0,innerWidth,innerHeight);
    particles=particles.filter(star=>star.age<star.life && star.y<innerHeight+20);
    for(const star of particles){
      star.age+=dt;star.y+=star.speed*dt;star.x+=star.drift*dt;star.angle+=star.spin*dt;
      const fade=Math.min(1,star.age/.18)*Math.max(0,1-star.age/star.life);
      paint.save();paint.translate(star.x,star.y);paint.rotate(star.angle);
      paint.globalAlpha=fade*.75;paint.fillStyle='#e3e8ee';
      paint.shadowColor='#c8d1dd';paint.shadowBlur=6;
      paint.beginPath();
      for(let point=0;point<8;point++){
        const angle=point*Math.PI/4-Math.PI/2;
        const radius=point%2?star.size*.22:star.size;
        if(point===0)paint.moveTo(Math.cos(angle)*radius,Math.sin(angle)*radius);
        else paint.lineTo(Math.cos(angle)*radius,Math.sin(angle)*radius);
      }
      paint.closePath();paint.fill();paint.restore();
    }
    if(particles.length)frame=requestAnimationFrame(draw);
    else {frame=0;lastTime=0;}
  }
  addEventListener('scroll',()=>{
    const distance=Math.abs(scrollY-lastY);lastY=scrollY;
    const now=performance.now();
    if(motionPreference.matches || document.hidden || distance<2 || now-lastEmit<75)return;
    lastEmit=now;
    const count=innerWidth<600?2:3;
    for(let i=0;i<count && particles.length<36;i++)particles.push({
      x:Math.random()*innerWidth,y:Math.random()*innerHeight*.65,
      size:2.5+Math.random()*3,age:0,life:1.6+Math.random()*1.1,
      speed:55+Math.random()*70,drift:-16+Math.random()*32,
      angle:Math.random()*Math.PI*2,spin:(Math.random()>.5?1:-1)*(1.4+Math.random()*2)
    });
    if(!frame)frame=requestAnimationFrame(draw);
  },{passive:true});
  addEventListener('resize',resize);
  addEventListener('pageshow',()=>{lastY=scrollY;stop();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  motionPreference.addEventListener('change',()=>{if(motionPreference.matches)stop();});
  resize();
})();

if(!reduced && motionAvailable){
  const lenis=typeof Lenis !== 'undefined' ? new Lenis({duration:1.15,smoothWheel:true,wheelMultiplier:.9}) : null;
  smoothScroll=lenis;
  if(lenis){
  lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();lenis.scrollTo(a.getAttribute('href'),{offset:-60})}));
  }
  gsap.from('.nav',{y:-25,opacity:0,duration:1});
  gsap.timeline({scrollTrigger:{trigger:'.hero',start:'top 65%',toggleActions:'play none none none'},defaults:{ease:'power4.out'}})
    .from('.hero h1 .line>span',{yPercent:115,duration:1,stagger:.13});
  const astronaut=document.querySelector('.hero-astronaut');
  const astronautImage=astronaut?.querySelector('img');
  if(astronautImage){
    // The wrapper arrives at its layout position; only the image floats afterward.
    gsap.set(astronaut,{autoAlpha:0});
    const enterAstronaut=()=>gsap.fromTo(astronaut,
      {x:-Math.min(innerWidth*.45,560),autoAlpha:0},
      {x:0,autoAlpha:1,duration:2,ease:'power2.out',onComplete:()=>{
        gsap.to(astronautImage,{y:-14,duration:2.6,ease:'sine.inOut',repeat:-1,yoyo:true});
      }});
    if(astronautImage.complete)enterAstronaut();
    else {
      astronautImage.addEventListener('load',enterAstronaut,{once:true});
      astronautImage.addEventListener('error',()=>gsap.set(astronaut,{autoAlpha:1}),{once:true});
    }
  }
  document.querySelectorAll('.reveal').forEach(el=>gsap.from(el,{y:45,opacity:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}}));
  document.querySelectorAll('.image-reveal').forEach(w=>{gsap.to(w,{clipPath:'inset(0 0 0% 0)',duration:1.2,ease:'power4.inOut',scrollTrigger:{trigger:w,start:'top 85%',once:true}});});
  gsap.to('.ticker>div',{xPercent:-50,ease:'none',scrollTrigger:{trigger:'.ticker',start:'top bottom',end:'bottom top',scrub:1}});
  gsap.fromTo('.contact',{backgroundPosition:'center, 100% 58%'},{backgroundPosition:'center, 88% 42%',ease:'none',scrollTrigger:{trigger:'.contact',start:'top bottom',end:'bottom top',scrub:1.2}});

  const cursor=document.querySelector('.cursor');addEventListener('pointermove',e=>gsap.to(cursor,{x:e.clientX,y:e.clientY,duration:.17}));
  document.querySelectorAll('a,button').forEach(el=>{el.addEventListener('mouseenter',()=>gsap.to(cursor,{scale:3,duration:.2}));el.addEventListener('mouseleave',()=>gsap.to(cursor,{scale:1,duration:.2}))});
  document.querySelectorAll('.magnetic').forEach(el=>{el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect();gsap.to(el,{x:(e.clientX-r.left-r.width/2)*.14,y:(e.clientY-r.top-r.height/2)*.14,duration:.3})});el.addEventListener('mouseleave',()=>gsap.to(el,{x:0,y:0,duration:.5,ease:'elastic.out(1,.4)'}))});
}else document.querySelectorAll('.image-reveal').forEach(el=>el.style.clipPath='none');

const tabs=[...document.querySelectorAll('.story-tabs button')];
const panels=[...document.querySelectorAll('.story-panel')];
tabs.forEach(tab=>tab.addEventListener('click',()=>{tabs.forEach(t=>{t.classList.remove('active');t.setAttribute('aria-selected','false')});panels.forEach(p=>{p.classList.remove('active');p.style.opacity=0});tab.classList.add('active');tab.setAttribute('aria-selected','true');const p=document.querySelector('#'+tab.dataset.tab);p.classList.add('active');if(reduced||!motionAvailable)p.style.opacity=1;else gsap.fromTo(p,{opacity:0,y:25},{opacity:1,y:0,duration:.6,ease:'power3.out'});if(motionAvailable)ScrollTrigger.refresh()}));

const profileModal=document.querySelector('#profile-modal');
const profileClose=profileModal?.querySelector('.modal-close');
const modalImage=profileModal?.querySelector('img');
const modalTitle=profileModal?.querySelector('h2');
let modalOpener;
const backgroundRegions=[...document.querySelectorAll('body > header, body > main, body > footer')];
function closeProfileModal(){
  if(!profileModal || profileModal.hidden)return;
  profileModal.hidden=true;
  document.body.classList.remove('modal-open');
  backgroundRegions.forEach(el=>el.inert=false);
  smoothScroll?.start();
  modalOpener?.focus({preventScroll:true});
}
function openDocument(trigger,src,title){
  modalOpener=trigger;
  modalImage.src=src;
  modalImage.alt=title+' 전체 이미지';
  modalTitle.textContent=title;
  profileModal.hidden=false;
  profileModal.querySelector('.profile-modal-image').scrollTop=0;
  document.body.classList.add('modal-open');
  backgroundRegions.forEach(el=>el.inert=true);
  smoothScroll?.stop();
  profileClose.focus();
  if(!reduced && motionAvailable)gsap.fromTo('.profile-modal-shell',{opacity:0,scale:.97},{opacity:1,scale:1,duration:.25});
}
document.querySelector('.portrait')?.addEventListener('click',event=>openDocument(event.currentTarget,'assets/profile-20260924.png','이은규 프로필 이력서'));
document.querySelectorAll('[data-document]').forEach(link=>link.addEventListener('click',event=>{
  event.preventDefault();
  openDocument(link,link.dataset.document,link.dataset.title);
}));
profileClose?.addEventListener('click',closeProfileModal);
profileModal?.addEventListener('click',event=>{if(event.target===profileModal)closeProfileModal()});
document.addEventListener('keydown',event=>{
  if(!profileModal || profileModal.hidden)return;
  if(event.key==='Escape')closeProfileModal();
  if(event.key==='Tab'){event.preventDefault();profileClose.focus();}
});

// The same certificate mapping drives hover previews and click/touch modals.
const awardPreview=document.querySelector('.award-preview');
const hoverPointer=matchMedia('(hover: hover) and (pointer: fine)');
let activeAward=null;
let awardPointer=null;
function hideAwardPreview(){activeAward=null;awardPreview?.classList.remove('is-visible');}
function positionAwardPreview(x,y){
  const {width,height}=awardPreview.getBoundingClientRect();
  const left=x+24+width<=innerWidth-16 ? x+24 : x-width-24;
  awardPreview.style.left=Math.max(16,Math.min(left,innerWidth-width-16))+'px';
  awardPreview.style.top=Math.max(16,Math.min(y-height/2,innerHeight-height-16))+'px';
}
document.querySelectorAll('.award-title').forEach(title=>{
  // Warm both certificates before the first hover, not only the default one.
  const preload=new Image();
  preload.src=title.dataset.document;
  function show(x,y){
    if(!hoverPointer.matches || !profileModal.hidden)return;
    activeAward=title;
    awardPointer={x,y};
    const image=awardPreview.querySelector('img');
    if(image.getAttribute('src')!==title.dataset.document)image.src=title.dataset.document;
    awardPreview.querySelector('span').textContent=title.dataset.title;
    positionAwardPreview(x,y);
    awardPreview.classList.add('is-visible');
  }
  title.addEventListener('pointerenter',event=>show(event.clientX,event.clientY));
  title.addEventListener('pointermove',event=>show(event.clientX,event.clientY));
  title.addEventListener('pointerleave',hideAwardPreview);
  title.addEventListener('focus',()=>{const rect=title.getBoundingClientRect();show(rect.right,rect.top+rect.height/2)});
  title.addEventListener('blur',hideAwardPreview);
  title.addEventListener('click',hideAwardPreview);
});
// Lenis emits residual scroll events after pointerenter. Keep the preview while
// the pointer still lies over the title instead of hiding it unconditionally.
addEventListener('scroll',()=>{
  if(!activeAward || !awardPointer)return;
  const rect=activeAward.getBoundingClientRect();
  const {x,y}=awardPointer;
  if(x<rect.left || x>rect.right || y<rect.top || y>rect.bottom)hideAwardPreview();
  else positionAwardPreview(x,y);
},{passive:true});
addEventListener('resize',hideAwardPreview);
document.addEventListener('keydown',event=>{if(event.key==='Escape')hideAwardPreview()});

// Resolved OG artwork is declared in HTML; no cross-origin metadata requests at hover time.
const sitePreview=document.querySelector('.site-preview');
const sitePreviewImage=sitePreview.querySelector('img');
let activeSite=null;
let sitePointer=null;
function hideSitePreview(){activeSite=null;sitePointer=null;sitePreview.classList.remove('is-visible');}
function positionSitePreview(x,y){
  const {width,height}=sitePreview.getBoundingClientRect();
  const left=x+24+width<=innerWidth-16 ? x+24 : x-width-24;
  sitePreview.style.left=Math.max(16,Math.min(left,innerWidth-width-16))+'px';
  sitePreview.style.top=Math.max(16,Math.min(y-height/2,innerHeight-height-16))+'px';
}
sitePreviewImage.addEventListener('load',()=>{if(activeSite)sitePreview.classList.add('is-visible')});
sitePreviewImage.addEventListener('error',()=>{
  // Avoid showing a broken image or retaining the previous project's artwork.
  sitePreview.classList.remove('is-visible');
});
document.querySelectorAll('.company-sites a[data-og-image]').forEach(link=>{
  const preload=new Image();
  preload.src=link.dataset.ogImage;
  function show(x,y){
    if(!hoverPointer.matches)return;
    sitePointer={x,y};
    const changed=activeSite!==link;
    activeSite=link;
    if(changed)sitePreview.classList.remove('is-visible');
    sitePreview.querySelector('span').textContent=link.querySelector('strong').textContent+' · '+link.dataset.previewKind;
    if(sitePreviewImage.getAttribute('src')!==link.dataset.ogImage)sitePreviewImage.src=link.dataset.ogImage;
    positionSitePreview(x,y);
    if(sitePreviewImage.complete && sitePreviewImage.naturalWidth)sitePreview.classList.add('is-visible');
  }
  link.addEventListener('pointerenter',event=>show(event.clientX,event.clientY));
  link.addEventListener('pointermove',event=>show(event.clientX,event.clientY));
  link.addEventListener('pointerleave',hideSitePreview);
  link.addEventListener('focus',()=>{const rect=link.getBoundingClientRect();show(rect.right,rect.top+rect.height/2)});
  link.addEventListener('blur',hideSitePreview);
  link.addEventListener('click',hideSitePreview);
});
addEventListener('scroll',()=>{
  if(!activeSite || !sitePointer)return;
  const rect=activeSite.getBoundingClientRect();
  const {x,y}=sitePointer;
  if(x<rect.left || x>rect.right || y<rect.top || y>rect.bottom)hideSitePreview();
  else positionSitePreview(x,y);
},{passive:true});
addEventListener('resize',hideSitePreview);
document.addEventListener('keydown',event=>{if(event.key==='Escape')hideSitePreview()});
