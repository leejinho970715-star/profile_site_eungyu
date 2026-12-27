(() => {
  const launcher=document.querySelector('.operator-chat-launcher');
  const panel=document.querySelector('#operator-chat');
  const close=panel.querySelector('.operator-chat-close');
  const log=panel.querySelector('.operator-chat-messages');
  const answers={
    intro:['서비스 기획·프로덕트 디자인을 바탕으로 AI 도구와 에이전트를 연결하는 AI 오퍼레이터 이은규입니다. GPT·Grok·Figma MCP와 코딩 에이전트로 제작하고, 결과를 직접 검토하고 수정합니다. KH정보교육원 취업매니저 8개월과 엘케이브라더스 4개월·아이원소프트뱅크 2개월의 디자인 인턴 경험을 바탕으로 사람의 필요를 이해하고 결과물을 만듭니다.','사회 경험 보기','#experience'],
    skills:['사용자와 비즈니스를 이해하는 기획, UX/UI 설계, 영상·콘텐츠 제작, 웹 구현과 관리, 온라인 채널 자동화, AI 워크플로 운영의 여섯 역량을 소개합니다. 웹 구현에는 SEO·GEO 메타태그·콘텐츠 구조, 사이트맵·검색 등록과 크롤러 접근 설정을 지원합니다. 매체에 맞는 AdSense·AdFit·애드포스트 광고 설정도 가능합니다.','실행 역량 보기','#capabilities'],
    work:['개인 프로덕트 ENOTE-LABS(예시용 데모·향후 창업 아이템)와 개인 웹 프로젝트 21개, N서울타워 팀프로젝트, ERP 가상 컨설팅·제안서 라이브러리·CRM 대시보드, Airbnb 마케팅까지 27개 작업을 소개합니다. 각 카드에서 담당 역할과 라이브 사이트를 확인하세요. 별도의 AI 게임 개발 섹션에서는 PIXEL PLAYGROUND의 브라우저 게임 9종도 살펴볼 수 있습니다.','프로젝트 둘러보기','#work'],
    automation:['콘텐츠 준비·채널별 변환·게시 일정과 문서 정리·웹 제작을 단계별로 연결합니다. 자동화 영역은 적용 가능한 구성 예시이며, 최종 검수와 발행 승인은 사람이 담당합니다.','자동화 구성 보기','#automation'],
    certifications:['사회조사분석사 2급과 컴퓨터활용능력 2급을 보유하고 있습니다.','보유 자격증 보기','#certifications'],
    documents: ['기업별 실무 포트폴리오와 N서울타워 팀프로젝트 결과보고서를 PDF로 확인할 수 있습니다. 개인 프로젝트는 라이브 사이트로 소개합니다.', 'N서울타워 결과보고서 PDF', '../assets/pdfs/lee-eungyu-n-seoul-tower-report.pdf'],
    contact:['프로젝트·채용 관련 문의는 leejinho970715@gmail.com으로 보내주세요. 이메일 앱을 통해 연락할 수 있습니다.','이메일 보내기','mailto:leejinho970715@gmail.com']
  };
  function open(value){panel.hidden=!value;launcher.setAttribute('aria-expanded',String(value));(value?close:launcher).focus();}
  launcher.addEventListener('click',()=>open(panel.hidden));
  close.addEventListener('click',()=>open(false));
  panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();open(false);}});
  panel.querySelectorAll('[data-guide]').forEach(button=>button.addEventListener('click',()=>{
    const [text,label,href]=answers[button.dataset.guide];
    const question=document.createElement('p');question.className='operator-chat-bubble operator-chat-question';question.textContent=button.textContent;
    const reply=document.createElement('div');reply.className='operator-chat-bubble';
    const message=document.createElement('p');message.textContent=text.replace(/다\.\s+/g,'다.\n');
    const link=document.createElement('a');link.href=href;link.textContent=label+' ↗';
    if(href.includes('.pdf')){link.target='_blank';link.rel='noopener noreferrer';}
    if(href.startsWith('#'))link.addEventListener('click',()=>open(false));
    reply.append(message,link);log.append(question,reply);
    while(log.children.length>21)log.firstElementChild.remove();
    log.scrollTop=log.scrollHeight;
  }));
})();
