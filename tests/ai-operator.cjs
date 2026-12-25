const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'ai-operator/index.html'), 'utf8');
assert(html.includes('<title>서비스 기획 · 프로덕트 디자인 · AI 오퍼레이터 | 이은규</title>'));
assert(html.includes('<span>사용자를 이해하고,</span><em>서비스의 흐름과 화면을 설계합니다.</em>'));
assert(html.includes('영상 · 콘텐츠 제작'));
assert(html.includes('https://eight-tau-19.vercel.app/ai-operator/'));
assert.equal((html.match(/class="work-card"/g)||[]).length, 26);
assert.equal((html.match(/data-category="product"/g)||[]).length, 21);
for (const title of ['GPTers Renewal','N Seoul Tower','Space World','SYNAPSE LABS','CLOUD LABS','UNKNOWN','CONNECT LABS','ORBIT ART MUSEUM','HAXLAB','N서울타워 팀프로젝트']) assert(html.includes(`<h3>${title}</h3>`));
assert(html.includes('<p class="planning-role">서비스 기획 · 프로덕트 디자인 · AI 오퍼레이터</p>'));
assert(html.includes('AI를 활용해 기획부터 구현까지 연결하는 <strong>이은규</strong>'));
assert(html.includes('사회복지 전공과 취업 매니저 경험을 바탕으로'));
assert(html.includes('통합 디자인 인턴 · 4개월</span><h3>엘케이브라더스'));
assert(!html.includes('통합 디자인 인턴 · 2개월</span><h3>엘케이브라더스'));
assert(!html.includes('IT 회사에서 웹기획·PM'));
assert(html.includes('채널 운영 기록 보기 · 보조 경험'));
assert(!html.includes('id="evidence"'));
assert(html.includes('id="work-more"'));
assert.equal((html.match(/ data-priority/g)||[]).length,6);
assert(html.includes('팀장·기획/PM과 일부 디자인·개발'));
assert(html.includes('반복 업무는 자동화 흐름으로 연결합니다.'));
assert(html.includes('supabase.svg'));
assert.equal((html.match(/data-stage="/g)||[]).length, 5);
assert.equal((html.match(/role="tabpanel"/g)||[]).length, 3);
assert(html.includes('구성 예시이며 실시간 자동화 실행 화면은 아닙니다.'));
assert(html.includes('mailto:leejinho970715@gmail.com'));
assert(!/생산성\s*\d+%|100%\s*자동화|무인\s*운영\s*달성/.test(html));
for (const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
  const url = match[1].split(/[?#]/)[0];
  if (/^(https?:|mailto:)/.test(url)) continue;
  assert(fs.existsSync(path.resolve(root, 'ai-operator', url)), `Missing local asset: ${url}`);
}
const main = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replaceAll('\r\n','\n');
assert(main.includes('사용자를 이해하고,'));
assert(main.includes('서비스의 흐름과 화면을 설계합니다.'));
assert(main.includes('<span>Supabase</span>'));
assert(!/\d+(?:\.\d+)?\s*(?:MB|KB|GB)\b/.test(main));
console.log('PASS: separate AI route, 26 works (21 product/web), career and design background, automation, Supabase, no size labels.');

assert(!html.includes("lee-eungyu-personal.pdf"));
assert(html.includes("https://roomly-three-rouge.vercel.app/"));
assert(html.includes("../assets/roomly-cover.png"));

assert(html.includes("https://mood-wear.vercel.app/"));
assert(html.includes("../assets/mood-wear-cover.png"));
assert(html.includes("https://justtalk-club.vercel.app/") && html.includes("assets/just-talk-og.jpg") && html.includes("미국식 캐주얼 디자인"));
