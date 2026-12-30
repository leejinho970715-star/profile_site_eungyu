/* One source of truth: compose the A4 summary from the current site's content. */
(() => {
  const status = document.querySelector('#print-status');
  const button = document.querySelector('#print-document');
  const output = document.querySelector('#print-pages');
  const site = new URL('index.html', location.href);
  let updated;
  let snapshotDate;
  const text = node => {
    if (!node) return '';
    const cloned = node.cloneNode(true);
    cloned.querySelectorAll('br').forEach(br => br.replaceWith(' '));
    return cloned.textContent.replace(/\s+/g, ' ').trim();
  };
  const el = (tag, value, className) => {
    const node = document.createElement(tag);
    if (value) node.textContent = value;
    if (className) node.className = className;
    return node;
  };
  function copy(node) {
    const cloned = node.cloneNode(true);
    cloned.querySelectorAll('[id], [class], [style], [hidden]').forEach(item => {
      for (const attribute of ['id', 'class', 'style', 'hidden']) item.removeAttribute(attribute);
    });
    cloned.removeAttribute('class');
    cloned.removeAttribute('id');
    return cloned;
  }
  function image(source, className = '') {
    const img = el('img', '', className);
    img.src = new URL(source.getAttribute('src'), site).href;
    img.alt = source.alt;
    img.loading = 'eager';
    img.decoding = 'sync';
    return img;
  }
  function link(source, showUrl = false) {
    const label = showUrl ? [source.querySelector('strong'), source.querySelector('small')].map(text).filter(Boolean).join(' · ') : text(source).replace(/\s*↗$/, '');
    const a = el('a', label);
    a.href = new URL(source.getAttribute('href'), site).href;
    if (showUrl) a.append(el('small', a.href.replace(/^https:\/\//, ''), 'link-url'));
    return a;
  }
  function page(label, title) {
    const section = el('section', '', 'print-page');
    const header = el('header', '', 'page-heading');
    header.append(el('span', label, 'kicker'), el('h2', title));
    section.append(header);
    output.append(section);
    return section;
  }
  async function compose() {
    const [response, datesResponse] = await Promise.all([fetch(site, {cache: 'no-cache'}), fetch(new URL('assets/pdf-dates.json', site), {cache: 'no-cache'})]);
    if (!response.ok || !datesResponse.ok) throw new Error('source unavailable');
    const dates = await datesResponse.json();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dates.portfolioUpdatedAt) || !/^\d{4}-\d{2}-\d{2}$/.test(dates.snapshot.generatedAt)) throw new Error('invalid PDF dates');
    updated = dates.portfolioUpdatedAt.replaceAll('-', '.');
    snapshotDate = dates.snapshot.generatedAt.replaceAll('-', '.');
    const source = new DOMParser().parseFromString(await response.text(), 'text/html');
    const about = source.querySelector('#about');
    const cover = page('PROFILE PORTFOLIO', '이은규');
    cover.classList.add('cover-page');
    cover.append(el('p', '서비스 기획자 · UX/UI 디자이너', 'cover-role'));
    cover.append(el('p', '사용자의 문제를 발견하고,\n서비스로 해결합니다.', 'cover-statement'));
    cover.append(image(source.querySelector('.hero-astronaut img'), 'cover-astronaut'));
    cover.append(el('p', 'AI 업무 자동화 · 온라인 마케팅 채널 운영 · 성과 관리 대시보드 제작', 'cover-quote'));
    cover.append(el('p', '사용자가 어디서 망설이는지 살펴보고 서비스의 흐름과 화면을 설계합니다. 출시 후에는 AI로 블로그와 SNS 콘텐츠 제작을 돕고, 검토한 글은 예약 발행합니다. 채널별 지표를 자동으로 집계하는 대시보드를 만들어 다음 콘텐츠의 주제와 형식을 정합니다.', 'cover-intro'));
    const stats = copy(about.querySelector('.stats')); stats.className = 'print-stats'; cover.append(stats);
    const info = el('div', '', 'cover-info');
    info.append(el('p', 'leejinho970715@gmail.com'), el('p', 'eight-tau-19.vercel.app'), el('p', `포트폴리오 PDF 기준일 · ${updated}`)); cover.append(info);

    const toolsPage = page('TOOLS & WORKFLOW', '기획부터 채널 운영과 성과 관리까지');
    toolsPage.classList.add('tools-page');
    toolsPage.append(el('p',[...source.querySelectorAll('.cap-list h3')].map(text).join(' · '),'page-note'));
    const workflow = el('div', '', 'workflow-steps');
    for (const [title, summary] of [
      ['01  AI 업무 자동화','AI로 채널별 글 초안과 이미지 후보를 준비하고, 발행 전에는 직접 검토합니다.'],
      ['02  온라인 마케팅 채널 운영','블로그와 SNS의 독자에 맞게 글을 다듬고, Buffer로 연동 가능한 채널의 게시 일정을 관리합니다.'],
      ['03  성과 관리 자동화','채널별 지표를 자동 집계하는 대시보드를 제작해 게시물 반응을 비교하고 다음 기획에 반영합니다.']
    ]) {
      const step = el('div'); step.append(el('h3', title), el('p', summary)); workflow.append(step);
    }
    toolsPage.append(workflow);
    const tools = el('div', '', 'tools-grid');
    source.querySelectorAll('.tool-group').forEach(group => {
      const item = el('div'); item.append(el('h4', text(group.querySelector('h3'))));
      const badges = el('div', '', 'print-tool-badges');
      const special = {'ti-4':'codex-terminal.svg','ti-6':'githubcopilot.svg','ti-higgsfield':'higgsfield.svg','ti-naver':'naver-blog.ico','ti-instagram':'instagram.png','ti-x':'x.png','ti-linkedin':'linkedin.png','ti-buffer':'buffer.png','ti-supabase':'supabase.svg','ti-neon':'neon.svg','ti-muse':'muse.svg','ti-pickle':'pickle.png','ti-threads':'threads.svg'};
      group.querySelectorAll('.tool-item').forEach(tool => {
        const badge = el('span');
        const key = [...tool.querySelector('i').classList].find(name => name.startsWith('ti-'));
        const icon = el('img'); icon.alt = ''; icon.src = new URL(`assets/brand-icons/${special[key] || 'tool-' + key.slice(3) + '.png'}`, site).href;
        badge.append(icon, el('span', text(tool.querySelector('span')))); badges.append(badge);
      }); item.append(badges); tools.append(item);
    }); toolsPage.append(tools);
    const documents = el('div', '', 'resource-links');
    source.querySelectorAll('.document-links a').forEach(a => documents.append(link(a)));
    if (!documents.children.length) {
      source.querySelectorAll('.archive a[href$=".pdf"]').forEach(a => documents.append(link(a)));
    }
    toolsPage.append(el('h3', '프로젝트 상세 문서', 'subheading'), documents);
    const certifications = source.querySelectorAll('.certification-grid h3');
    if (certifications.length) {
      toolsPage.append(el('h3', '보유 자격증', 'subheading'));
      const names = el('p', [...certifications].map(text).join(' · '), 'page-note');
      toolsPage.append(names);
    }

    source.querySelectorAll('.case-card').forEach((card, i) => {
      const featured = page(`SELECTED CASE 0${i + 1}`, text(card.querySelector('h3')));
      featured.classList.add("featured-page"); featured.append(el('p', text(card.querySelector('.case-tag')), 'kicker'), image(card.querySelector('img'), 'featured-image'), el('h3', text(card.querySelector('h4')), 'subheading'));
      const context = copy(card.querySelector('.case-content dl')); context.className = 'case-context'; featured.append(context);
      const notes = el('div', '', 'print-design-notes');
      notes.append(el('h3', '작업 의도 · 역할 · 결과'), copy(card.querySelector('.design-notes dl'))); featured.append(notes);
      if(card.id==='fashion-lab')featured.append(el('p','DID MALL · 해체주의 룩북 / UNUSUAL AGO · MBTI 유형 / MOOD WEAR · 감정 기반 코디','page-note'));
      const resources = el('div', '', 'resource-links'); card.querySelectorAll('.case-actions a').forEach(a => resources.append(link(a))); featured.append(resources);
    });

    const products=source.querySelectorAll('[data-personal-product]');
    for (const product of products){
      const productPage=page('PERSONAL PRODUCT', text(product.querySelector('h3')));
      productPage.append(image(product.querySelector('img'),'featured-image'));
      product.querySelectorAll('.project-copy>p').forEach(p=>productPage.append(el('p',text(p),'page-note')));
      const notes=el('div','','print-design-notes');notes.append(copy(product.querySelector('.design-notes dl')));productPage.append(notes);
      const resources=el('div','','resource-links');resources.append(link(product.querySelector('.project-img')));resources.firstChild.textContent='제품 살펴보기 ↗';productPage.append(resources);
    }
    const selectedLinks=new Set([...source.querySelectorAll('.case-actions a')].map(a=>a.getAttribute('href')));
    const projects = [...source.querySelectorAll('.project:not([data-personal-product])')].filter(card=>!selectedLinks.has(card.querySelector('.project-img').getAttribute('href')));
    for (let start = 0; start < projects.length; start += 7) {
      const archive = page('PROJECT ARCHIVE', `프로젝트 모아보기 ${start / 7 + 1} / ${Math.ceil(projects.length / 7)}`);
      archive.append(el('p', '실무 8개(기업별 2묶음) · 개인 24개(웹 21개·개인 프로덕트 3개) · 팀 2개. 상세 작업 기록과 인터랙션은 웹사이트에서 확인할 수 있습니다.', 'page-note'));
      const grid = el('div', '', 'archive-grid compact-archive');
      projects.slice(start, start + 7).forEach(project => {
        const card = el('article', '', 'archive-card');
        card.append(image(project.querySelector('img')), el('span', text(project.querySelector('.project-copy>span')), 'kicker'), el('h3', text(project.querySelector('h3'))), el('p', text(project.querySelector('.project-copy>p'))));
        const resources = el('div', '', 'archive-links');
        const primary = project.querySelector('.project-img');
        const primaryLink = el('a', primary.href?.includes('.pdf') ? '포트폴리오 PDF ↗' : '라이브 사이트 ↗');
        primaryLink.href = new URL(primary.getAttribute('href'), site).href;
        card.append(primaryLink);
        project.querySelectorAll('.project-resources a').forEach(a => {if(!a.getAttribute('href').startsWith('#'))resources.append(link(a));});
        card.append(resources); grid.append(card);
      }); archive.append(grid);
    }

    const ione = source.querySelector('#ione-renewal');
    if (ione) {
      const ionePage=page('DESIGN TO IMPACT / I-ONE SOFTBANK', '제품 이해를 돕는 디자인과 상담 전 탐색 설계');
      ionePage.classList.add('print-ione');
      ionePage.append(el('p', text(ione.querySelector('.ione-intro')), 'page-note'));
      const changes=el('div','','print-ione-changes');
      ione.querySelectorAll('.improvement-item').forEach(card=>changes.append(copy(card)));
      const scope=el('p',text(ione.querySelector('.ione-verification-note')),'page-note');
      const links=el('div','','resource-links');const pdf=ione.closest('.project').querySelector('.project-img');links.append(link(pdf));links.firstChild.textContent='실무 포트폴리오 PDF ↗';
      ionePage.append(changes,scope,links);
    }

    cover.after(toolsPage);
    const careerPage = page('SOCIAL EXPERIENCE', '사회 경험과 담당 업무');
    const careerCards = el('div', '', 'print-career-list');
    source.querySelectorAll('.career-grid article').forEach(card => careerCards.append(copy(card)));
    careerPage.append(careerCards);
    const awards=el('div','','awards-grid');source.querySelectorAll('.award-title').forEach(award=>{
      const item=el('article');const img=el('img');img.src=new URL(award.dataset.document,site).href;img.alt=award.dataset.title;
      item.append(img,el('h3',award.dataset.title));awards.append(item);
    });careerPage.append(el('h3','수상과 연락처','subheading'),awards,el('p','프로젝트·채용 문의: leejinho970715@gmail.com','page-note'));
    const contacts=el('div','','resource-links');source.querySelectorAll('.contact-resource').forEach(resource=>{const a=link(resource);a.textContent=text(resource.querySelector('h3'));contacts.append(a);});
    const axLink=source.querySelector('footer .ai-resume-link'),growth=source.querySelector('footer .growth-portfolio-link');if(axLink)contacts.append(link(axLink));if(growth)contacts.append(link(growth));careerPage.append(contacts);
    careerPage.append(el('p','상세 프로필·전체 실무 사이트·추가 작업은 웹사이트와 원문 PDF에서 확인할 수 있습니다.','page-note'));

    const pages = [...output.children];
    pages.forEach((section, i) => {
      const footer = el('footer', '', 'page-footer');
      footer.append(el('span', 'LEE EUNGYU · UX/UI PORTFOLIO'), el('span', `${String(i + 1).padStart(2, '0')} / ${pages.length}`)); section.append(footer);
    });
    await document.fonts.ready;
    // Bound embedded raster sizes in the printed document.
    for(const img of output.querySelectorAll('img:not(.cover-astronaut)')){
      await img.decode().catch(()=>{});
      if(img.naturalWidth<800)continue;
      const canvas=document.createElement('canvas');
      const scale=Math.min(1,(img.classList.contains('featured-image')?1400:800)/img.naturalWidth);
      canvas.width=Math.round(img.naturalWidth*scale);canvas.height=Math.round(img.naturalHeight*scale);
      const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      img.src=canvas.toDataURL('image/jpeg',.88);
    }
    await Promise.all([...output.querySelectorAll('img')].map(img => img.decode().catch(() => {})));
    document.documentElement.dataset.printReady = 'true';
    status.textContent = `${pages.length}페이지의 A4 인쇄용 문서가 준비되었습니다. 포트폴리오 PDF 기준일: ${updated}. 다운로드 요약본 생성일: ${snapshotDate}.`;
    button.disabled = false;
  }
  button.addEventListener('click', () => window.print());
  compose().catch(() => {status.textContent = '문서를 불러오지 못했습니다. 새로고침하거나 상단 PDF 바로 다운로드를 이용해주세요.';});
})();
