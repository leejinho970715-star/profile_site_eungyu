const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const titles=[...html.matchAll(/class="case-tag">[^<]*<\/span><h3>([^<]+)/g)].map(m=>m[1])
assert.deepEqual(titles,['3D ROOM STUDIO','N서울타워','FASHION DISCOVERY LAB','HAXLAB','NOVA','NEXA-ROBOTICS','MARKET_HUB'])
assert.equal((html.match(/class="intro-step(?: is-active)?"/g)||[]).length,4)
assert.deepEqual([...html.matchAll(/role="tab" id="[^"]+" [^>]+>([^<]+)/g)].map(m=>m[1]),['IKEA ROOM STUDIO','Roomly','DID MALL','UNUSUAL AGO','MOOD WEAR'])
for (const match of html.matchAll(/<article class="project"[\s\S]*?<\/article>/g))assert(/우동한사발|ORBIT ART MUSEUM/.test(match[0]))
assert.equal((html.match(/class="project"/g)||[]).length,2)
for(const img of html.matchAll(/(?:src|data-image)="(assets\/[^"]+)"/g))assert(fs.existsSync(path.join(root,img[1].split('?')[0])),img[1])
assert(html.includes('mailto:leejinho970715@gmail.com'))
assert(html.includes('assets/uxui-astronaut-20260924.png'))
assert(!/FAVIOG|GPTers Renewal|JUST TALK|data-overflow-project/i.test(html))
console.log('PASS: 7 featured cases, 5 tabs, 2 personal works, local assets')
