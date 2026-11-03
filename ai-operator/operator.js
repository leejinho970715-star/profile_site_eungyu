(() => {
  const stages = {
    plan: ['clay-planning.png', '기획을 표현하는 3D 일러스트', '리서치 · 구조화 · 프롬프트', '일의 목적부터 정리합니다.', '대상과 문제, 필요한 결과물을 정의하고 AI가 실행할 수 있는 단위로 업무를 나눕니다.'],
    design: ['clay-design.png', '디자인을 표현하는 3D 일러스트', 'Figma · 생성형 이미지 · UI', '아이디어를 보이는 형태로.', 'AI로 시각적 방향을 탐색하고, 사용 맥락과 브랜드 기준에 맞게 화면과 콘텐츠를 다듬습니다.'],
    build: ['clay-frontend.png', '웹 개발을 표현하는 3D 일러스트', 'Codex · Claude Code · 웹 구현', '작동하는 결과물로 만듭니다.', '코딩 에이전트와 웹을 구현하고, 화면·링크·반응형 표시를 확인하며 수정과 배포를 이어갑니다.'],
    content: ['clay-ai.png', 'AI 콘텐츠 제작을 표현하는 3D 일러스트', 'Gemini · GPT · Higgsfield', '메시지를 콘텐츠로 연결합니다.', '전달할 메시지를 정리하고 이미지·영상 생성 도구를 활용해 채널에 맞는 비주얼과 콘텐츠를 제작합니다.'],
    operate: ['chat-robot.png', 'AI 운영을 표현하는 로봇 3D 일러스트', 'Codex · Buffer · 검수와 승인', '반복 업무를 흐름으로 묶습니다.', '콘텐츠 정리와 채널 운영의 반복 단계를 연결하고, 계정 권한·최종 승인·예외 대응까지 고려합니다.']
  };
  const stageButtons = [...document.querySelectorAll('[data-stage]')];
  stageButtons.forEach(button => button.addEventListener('click', () => {
    const [file, alt, tools, title, description] = stages[button.dataset.stage];
    stageButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelector('#stage-image').dataset.stage = button.dataset.stage;
    document.querySelector('#stage-tools').textContent = tools;
    document.querySelector('#stage-title').textContent = title;
    document.querySelector('#stage-description').textContent = description;
  }));
  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('[data-category]')];
  const workMore = document.querySelector('#work-more');
  let workCategory = 'all', expandedWork = false;
  function showWork() {
    filters.forEach(item => item.setAttribute('aria-pressed', String(item.dataset.filter === workCategory)));
    cards.forEach(card => {card.hidden = workCategory === 'all' ? !expandedWork && !card.hasAttribute('data-priority') : card.dataset.category !== workCategory;});
    const shown = cards.filter(card => !card.hidden).length;
    document.querySelector('#work-status').textContent = workCategory === 'all' ? `전체 ${cards.length}개 중 ${shown}개 표시 · 개인 프로덕트, 팀 협업, 업무 지원과 콘텐츠 작업` : `${filters.find(item => item.dataset.filter === workCategory).textContent} · ${shown}개의 작업`;
    workMore.hidden = workCategory !== 'all';
    workMore.setAttribute('aria-expanded', String(expandedWork));
    workMore.textContent = expandedWork ? '추가 작업 접기' : `전체 작업 ${cards.length}개 보기`;
  }
  filters.forEach(button => button.addEventListener('click', () => {workCategory = button.dataset.filter; expandedWork = false; showWork();}));
  workMore.addEventListener('click', () => {
    expandedWork = !expandedWork; showWork();
    if (expandedWork) cards.find(card => !card.hasAttribute('data-priority'))?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  });
  showWork();
  const tabs = [...document.querySelectorAll('[data-blueprint]')];
  function activate(tab) {
    tabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected)); item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) {event.preventDefault(); activate(tabs[next]); tabs[next].focus();}
    });
  });
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('#mobile-menu');
  function closeMenu() {menu.hidden = true; menuButton.setAttribute('aria-expanded', 'false');}
  menuButton.addEventListener('click', () => {const open = menu.hidden; menu.hidden = !open; menuButton.setAttribute('aria-expanded', String(open));});
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {if (event.key === 'Escape' && !menu.hidden) {closeMenu(); menuButton.focus();}});
  document.querySelector('#copy-email').addEventListener('click', async () => {
    try {await navigator.clipboard.writeText('leejinho970715@gmail.com'); document.querySelector('#copy-status').textContent = '이메일 주소를 복사했습니다.';}
    catch {document.querySelector('#copy-status').textContent = '복사하지 못했습니다. 아래 주소를 직접 선택하거나 이메일 보내기를 이용해주세요.';}
  });
})();
