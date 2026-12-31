const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const ux=fs.readFileSync(path.join(root,'index.html'),'utf8');
const ax=fs.readFileSync(path.join(root,'ai-operator/index.html'),'utf8');

for(const html of [ux,ax]){
 assert(!/id="ione-renewal"|data-personal-product|ENOTE-LABS|STYLE-LENS|lee-eungyu-(ione|lkbrothers)|#shortform/i.test(html))
 assert(html.includes('glance-metrics')&&html.includes('glance-cards'))
 for(const name of ['엘케이브라더스','아이원소프트뱅크','사회조사분석사 2급','컴퓨터활용능력 2급'])assert(html.includes(name))
 assert(html.includes('interaction-cues.css'))
 for(const link of html.matchAll(/href="#([^"]+)"/g))assert(html.includes('id="'+link[1]+'"'),link[1])
}
for(const name of ['문제 정의','기획 의도','해결 과정','결과']){
 assert.equal(ux.split('<dt>'+name+'</dt>').length-1,7)
 assert.equal(ax.split('<dt>'+name+'</dt>').length-1,4)
}
const print=fs.readFileSync(path.join(root,'print.js'),'utf8');
assert(print.includes('selectedLinks.has'),'Printed archive omits repeated selected projects');
assert(!print.includes("page('PROFILE & RESUME'"),'No repeated resume-image page');
assert(!print.includes("page('INTENT / OUTPUT / EVIDENCE'"),'No repeated evidence page');
console.log('PASS: summaries and visible four-step projects')
