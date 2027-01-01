(() => {
  const stages = [
    ['사용자가 어디서 멈추는지 묻습니다.','인터뷰, 현장 방문, 경쟁 분석으로 불편이 생기는 지점을 찾습니다.'],
    ['다음 행동이 보이도록 정보의 순서를 정합니다.','페르소나와 방문 여정, 화면 흐름을 Figma로 정리합니다.'],
    ['직접 써볼 수 있는 시제품을 만듭니다.','Figma 설계를 Claude Code와 Codex로 구현합니다.'],
    ['망설인 지점을 다시 봅니다.','설문과 체크리스트 응답에서 다음 개선 과제를 정합니다.']
  ];
  const stageButtons = [...document.querySelectorAll('[data-stage]')];
  stageButtons.forEach(button => button.addEventListener('click', () => {
    const [title, body] = stages[button.dataset.stage];
    stageButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelector('#stage-title').textContent = title;
    document.querySelector('#stage-text').textContent = body;
  }));

  document.querySelectorAll('[data-switcher]').forEach(card => {
    const tabs = [...card.querySelectorAll('[role=tab]')];
    const cover = card.querySelector('.case-cover');
    const select = tab => {
      tabs.forEach(item => {
        const on = item === tab;
        item.setAttribute('aria-selected', String(on)); item.tabIndex = on ? 0 : -1;
        const view = document.getElementById(item.getAttribute('aria-controls'));
        view.hidden = !on;
        if (on) { cover.src = view.dataset.image; cover.alt = view.dataset.alt; }
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', event => {
        const step = {ArrowRight: 1, ArrowLeft: -1}[event.key];
        if (!step) return;
        const next = tabs[(i + step + tabs.length) % tabs.length]; select(next); next.focus();
      });
    });
  });

  const modal = document.querySelector('#doc-modal');
  const zoom = modal.querySelector('[data-zoom]');
  const view = modal.querySelector('.doc-view');
  function setZoom(expanded) {
    view.classList.toggle('zoomed', expanded);
    zoom.setAttribute('aria-pressed', String(expanded));
    zoom.textContent = expanded ? '전체 보기' : '확대';
    view.scrollTo(0, 0);
  }
  zoom.addEventListener('click', () => setZoom(!view.classList.contains('zoomed')));
  document.querySelectorAll('[data-document]').forEach(button => button.addEventListener('click', () => {
    const image = modal.querySelector('img');
    image.src = button.dataset.document; image.alt = button.dataset.title;
    modal.querySelector('#doc-title').textContent = button.dataset.title;
    modal.showModal(); setZoom(false);
  }));
  modal.querySelector('[data-close]').addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });

  const chat = document.querySelector('#portfolio-chat');
  const toggle = document.querySelector('.guide-toggle');
  const log = chat.querySelector('.chat-messages');
  const answers = {
    intro: ['사용자 조사로 문제를 정의하고, 서비스 흐름과 화면을 설계해 직접 구현하는 UX/UI 디자이너·서비스 기획자 이은규입니다.', '소개 보기', '#about'],
    projects: ['팀 프로젝트 1개, 개인 웹 서비스 9종과 모바일 앱 시안 1개를 소개합니다.', '프로젝트 보기', '#projects'],
    case: ['N서울타워의 인터뷰, 방문 흐름, 화면 구조, 담당 화면을 볼 수 있습니다.', '설계 과정 보기', '#case-study'],
    experience: ['두 기업에서 총 6개월간 8개 작업을 담당한 디자인 인턴 경험이 있습니다(엘케이브라더스 4개월, 아이원소프트뱅크 2개월).', '경험 보기', '#about'],
    tools: ['Figma로 설계하고 Claude Code와 Codex로 구현합니다.', '도구 보기', '#tools'],
    documents: ['이력서 PDF를 내려받을 수 있습니다.', '이력서 보기', '#resume']
  };
  const bubble = (text, cls) => { const p = document.createElement('p'); p.className = 'bubble' + (cls ? ' ' + cls : ''); p.textContent = text; log.append(p); return p; };
  const bot = document.querySelector('.guide-bot');
  let opener = toggle;
  const setOpen = open => {
    chat.hidden = !open;
    for (const control of [toggle, bot]) control.setAttribute('aria-expanded', String(open));
    if (open) chat.querySelector('.chat-close').focus({preventScroll:true});
    else (bot.classList.contains('obstructed') ? toggle : opener).focus({preventScroll:true});
  };
  for (const control of [toggle, bot]) control.addEventListener('click', () => {
    opener = control;
    setOpen(chat.hidden);
  });

  // Test the launcher footprint only when the content reaches the right edge.
  const visibleContent = new Set();
  const nearby = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visibleContent.add(entry.target);
      else visibleContent.delete(entry.target);
    }
    scheduleGuide();
  }, {rootMargin:'100px'});
  document.querySelectorAll('main *, footer *').forEach(el => {
    if (el.matches('button,a,img,video,input,summary,canvas') ||
        [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) nearby.observe(el);
  });
  let pending = false;
  function placeGuide() {
    pending = false;
    const r = bot.getBoundingClientRect();
    let blocked = false;
    if (innerWidth < 1440) {
      const range = document.createRange();
      for (const el of visibleContent) {
        const bounds = el.getBoundingClientRect();
        if (bounds.right < r.left-4 || bounds.bottom < r.top-4 || bounds.top > r.bottom+4 || el.closest('.pinned article:not(.current)')) continue;
        if (el.matches('button,a,img,video,input,summary,canvas')) {blocked = true; break;}
        for (const node of el.childNodes) {
          if (node.nodeType !== 3 || !node.textContent.trim()) continue;
          range.selectNodeContents(node);
          if ([...range.getClientRects()].some(b => b.right > r.left-4 && b.bottom > r.top-4 && b.top < r.bottom+4)) blocked = true;
        }
        if (blocked) break;
      }
    }
    bot.classList.toggle('obstructed', blocked && document.activeElement !== bot);
  }
  function scheduleGuide() {
    if (!pending) {pending = true; requestAnimationFrame(placeGuide);}
  }
  addEventListener('scroll',scheduleGuide,{passive:true});
  addEventListener('resize',scheduleGuide);
  addEventListener('load',scheduleGuide);
  addEventListener('scrollend',scheduleGuide);
  document.addEventListener('animationend',scheduleGuide);
  document.addEventListener('toggle',scheduleGuide,true);
  scheduleGuide();
  chat.querySelector('.chat-close').addEventListener('click', () => setOpen(false));
  addEventListener('keydown', event => { if (event.key === 'Escape' && !chat.hidden) setOpen(false); });
  chat.querySelectorAll('[data-chat]').forEach(button => button.addEventListener('click', () => {
    const [text, label, href] = answers[button.dataset.chat];
    bubble(button.textContent, 'q');
    const reply = bubble(text);
    const link = document.createElement('a'); link.href = href; link.textContent = label + ' →';
    link.addEventListener('click', () => setOpen(false));
    reply.append(document.createElement('br'), link);
    log.scrollTop = log.scrollHeight;
  }));
})();

