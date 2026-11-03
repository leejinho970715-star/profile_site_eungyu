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
    cover.append(el('p', '프로덕트 UX/UI 기획 디자이너', 'cover-role'));
    cover.append(el('p', '논리적 설계 위에\n감각을 더하는 디자인.', 'cover-statement'));
    cover.append(image(source.querySelector('.hero-astronaut img'), 'cover-astronaut'));
    cover.append(el('p', '“왜?”에는 기획으로, “어떻게?”에는 UI로 답합니다.', 'cover-quote'));
    cover.append(el('p', text(about.querySelector('.body')), 'cover-intro'));
    const stats = copy(about.querySelector('.stats')); stats.className = 'print-stats'; cover.append(stats);
    const info = el('div', '', 'cover-info');
    info.append(el('p', 'leejinho970715@gmail.com'), el('p', 'eight-tau-19.vercel.app'), el('p', `포트폴리오 PDF 기준일 · ${updated}`)); cover.append(info);

    const resume = page('PROFILE & RESUME', '프로필 이력서');
    resume.append(image(about.querySelector('.portrait img'), 'resume-image'));

    const process = page('PLAN / DESIGN / DELIVER', '기획에서 실행까지');
    const steps = el('div', '', 'process-grid');
    source.querySelectorAll('.intro-step').forEach((step, i) => {
      const card = el('article', '', 'process-card');
      card.append(image(step.querySelector('img')), el('span', `0${i + 1}`, 'kicker'), el('h3', text(step.querySelector('h2'))), el('p', text(step.querySelector('p')))); steps.append(card);
    }); process.append(steps);
    process.append(el('h3', '디자인 역량', 'subheading'));
    const capabilities = el('ul', '', 'capability-list');
    source.querySelectorAll('.cap-list article').forEach(item => {
      const row = el('li'); row.append(el('strong', text(item.querySelector('h3'))), el('span', text(item.querySelector('p')))); capabilities.append(row);
    }); process.append(capabilities);
    const toolsPage = page('TOOLS & WORKFLOW', '아이디어를 현실로 만드는 도구들');
    toolsPage.classList.add('tools-page');
    toolsPage.append(el('p', text(source.querySelector('.tools-intro>.body')), 'page-note'));
    const tools = el('div', '', 'tools-grid');
    source.querySelectorAll('.tool-group').forEach(group => {
      const item = el('div'); item.append(el('h4', text(group.querySelector('h3'))));
      const badges = el('div', '', 'print-tool-badges');
      const special = {'ti-4':'codex-terminal.svg','ti-6':'githubcopilot.svg','ti-higgsfield':'higgsfield.svg','ti-naver':'naver-blog.ico','ti-instagram':'instagram.png','ti-x':'x.png','ti-linkedin':'linkedin.png','ti-buffer':'buffer.png','ti-supabase':'supabase.svg'};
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
      const personalPdf = source.querySelector('a[href="assets/pdfs/lee-eungyu-personal.pdf"]');
      if (personalPdf) documents.append(link(personalPdf));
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
      featured.append(el('p', text(card.querySelector('.case-tag')), 'kicker'), image(card.querySelector('img'), 'featured-image'), el('h3', text(card.querySelector('h4')), 'subheading'));
      const context = copy(card.querySelector('.case-content dl')); context.className = 'case-context'; featured.append(context);
      const notes = el('div', '', 'print-design-notes');
      notes.append(el('h3', '작업 의도 · 역할 · 결과'), copy(card.querySelector('.design-notes dl'))); featured.append(notes);
      const resources = el('div', '', 'resource-links'); card.querySelectorAll('.case-actions a').forEach(a => resources.append(link(a))); featured.append(resources);
    });

    const product=source.querySelector('[data-personal-product]');
    if(product){
      const productPage=page('PERSONAL PRODUCT / DEMO', 'ENOTE-LABS · 이노트랩스');
      productPage.append(image(product.querySelector('img'),'featured-image'));
      product.querySelectorAll('.project-copy>p').forEach(p=>productPage.append(el('p',text(p),'page-note')));
      const notes=el('div','','print-design-notes');notes.append(copy(product.querySelector('.design-notes dl')));productPage.append(notes);
      const resources=el('div','','resource-links');resources.append(link(product.querySelector('.project-img')));resources.firstChild.textContent='제품 데모 살펴보기 ↗';productPage.append(resources);
    }
    const projects = [...source.querySelectorAll('.project:not([data-personal-product])')];
    for (let start = 0; start < projects.length; start += 4) {
      const archive = page('PROJECT ARCHIVE', `프로젝트 모아보기 ${start / 4 + 1} / ${Math.ceil(projects.length / 4)}`);
      archive.append(el('p', '실무 8개(기업별 2묶음) · 개인 13개(웹 12개·개인 프로덕트 1개) · 팀 2개. 상세 작업 기록과 인터랙션은 웹사이트에서 확인할 수 있습니다.', 'page-note'));
      const grid = el('div', '', 'archive-grid');
      projects.slice(start, start + 4).forEach(project => {
        const card = el('article', '', 'archive-card');
        card.append(image(project.querySelector('img')), el('span', text(project.querySelector('.project-copy>span')), 'kicker'), el('h3', text(project.querySelector('h3'))), el('p', text(project.querySelector('.project-copy>p'))));
        const resources = el('div', '', 'archive-links');
        const primary = project.querySelector('.project-img');
        const primaryLink = el('a', primary.href?.includes('.pdf') ? '포트폴리오 PDF ↗' : '라이브 사이트 ↗');
        primaryLink.href = new URL(primary.getAttribute('href'), site).href;
        card.append(primaryLink);
        project.querySelectorAll('.project-resources a').forEach(a => resources.append(link(a)));
        card.append(resources); grid.append(card);
      }); archive.append(grid);
    }

    const ione = source.querySelector('#ione-renewal');
    if (ione) {
      const ionePage=page('DESIGN TO IMPACT / I-ONE SOFTBANK', '제품 이해를 돕는 디자인과 상담 전 탐색 설계');
      ionePage.classList.add('print-ione');
      ionePage.append(el('p', text(ione.querySelector('.ione-intro')), 'page-note'));
      const changes=el('div','','print-ione-changes');
      ione.querySelectorAll('.ione-improvements article').forEach(card=>changes.append(copy(card)));
      const scope=el('p',text(ione.querySelector('.ione-verification-note')),'page-note');
      const links=el('div','','resource-links');ione.querySelectorAll('.ione-study-actions a').forEach(a=>links.append(link(a)));
      ionePage.append(changes,scope,links);
    }

    const careerPage = page('SOCIAL EXPERIENCE', '사회 경험과 담당 업무');
    const careerCards = el('div', '', 'print-career-list');
    source.querySelectorAll('.career-grid article').forEach(card => careerCards.append(copy(card)));
    careerPage.append(careerCards, el('p', text(source.querySelector('.evidence-source')), 'page-note'));
    const evidencePage = page('INTENT / OUTPUT / EVIDENCE', '작업 의도와 확인한 결과');
    const evidenceCards = el('div', '', 'print-evidence-list');
    source.querySelectorAll('.outcome-grid article').forEach(card => {
      const item=copy(card); card.querySelectorAll('p').forEach((p,i)=>{if(p.classList.contains('evidence-note'))item.querySelectorAll('p')[i].className='evidence-note';}); item.querySelectorAll('a').forEach(a=>a.href=new URL(a.getAttribute('href'), site).href); evidenceCards.append(item);
    }); evidencePage.append(evidenceCards);

    const experience = page('EXPERIENCE & RECOGNITION', '실무 경험과 수상');
    const companyNotes = copy(source.querySelector('.experience-notes')); companyNotes.className = 'company-notes'; experience.append(companyNotes);
    const directory = el('div', '', 'directory-grid');
    source.querySelectorAll('.company-sites').forEach(group => {
      const item = el('div'); item.append(el('h3', text(group.querySelector('h4'))));
      group.querySelectorAll('a').forEach(a => item.append(link(a, true))); directory.append(item);
    }); experience.append(directory);
    const awards = el('div', '', 'awards-grid');
    source.querySelectorAll('.award-title').forEach(award => {
      const item = el('article'); const img = el('img'); img.src = new URL(award.dataset.document, site).href; img.alt = award.dataset.title;
      item.append(img, el('h3', award.dataset.title)); awards.append(item);
    }); experience.append(awards);

    const story = page('ABOUT MY JOURNEY', '사용자를 이해하고, 작동하는 경험으로');
    source.querySelectorAll('.story-panel').forEach(panel => {
      const chapter = el('article', '', 'story-chapter'); chapter.append(el('h3', text(panel.querySelector('h3'))));
      panel.querySelectorAll('p').forEach(p => chapter.append(el('p', text(p)))); story.append(chapter);
    });
    story.append(el('h3', '함께 더 나은 사용자 경험을 설계해요.', 'subheading'), el('p', '프로젝트와 채용 관련 문의: leejinho970715@gmail.com'));
    const contacts = el('div', '', 'print-contacts');
    source.querySelectorAll('.contact-resource').forEach(resource => {
      const a = el('a'); a.href = resource.href;
      a.append(image(resource.querySelector('img')), el('strong', text(resource.querySelector('h3'))), el('p', text(resource.querySelector('p'))), el('small', a.href.replace(/^https:\/\//, ''), 'link-url')); contacts.append(a);
    }); story.append(contacts);
    story.append(el('p', '정적인 PDF에서는 모션·챗봇·호버 미리보기가 제공되지 않습니다. 프로젝트 화면과 상세 PDF는 문서의 링크를 통해 확인해주세요.', 'page-note'));

    const pages = [...output.children];
    pages.forEach((section, i) => {
      const footer = el('footer', '', 'page-footer');
      footer.append(el('span', 'LEE EUNGYU · UX/UI PORTFOLIO'), el('span', `${String(i + 1).padStart(2, '0')} / ${pages.length}`)); section.append(footer);
    });
    await document.fonts.ready;
    await Promise.all([...output.querySelectorAll('img')].map(img => img.decode().catch(() => {})));
    document.documentElement.dataset.printReady = 'true';
    status.textContent = `${pages.length}페이지의 A4 인쇄용 문서가 준비되었습니다. 포트폴리오 PDF 기준일: ${updated}. 다운로드 요약본 생성일: ${snapshotDate}.`;
    button.disabled = false;
  }
  button.addEventListener('click', () => window.print());
  compose().catch(() => {status.textContent = '문서를 불러오지 못했습니다. 새로고침하거나 상단 PDF 바로 다운로드를 이용해주세요.';});
})();
