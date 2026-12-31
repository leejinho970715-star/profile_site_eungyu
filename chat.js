// Curated, local-only answers. No messages are sent to an external service.
(() => {
  const launcher = document.querySelector('.chat-launcher');
  const panel = document.querySelector('#portfolio-chat');
  const close = panel.querySelector('.chat-close');
  const log = panel.querySelector('.chat-messages');
  const answers = {
    intro: ['프로덕트 UX/UI 디자인을 중심으로 사용자와 비즈니스의 문제를 해결하는 이은규입니다. 기획·디자인부터 웹 퍼블리싱과 AI 활용까지 연결합니다.', '프로필 보기', '#about'],
    featured: ['대표작 7개에서 기획 의도와 결과를 확인할 수 있습니다. 3D ROOM STUDIO와 FASHION DISCOVERY LAB은 탭으로 개별 사이트를 비교할 수 있습니다.', '대표 프로젝트 보기', '#featured'],
    experience: ['KH정보교육원 취업매니저로 8개월간 상담·취업 지원과 기업 관리를 담당했습니다. 엘케이브라더스 4개월·아이원소프트뱅크 2개월, 총 6개월의 디자인 인턴 경험으로 웹과 콘텐츠를 제작했습니다.', '사회 경험 보기', '#experience'],
    personal: ['우주 탐색, 전시 관람, 독서 모임, 영어 회화라는 서로 다른 주제로 만든 개인 웹 프로젝트 네 가지입니다.', '개인 프로젝트 보기', '#work'],
    process: ['사용자 문제와 흐름을 기획하고, UX/UI 디자인을 거쳐 프론트엔드로 구현합니다. Figma와 개발 AI 에이전트, 생성형 이미지 도구를 목적에 맞게 활용합니다. SEO·GEO 메타태그·콘텐츠 구조, 사이트맵·검색 등록과 크롤러 접근 설정을 지원합니다. 매체에 맞는 AdSense·AdFit·애드포스트 광고 설정도 가능합니다.', '작업 방식 보기', '#process'],
    documents: ['대표 프로젝트 7개와 담당 업무를 정리한 PDF입니다.', '이력서 다운로드', 'assets/pdfs/lee-eungyu-profile-site.pdf'],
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
    message.textContent = text.replace(/다\.\s+/g, '다.\n');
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