/* Scroll entrances use independent translate/scale so hover transforms still work. */
(() => {
  if (!window.IntersectionObserver || !Element.prototype.animate) return;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const targets = document.querySelectorAll('.about-head > *, .glance-metrics > *, .activity-note, .glance-cards > .win, .section-heading, .section > h2, .project-group-title h3, .case-cover, .case-content, .step.win, .plan-book, .cheonri-card, .cheonri-gallery a, .ai-workflow, .tool-group, .resume h2');
  const active = new Map();
  const observer = new IntersectionObserver(entries => {
    let order = 0;
    for (const {target, isIntersecting, boundingClientRect: rect} of entries) {
      if (!isIntersecting || !motion.matches) continue;
      observer.unobserve(target);
      if (rect.top < 40 || target.matches(':focus-within')) continue;
      const photo = target.matches('.resume-photo, .cheonri-gallery a');
      const start = photo ? '.88' : rect.height > 500 ? '1' : '.975';
      const animation = target.animate([
        {translate:'0 26px', scale:start, opacity:.32, easing:'cubic-bezier(.2,.72,.28,1)'},
        {translate:'0 -6px', scale:'1', opacity:1, offset:.56, easing:'ease-in-out'},
        {translate:'0 2px', offset:.81, easing:'ease-out'},
        {translate:'0 0', scale:'1', opacity:1}
      ], {duration:620, delay:Math.min(order++, 3)*55, fill:'backwards'});
      active.set(target, animation);
      animation.onfinish = () => active.delete(target);
    }
  });
  function update() {
    observer.disconnect();
    active.forEach(animation => animation.cancel());
    active.clear();
    if (motion.matches) targets.forEach(target => observer.observe(target));
  }
  motion.addEventListener('change', update);
  update();
})();

