const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'ai-operator/index.html'), 'utf8');

assert(html.includes('AI로 업무를 자동화하고,'))
assert(html.includes('통합 디자인') || html.includes('디자이너 인턴 · 4개월'))
assert.equal((html.match(/class="work-card"/g)||[]).length,4)
for(const name of ['MARKET_HUB','Roomly','NOVA','HAXLAB'])assert(html.includes('<h3>'+name+'</h3>'))
assert(html.indexOf('id="automation"')<html.indexOf('id="work"'))
assert(html.includes('자동화 설계 예시'))
assert.equal((html.match(/data-stage="/g)||[]).length,5)
assert.equal((html.match(/role="tabpanel"/g)||[]).length,3)
assert(!/생산성\s*\d+%|100%\s*자동화|무인\s*운영\s*달성/.test(html))
for (const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
  const url = match[1].split(/[?#]/)[0];
  if (/^(https?:|mailto:)/.test(url)) continue;
  assert(fs.existsSync(path.resolve(root, 'ai-operator', url)), `Missing local asset: ${url}`);
}
console.log('PASS: AI automation examples, four projects and assets')
