(() => {
  const root=document.querySelector('.design-intro');
  if(!root)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const compact=matchMedia('(max-height:540px), (max-width:720px) and (max-height:650px)');
  const stories=[...root.querySelectorAll('.design-story')];
  const controls=[...root.querySelectorAll('[data-design-step]')];
  const stage=root.querySelector('.design-stage');
  const art=root.querySelector('.design-art');
  const button=root.querySelector('.prototype-button');
  const feedback=root.querySelector('.prototype-feedback');
  let selected=-1,frame=0;
  function select(index){
    if(index===selected)return;
    selected=index;root.dataset.stage=String(index);
    root.querySelector('.product-board').setAttribute('aria-hidden',String(index===0));
    stories.forEach((story,i)=>{story.classList.toggle('is-active',i===index);story.setAttribute('aria-hidden',String(!reduce.matches && i!==index));});
    controls.forEach((control,i)=>control.setAttribute('aria-pressed',String(i===index)));
    button.disabled=index!==3;
    button.setAttribute('aria-pressed','false');
    button.innerHTML='나만의 공간 만들기 <span>↗</span>';
    feedback.textContent=index===3?'버튼을 눌러 작은 피드백을 경험해 보세요':'인터랙션 단계에서 직접 눌러보세요';
    root.classList.remove('is-created');
  }
  function update(){
    frame=0;
    if(reduce.matches || compact.matches)return;
    const distance=root.offsetHeight-root.querySelector('.design-sticky').offsetHeight;
    const progress=Math.max(0,Math.min(1,-root.getBoundingClientRect().top/Math.max(1,distance)));
    select(Math.min(3,Math.floor(progress*4)));
  }
  function configure(){
    root.classList.toggle('is-enhanced',!reduce.matches);
    selected=-1;select(reduce.matches?3:0);update();
  }
  controls.forEach((control,index)=>control.addEventListener('click',()=>{
    if(compact.matches){select(index);return;}
    const distance=root.offsetHeight-root.querySelector('.design-sticky').offsetHeight;
    const target=scrollY+root.getBoundingClientRect().top+distance*(index+.1)/4;
    // The page's existing Lenis instance owns smooth scrolling.
    if(typeof smoothScroll!=='undefined' && smoothScroll)smoothScroll.scrollTo(target,{immediate:true});
    else window.scrollTo({top:target,behavior:'instant'});
    select(index);
  }));
  button.addEventListener('click',()=>{
    const created=button.getAttribute('aria-pressed')!=='true';
    button.setAttribute('aria-pressed',String(created));
    root.classList.toggle('is-created',created);
    button.innerHTML=created?'나의 공간이 준비됐어요 <span>✓</span>':'나만의 공간 만들기 <span>↗</span>';
    feedback.textContent=created?'작은 동작에도 분명한 응답. 이것이 제가 설계하는 경험입니다.':'다시 눌러 인터랙션을 경험해 보세요';
  });
  stage.addEventListener('pointermove',event=>{
    if(reduce.matches || event.pointerType!=='mouse')return;
    const rect=stage.getBoundingClientRect();
    art.style.setProperty('--tilt-x',`${-(event.clientY-rect.top-rect.height/2)/rect.height*7}deg`);
    art.style.setProperty('--tilt-y',`${(event.clientX-rect.left-rect.width/2)/rect.width*9}deg`);
  });
  stage.addEventListener('pointerleave',()=>{art.style.setProperty('--tilt-x','0deg');art.style.setProperty('--tilt-y','0deg');});
  addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(update);},{passive:true});
  addEventListener('resize',update);reduce.addEventListener('change',configure);compact.addEventListener('change',configure);
  configure();
  if(!reduce.matches && typeof gsap!=='undefined'){
    gsap.from('.design-copy h2',{y:28,opacity:0,duration:1.1,ease:'power3.out'});
    gsap.from('.flow-node',{y:20,opacity:0,duration:.8,stagger:.12,ease:'power3.out'});
  }
})();
