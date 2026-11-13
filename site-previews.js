(() => {
  const preview = document.querySelector('.site-preview');
  if (!preview) return;
  const root = new URL('.', document.currentScript.src);
  const asset = name => new URL(name, root).href;
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  const image = preview.querySelector('img');
  const caption = preview.querySelector('span');
  const selector = 'a, button, summary, .case-card > img, .intro-step img, .hero-astronaut img, .tool-item, .tool-list > span';
  const fallback = asset('assets/og-image.png');
  const normalize = value => {try {const u = new URL(value, location.href); return u.origin + u.pathname;} catch {return value;}};
  const destinations = new Map();
  // Prefer actual OG art; card artwork is explicitly labelled as a project preview.
  document.querySelectorAll('a[data-og-image], a[href] img').forEach(node => {
    const link = node.matches('a') ? node : node.closest('a');
    const source = link.dataset.ogImage || node.getAttribute('src');
    if (!source || !link.href || link.getAttribute('href').startsWith('#')) return;
    const entry = {src: new URL(source, location.href).href, kind: link.dataset.previewKind || '프로젝트 미리보기'};
    if (!destinations.has(normalize(link.href)) || link.dataset.ogImage) destinations.set(normalize(link.href), entry);
  });
  destinations.set(normalize('https://haxlab-ten.vercel.app/'), {src:asset('assets/site-previews/haxlab.png'),kind:'OG IMAGE'});
  const files = {'lee-eungyu-ione-softbank.pdf':'ione-cover-full-20260923.png','lee-eungyu-lkbrothers.pdf':'lkbrothers-202609.webp','lee-eungyu-personal.pdf':'profile-20260924.png','lee-eungyu-n-seoul-tower-report.pdf':'n-seoul-team.webp','lee-eungyu-airbnb-marketing.pdf':'airbnb.webp'};
  // Discover PDF cover artwork from existing cards instead of guessing filenames.
  document.querySelectorAll('.project, .experience-list article').forEach(card => {
    const art=card.querySelector('img');
    if(art) card.querySelectorAll('a[href*=".pdf"]').forEach(a=>destinations.set(normalize(a.href),{src:art.src,kind:'PDF 표지 미리보기'}));
  });
  const scenes = {
    all:'assets/haxlab.png', featured:'assets/haxlab.png', work:'assets/haxlab.png', internship:'assets/ione-cover-full-20260923.png',
    'internship-work':'assets/ione-cover-full-20260923.png', personal:'assets/nova.png', product:'assets/nova.png',
    support:'assets/site-previews/crm-dashboard.png', marketing:'assets/contact-design-journal.png',
    'personal-work':'assets/nova.png', team:'assets/n-seoul-team.webp', about:'assets/profile-20260924.png',
    intro:'assets/profile-20260924.png', experience:'assets/ione-cover-full-20260923.png',
    process:'assets/clay-planning.png', capabilities:'assets/clay-planning.png', tools:'assets/clay-ai.png',
    automation:'assets/clay-ai.png', contact:'assets/contact-design-journal.png', documents:'assets/profile-20260924.png',
    plan:'assets/clay-planning.png', design:'assets/clay-design.png', build:'assets/clay-frontend.png',
    content:'assets/contact-design-journal.png', operate:'assets/clay-ai.png', web:'assets/clay-frontend.png'
  };
  function resolve(node) {
    const label = node.dataset.previewTitle || node.dataset.title || node.getAttribute('aria-label') || node.querySelector('h3,h2,strong')?.textContent || node.textContent.trim() || node.alt || '미리보기';
    if (node.dataset.ogImage) return {src:new URL(node.dataset.ogImage,location.href).href,kind:node.dataset.previewKind || 'OG IMAGE',label};
    if (node.dataset.document) return {src:new URL(node.dataset.document,location.href).href,kind:'문서 미리보기',label};
    const href=node.getAttribute('href') || '';
    if (href.startsWith('mailto:') || node.id==='copy-email') return {src:asset('assets/contact-design-journal.png'),kind:'연락 안내',label};
    if (/\/ai-operator\/?$/.test(href)) return {src:asset('ai-operator/pixel-operator.png'),kind:'서비스 기획·프로덕트 디자인 이력서 미리보기',label};
    if (href.includes('print.html') || href.includes('lee-eungyu-profile-site.pdf')) return {src:asset('assets/profile-20260924.png'),kind:'프로필 문서 미리보기',label};
    if (href && !href.startsWith('#') && destinations.has(normalize(href))) return {...destinations.get(normalize(href)),label};
    if (href.includes('.pdf')) {
      const file=Object.keys(files).find(file=>href.includes(file));
      if(file) return {src:asset('assets/'+files[file]),kind:'관련 자료 미리보기',label};
    }
    const scene=node.dataset.stage || node.dataset.blueprint || node.dataset.chat || node.dataset.filter || (href.startsWith('#') ? href.slice(1) : '');
    if (scenes[scene]) return {src:asset(scenes[scene]),kind:'섹션·기능 미리보기',label};
    if (href.startsWith('#') || node.getAttribute('aria-controls')) {
      const target=document.getElementById(href.slice(1) || node.getAttribute('aria-controls'));
      const art=target?.querySelector('img');
      if(art) return {src:art.src,kind:'섹션 미리보기',label};
    }
    if (node.matches('.tool-item,.tool-list > span')) {
      const icon=node.querySelector('img');
      const css=node.querySelector('i') && getComputedStyle(node.querySelector('i')).backgroundImage.match(/url\(["']?([^"')]+)/);
      if(icon || css) return {src:icon?.src || css[1],kind:'도구 아이콘',label};
    }
    const art=node.matches('img') ? node : node.querySelector('img') || node.closest('article,.case-card,.project,.contact-resource')?.querySelector('img');
    if(art) return {src:art.src,kind:'관련 이미지 미리보기',label};
    if (/blog\.naver\.com/.test(href)) return {src:asset('assets/contact-design-journal.png'),kind:'블로그 안내',label};
    if (/notion\.site/.test(href)) return {src:asset('assets/contact-notion-resume.png'),kind:'이력서 안내',label};
    return {src:node.closest('.portfolio-chat') || node.matches('.chat-launcher,.chat-close') ? asset('assets/chat-robot.png') : fallback,kind:'기능·포트폴리오 안내',label};
  }
  let active=null, point=null, mode=null;
  const hide=()=>{active=null;point=null;preview.classList.remove('is-visible');};
  function position(x,y) {
    const rect=preview.getBoundingClientRect();
    const left=x+24+rect.width<=innerWidth-16 ? x+24 : x-rect.width-24;
    preview.style.left=Math.max(16,Math.min(left,innerWidth-rect.width-16))+'px';
    preview.style.top=Math.max(16,Math.min(y-rect.height/2,innerHeight-rect.height-16))+'px';
  }
  function show(node,x,y,origin) {
    if(!pointer.matches || node.closest('.site-preview')) return;
    const href=node.getAttribute('href') || '';
    const menu=node.matches('[role="tab"],[data-tab],[data-filter],[data-stage],[data-blueprint],.menu-toggle,.collection-more,.secondary-disclosure>summary') || node.closest('nav,[role="tablist"]');
    const social=!node.dataset.document && /(?:blog\.naver\.com|notion\.site|notion\.so)/.test(href);
    const socialTool=node.matches('.tool-item,.tool-list > span') && /^(Notion|네이버 블로그)$/i.test(node.textContent.trim());
    const chatControl=node.closest('.operator-chat,.portfolio-chat') || node.matches('.operator-chat-launcher,.chat-launcher');
    if(menu || social || socialTool || chatControl){hide();return;}
    const entry=resolve(node);
    if(active!==node || image.src!==entry.src) preview.classList.remove('is-visible');
    active=node;point={x,y};mode=origin;
    caption.textContent=entry.label.replace(/\s+/g,' ').slice(0,85)+' · '+entry.kind;
    if(image.src!==entry.src) image.src=entry.src;
    position(x,y);
    if(image.complete && image.naturalWidth) preview.classList.add('is-visible');
  }
  image.addEventListener('load',()=>{if(active){position(point.x,point.y);preview.classList.add('is-visible');}});
  image.addEventListener('error',()=>{if(active && image.src!==fallback){image.src=fallback;caption.textContent='포트폴리오 안내';}else hide();});
  document.querySelectorAll('[data-og-image]').forEach(node=>{const warm=new Image();warm.src=node.dataset.ogImage;});
  // Delegation also covers links inserted later by the chatbot.
  document.addEventListener('pointerover',event=>{const node=event.target.closest(selector);if(node && node!==active) show(node,event.clientX,event.clientY,'pointer');});
  document.addEventListener('pointermove',event=>{const node=event.target.closest(selector);if(node) show(node,event.clientX,event.clientY,'pointer');else if(mode==='pointer') hide();},{passive:true});
  document.addEventListener('pointerout',event=>{if(active && !active.contains(event.relatedTarget)) hide();});
  document.addEventListener('focusin',event=>{const node=event.target.closest(selector);if(node){const r=node.getBoundingClientRect();show(node,r.right,r.top+r.height/2,'focus');}});
  document.addEventListener('focusout',hide);
  document.addEventListener('click',hide);
  document.addEventListener('keydown',event=>{if(event.key==='Escape')hide();});
  addEventListener('resize',hide);
  addEventListener('scroll',()=>{if(!active)return;const r=active.getBoundingClientRect();if(mode==='focus'){if(r.bottom<0 || r.top>innerHeight) hide();else position(r.right,r.top+r.height/2);}else if(point.x<r.left || point.x>r.right || point.y<r.top || point.y>r.bottom) hide();else position(point.x,point.y);},{passive:true});
})();
