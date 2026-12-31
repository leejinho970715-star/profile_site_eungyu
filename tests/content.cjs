const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const titles=[...html.matchAll(/class="case-tag">[^<]*<\/span><h3>([^<]+)/g)].map(m=>m[1])
assert.deepEqual(titles,['N서울타워','3D ROOM STUDIO','MARKET_HUB','FASHION DISCOVERY LAB','NEXA-ROBOTICS','NOVA','HAXLAB'])
assert.equal((html.match(/class="intro-step(?: is-active)?"/g)||[]).length,4)
assert.deepEqual([...html.matchAll(/role="tab" id="[^"]+" [^>]+>([^<]+)/g)].map(m=>m[1]),['IKEA ROOM STUDIO','Roomly','DEFORM CODE','TYPEFIT16','MOOD WEAR'])
assert.equal((html.match(/<dt>개선 포인트/g)||[]).length,10)
assert.equal((html.match(/class="project"/g)||[]).length,0)
for(const img of html.matchAll(/(?:src|data-image)="(assets\/[^"]+)"/g))assert(fs.existsSync(path.join(root,img[1].split('?')[0])),img[1])
assert(html.includes('mailto:leejinho970715@gmail.com'))
assert(html.includes('assets/uxui-astronaut-20260924.png'))
assert(!/FAVIOG|GPTers Renewal|JUST TALK|data-overflow-project/i.test(html))
console.log('PASS: 7 featured cases, 5 tabs, no personal archive, local assets')
