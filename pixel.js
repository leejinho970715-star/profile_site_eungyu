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
  document.querySelectorAll('[data-document]').forEach(button => button.addEventListener('click', () => {
    const image = modal.querySelector('img');
    image.src = button.dataset.document; image.alt = button.dataset.title;
    modal.querySelector('#doc-title').textContent = button.dataset.title;
    modal.showModal(); modal.scrollTo(0, 0);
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
  const setOpen = open => { chat.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); if (!open) toggle.focus(); };
  toggle.addEventListener('click', () => setOpen(chat.hidden));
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
