// Curated, local-only answers. No messages are sent to an external service.
(() => {
  const launcher = document.querySelector('.chat-launcher');
  const panel = document.querySelector('#portfolio-chat');
  const close = panel.querySelector('.chat-close');
  const log = panel.querySelector('.chat-messages');
  const answers = {
    intro: ['프로덕트 UX/UI 디자인을 중심으로 사용자와 비즈니스의 문제를 해결하는 이은규입니다. 기획·디자인부터 웹 퍼블리싱과 AI 활용까지 연결합니다.', '프로필 보기', '#about'],
    featured: ['대표작은 HAXLAB, N서울타워 팀 프로젝트, NOVA입니다. 보안 실습 웹의 UI·인터랙션, 팀장/기획·PM 경험, 가상 투자 시뮬레이션을 각각 살펴볼 수 있습니다.', '대표 프로젝트 보기', '#featured'],
    experience: ['KH정보교육원 취업매니저로 8개월간 상담·취업 지원과 기업 관리를 담당했습니다. 엘케이브라더스 4개월·아이원소프트뱅크 2개월, 총 6개월의 디자인 인턴 경험으로 웹과 콘텐츠를 제작했습니다.', '사회 경험 보기', '#experience'],
    personal: ['개인 웹 프로젝트 15개와 개인 프로덕트 ENOTE-LABS 1개를 소개하고 있습니다. ENOTE-LABS의 공개 제품은 예시용 데모이며, 향후 창업 아이템으로 확장할 계획입니다. 커뮤니티 리뉴얼부터 3D 전시·방탈출, 가상 투자 시뮬레이션, 모의 해킹 체험 등 다양한 웹 경험을 기획하고 구현했습니다.', '개인 프로젝트 보기', '#personal-work'],
    process: ['사용자 문제와 흐름을 기획하고, UX/UI 디자인을 거쳐 프론트엔드로 구현합니다. Figma와 개발 AI 에이전트, 생성형 이미지 도구를 목적에 맞게 활용합니다. SEO·GEO를 고려한 메타태그·콘텐츠 구조 설계, 사이트맵 생성·제출과 Google Search Console·네이버 서치어드바이저의 검색 등록·색인 또는 수집 요청도 가능합니다. robots.txt·OAI-SearchBot 접근 설정과 내부 링크 설계, 매체별 AdSense·AdFit 광고 코드 삽입 및 네이버 블로그 애드포스트 설정도 가능합니다.', '작업 방식 보기', '#process'],
    documents: ['기업별 실무 포트폴리오와 개인 포트폴리오, N서울타워 결과보고서를 PDF로 볼 수 있습니다.', '개인 포트폴리오 PDF', 'assets/pdfs/lee-eungyu-personal.pdf'],
    contact: ['프로젝트·채용 관련 문의는 leejinho970715@gmail.com으로 보내주세요. 아래 버튼을 누르면 기기의 이메일 앱이 열립니다.', '이메일 보내기', 'mailto:leejinho970715@gmail.com']
  };
  function setOpen(open) {
    panel.hidden = !open;
    launcher.setAttribute('aria-expanded', String(open));
    if (open) close.focus(); else launcher.focus();
  }
  launcher.addEventListener('click', () => setOpen(panel.hidden));
  close.addEventListener('click', () => setOpen(false));
  panel.addEventListener('keydown', event => { if(event.key === 'Escape'){event.stopPropagation();setOpen(false);} });
  panel.querySelectorAll('[data-chat]').forEach(button => button.addEventListener('click', () => {
    const [text, label, href] = answers[button.dataset.chat];
    const question = document.createElement('p');
    question.className = 'chat-bubble chat-question';
    question.textContent = button.textContent;
    const reply = document.createElement('div');
    reply.className = 'chat-bubble';
    const message = document.createElement('p');
    message.textContent = text;
    const link = document.createElement('a');
    link.textContent = label + ' ↗';
    link.href = href;
    if(href.startsWith('assets/')){link.target='_blank';link.rel='noopener noreferrer';}
    if(href.startsWith('#'))link.addEventListener('click',()=>setOpen(false));
    reply.append(message,link);
    log.append(question,reply);
    while(log.children.length > 21)log.firstElementChild.remove();
    log.scrollTop = log.scrollHeight;
  }));
})();
