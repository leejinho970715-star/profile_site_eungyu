const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'ai-operator/index.html'), 'utf8');
assert(html.includes('<title>가능성을 가동하는 AI 오퍼레이터 | 이은규</title>'));
assert(html.includes('가능성을 가동하는'));
assert(html.includes('<em>AI 오퍼레이터</em>'));
assert(html.includes('영상 · 콘텐츠 제작'));
assert(html.includes('https://eight-tau-19.vercel.app/ai-operator/'));
assert.equal((html.match(/class="work-card"/g)||[]).length, 6);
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
const preserved = execFileSync('git',['show','8269d67:index.html'],{cwd:root,encoding:'utf8'}).replaceAll('\r\n','\n');
assert.equal(main,preserved,'Existing UX/UI homepage must remain unchanged.');
console.log('PASS: separate AI operator route, 6 works, 5 stages, 3 blueprints, assets, original UX/UI homepage preserved.');