// Let native scrolling control both forward and reverse playback.
(() => {
  const story = document.querySelector('.arcade');
  if (!story || !CSS.supports('height:100svh')) return;
  const stage = story.querySelector('.story-stage');
  const slides = [...stage.children];
  const motion = matchMedia('screen and (prefers-reduced-motion:no-preference)');
  let frame, active = -1;
  function draw() {
    frame = 0;
    const box = story.getBoundingClientRect();
    if (box.top > stage.offsetHeight * .75) {
      slides[active]?.classList.remove('current');
      active = -1;
      return;
    }
    const progress = -box.top / (box.height - stage.offsetHeight);
    const next = Math.max(0, Math.min(slides.length - 1, Math.floor(progress * slides.length)));
    if (next === active) return;
    // Ignore tiny touch reversals around a scene boundary.
    if (active >= 0 && Math.abs(next - active) === 1) {
      const edge = Math.max(active, next) / slides.length;
      if (Math.abs(progress - edge) * (box.height - stage.offsetHeight) < 8) return;
    }
    slides[active]?.classList.remove('current');
    slides[next].classList.add('current');
    active = next;
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function layout() {
    cancelAnimationFrame(frame);
    frame = 0;
    removeEventListener('scroll', queue);
    story.classList.toggle('pinned', motion.matches);
    if (!motion.matches) return;
    if (slides.some(s => s.offsetHeight + 160 > stage.offsetHeight)) {
      story.classList.remove('pinned');
      return;
    }
    draw();
    addEventListener('scroll', queue, {passive:true});
  }
  motion.addEventListener('change', layout);
  addEventListener('resize', layout);
  document.fonts.ready.then(layout);
  layout();
})();

// Scroll-triggered trails sit behind the page and never intercept a tap.
(() => {
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  const sky = document.createElement('div');
  sky.setAttribute('aria-hidden','true');
  sky.style.cssText='position:fixed;inset:0;overflow:hidden;z-index:-1;pointer-events:none';
  document.body.prepend(sky);
  let last = -Infinity;
  quiet.addEventListener('change',()=>sky.replaceChildren());
  window.addEventListener('scroll',()=>{
    const now=performance.now();
    if(quiet.matches || document.hidden || now-last<240 || sky.childElementCount>=8)return;
    last=now;
    const count=innerWidth<650?1:2;
    for(let i=0;i<count;i++){
      const star=document.createElement('span');
      const color=['#b8a6ff','#83e5ff','#ceff90'][Math.floor(Math.random()*3)];
      star.style.cssText=`position:absolute;left:${(i+Math.random())*100/count+5}%;top:${Math.random()*70}%;width:clamp(60px,10vw,156px);height:2px;color:${color};background:linear-gradient(90deg,#fff,currentColor 12%,transparent);opacity:0`;
      const spark=document.createElement('i');
      spark.style.cssText='position:absolute;left:-2px;top:-2px;width:6px;height:6px;background:white;box-shadow:0 0 9px 2px currentColor;transform:rotate(35deg)';
      star.append(spark);sky.append(star);
      const d=Math.min(innerWidth*.45,innerHeight*.55)*(0.7+Math.random()*.4);
      const move=star.animate([{transform:'rotate(-35deg)',opacity:0},{opacity:.95,offset:.22},{transform:`translate(${-d}px,${d*.7}px) rotate(-35deg)`,opacity:0}],{duration:650+Math.random()*450,delay:i*96});
      move.onfinish=()=>star.remove();
    }
  },{passive:true});
})();
