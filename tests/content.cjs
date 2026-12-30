const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert(html.includes('<b>8</b><span>실무 프로젝트<br>세부 항목 기준</span>'));
assert(html.includes('01 실무 프로젝트 <b>8</b>'));
assert(html.includes('aria-pressed="false">실무 8</button>'));
assert(html.includes('aria-pressed="true">전체 34</button>'));
assert(html.includes('실무 8개는 2개 기업 포트폴리오로 묶어 소개합니다.'));
assert.equal((html.match(/class="intro-step(?: is-active)?"/g)||[]).length,4);
assert(html.indexOf('id="main-visual"') < html.indexOf('id="featured"'));
assert(html.indexOf('id="featured"') < html.indexOf('id="about"'));
assert(html.indexOf('id="main-visual"') < html.indexOf('id="process"'));
assert(html.indexOf('id="process"') < html.indexOf('id="featured"'));
assert.equal((html.match(/class="case-card"/g)||[]).length,6);
assert.deepEqual([...html.matchAll(/class="case-tag">[^<]*<\/span><h3>([^<]+)/g)].map(m=>m[1]),['IKEA ROOM STUDIO','N서울타워','FASHION DISCOVERY LAB','HAXLAB','NOVA','NEXA-ROBOTICS']);
assert.deepEqual([...html.matchAll(/role="tab" aria-controls="look-.*?>([^<]+)/g)].map(m=>m[1]),['DID MALL','UNUSUAL AGO','MOOD WEAR']);
for (const url of ['https://erptest-jet.vercel.app/', 'https://proposalweb-plum.vercel.app/']) assert.equal(html.split(`href="${url}"`).length - 1, 1, 'I-ONE links have a single company-directory location');
assert(!/\d+(?:\.\d+)?\s*(?:MB|KB|GB)\b/.test(html));
assert.equal((html.match(/class="design-notes"/g)||[]).length,22);
assert(html.includes('과정·검증 범위 자세히 보기'));
assert(!html.includes('설계 관점 · 가설 초안'));
assert(html.includes('id="experience"') && !html.includes('id="evidence"'));
assert(!html.includes('3,771회'));
assert(html.includes('data-overflow-project'));
assert(html.includes('id="personal-more"'));
assert(html.includes('KH정보교육원'));
assert(html.includes('https://blog.naver.com/PostList.naver?blogId=eungyulee_97&amp;categoryNo=1'));
assert(html.includes('<h3>디자인 일기장</h3>'));
assert(html.includes('<b>6개월</b><span>2개 기업<br>통합 디자인 인턴</span>'));
assert(html.includes('통합 디자인 인턴 · 4개월</span><h3>엘케이브라더스'));
assert(!html.includes('엘케이브라더스 · 2개월'));
assert(!html.includes('웹에이전시') && !html.includes('웹 에이전시'));
assert.equal((html.match(/data-work-category="/g)||[]).length,3);
assert(html.includes('mailto:leejinho970715@gmail.com'));
assert(!html.includes('https://leejinho970715-star.github.io/-/'));
assert(html.includes('href="#featured">대표 프로젝트로 건너뛰기 ↓'));
assert(!html.includes('class="hero-sequence"'));
assert(html.includes('assets/uxui-astronaut-20260924.png'));
assert(html.includes('<h3>디자인 Tool</h3>'));
for(const title of ['서비스 · 프로덕트 기획','프로덕트 UX/UI 디자인','콘텐츠 · 커뮤니케이션','AI 활용 · 실행','웹 퍼블리싱']) assert(html.includes(`<h3>${title}</h3>`));
const introCss=fs.readFileSync(path.join(root,'intro.css'),'utf8');
for(const match of introCss.matchAll(/url\("(assets\/[^\"]+)"\)/g)) assert(fs.existsSync(path.join(root,match[1])),`Missing CSS asset: ${match[1]}`);
assert(!/faviog|favicon-generator|1OR2ymg7SXSJA9PBsSH4mOpVvsuBomlZ9/i.test(html));
assert.equal((html.match(/class="project"/g) || []).length, 28);
assert(html.includes('02 개인 프로젝트 <b>24</b>'));
for (const [title, url, image] of [
['EMOTION LABS', 'https://emotion-labs.vercel.app/', 'assets/emotion-labs-v2.png'],
  ['UNKNOWN', 'https://unknown-eosin-seven.vercel.app/', 'assets/unknown-20260930.png'],
  ['ORBIT ART MUSEUM', 'https://orbit-art-museum.vercel.app/', 'assets/orbit-art-museum.png'],
  ['NOVA', 'https://virtual-trading-platform-rho.vercel.app/nova/', 'assets/nova.png'],
  ['HAXLAB', 'https://haxlab-ten.vercel.app/', 'assets/haxlab.png'],
  ['우동한사발', 'https://a-bowl-of-udon.vercel.app/', 'assets/site-previews/a-bowl-of-udon.jpg'],
  ['NEXA-ROBOTICS', 'https://nexa-robotics-three.vercel.app/', 'assets/nexa-robotics-20261216.webp'],
  ['RAILWAY POPUP', 'https://nsrp-next-leejinho970715-stars-projects.vercel.app/', 'assets/railway-popup.webp'],
  ['DID MALL', 'https://didmall.vercel.app/', 'assets/did-mall.webp'],
  ['SYDM STUDIO', 'https://sydmstudio.vercel.app/', 'assets/sydm-studio-cover.webp'],
  ['CONNECT LABS', 'https://connect-labs-two.vercel.app/', 'assets/connect-labs.png']
]) {
  const card = [...html.matchAll(/<article class="project"[^>]*>[\s\S]*?<\/article>/g)].map(m=>m[0]).find(c=>c.includes(`<h3>${title}</h3>`));
  assert(card && card.includes(`href="${url}"`) && card.includes(`src="${image}"`));
}
assert(html.includes('href="https://unusual-ago.vercel.app/"'));
for (const match of html.matchAll(/(?:src|href|data-document)="(assets\/[^"]+)"/g)) {
  assert(fs.existsSync(path.join(root, match[1].split(/[?#]/)[0])), `Missing asset: ${match[1]}`);
}
for (const url of ['https://gpters-khaki.vercel.app/', 'https://n-seoul-main.vercel.app/intro.html', 'https://space-world-rosy.vercel.app/', 'https://synapse-labs-lmaw.vercel.app/', 'https://cloud-labs-brown.vercel.app/', 'https://n-seoul-tower.vercel.app/']) {
  assert(html.includes(`href="${url}"`), `Missing updated link: ${url}`);
}
for (const id of ['1Y1zDJps_9hbn9HsMFzslLdpoSL1ibTar', '1BS1de4a1T29yio-ib_vo8mzGgqly-SOj', '1HDqLg0HnyHBdH3jc2grOX9untQFQ4SlC']) assert(!html.includes(id));
for (const [label, file] of [['LKBROTHERS', 'lee-eungyu-lkbrothers.pdf'], ['I-ONE Softbank', 'lee-eungyu-ione-softbank.pdf'], ['Airbnb Marketing', 'lee-eungyu-airbnb-marketing.pdf'], ['N서울타워 결과보고서', 'lee-eungyu-n-seoul-tower-report.pdf']]) {
  assert(html.replace(/\?v=\d+(?=")/g, '').includes(`href="assets/pdfs/${file}" target="_blank"`), `Missing direct PDF: ${label}`);
  assert.equal(fs.readFileSync(path.join(root, 'assets/pdfs', file)).subarray(0, 5).toString(), '%PDF-');
}
assert(!html.includes('1F2LgAqJVbchIqUzNDiqAiSnE5XYNs1sI'));
assert(!html.includes('1Lksx22SdOy79sv8_UVfRO7Ye4VmF2l0_'));
assert.equal((html.match(/href="assets\/pdfs\/lee-eungyu-n-seoul-tower-report.pdf"/g) || []).length, 3);
const titles = [...html.matchAll(/<div class="project-copy reveal"><span>[^<]+<\/span><h3>([^<]+)<\/h3>/g)].map(m => m[1]);
assert.deepEqual(titles, ['LKBROTHERS','I-ONE Softbank','ENOTE-LABS (이노트랩스)','STYLE-LENS (스타일렌즈)','IKEA ROOM STUDIO','GPTers Renewal','N Seoul Tower','Space World','SYNAPSE LABS','CLOUD LABS','UNUSUAL AGO','UNKNOWN','CONNECT LABS','EMOTION LABS','ORBIT ART MUSEUM','NOVA','HAXLAB','SYDM STUDIO','DID MALL','RAILWAY POPUP','NEXA-ROBOTICS','우동한사발','Roomly','MOOD WEAR','JUST TALK','마켓 허브 (market_hub)','Airbnb Marketing','N서울타워 팀프로젝트']);
const directory = html.match(/<section class="internship-sites"[\s\S]*?<\/section>/)[0];
const archive = html.match(/<div class="archive reveal">[^\n]+/)[0];
assert(archive.includes('<span>KDT 프로젝트</span>'));
assert(!html.includes('lee-eungyu-personal.pdf'));
assert(html.includes('href="https://roomly-three-rouge.vercel.app/"'));
assert(html.includes('src="assets/roomly-cover.png"'));
assert(archive.includes('N서울타워 팀프로젝트 결과보고서 PDF'));
assert(archive.includes('assets/pdfs/lee-eungyu-n-seoul-tower-report.pdf'));
assert.equal((archive.match(/<a /g)||[]).length, 2);
assert(archive.includes('assets/pdfs/lee-eungyu-airbnb-marketing.pdf'));
const directoryLinks = [...directory.matchAll(/<a\b[^>]*\bhref="([^"]+)"[^>]*><span><strong>([^<]+)<\/strong>/g)].map(m => [m[2],m[1]]);
assert.equal((directory.match(/data-og-image="assets\/site-previews\//g)||[]).length, 12);
for(const match of directory.matchAll(/data-og-image="([^"]+)"/g)) assert(fs.existsSync(path.join(root,match[1])));
assert.deepEqual(directoryLinks, [
  ['SPLA LABS', 'https://spla-labs.vercel.app/'],
  ['TODL', 'https://splalabs.xyz/todl'],
  ['엘케이브라더스', 'https://lkbrothers.vercel.app/'],
  ['Tissue Box','https://spla-labs.vercel.app/tissue-box.html'],
  ['SPLA LABS 뉴스레터','https://leejinho970715-star.github.io/SPLA-LABS/newsletter/'],
  ['AX/DX 레벨 체크리스트', 'https://axdx-test.vercel.app/'],
  ['아이원디지털웨어', 'https://digital-ware-two.vercel.app/'],
  ['아이원소프트뱅크', 'https://soft-bank-beta.vercel.app/'],
  ['이음스퀘어', 'https://eeumm.vercel.app/'],
  ['ERP 가상 컨설팅 웹', 'https://erptest-jet.vercel.app/'],
  ['제안서 라이브러리', 'https://proposalweb-plum.vercel.app/'],
  ['CRM 대시보드', 'https://crm-sand-five.vercel.app/#home']
]);
assert(html.indexOf('class="internship-sites"') > html.indexOf('id="internship-work"'));
assert(html.indexOf('class="internship-sites"') < html.indexOf('id="personal-work"'));
console.log('PASS: 28 projects, 12 company directory links, source order, assets, no FAVIOG references.');

assert(html.includes('href="https://mood-wear.vercel.app/"'));
assert(html.includes('src="assets/mood-wear-cover.png"'));
assert(html.includes("https://justtalk-club.vercel.app/") && html.includes("assets/just-talk-og.jpg") && html.includes("미국식 캐주얼 디자인"));
assert(html.includes("https://markethub-beta-three.vercel.app/") && html.includes("assets/market-hub-og.png"));

assert.equal((html.match(/data-personal-product/g)||[]).length,3);
assert(html.includes('id="ikea-room-studio"'));
