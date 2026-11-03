const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const ux=fs.readFileSync(path.join(root,'index.html'),'utf8');
const ax=fs.readFileSync(path.join(root,'ai-operator/index.html'),'utf8');
for(const html of [ux,ax]){
  assert.equal((html.match(/id="ione-renewal"/g)||[]).length,1,'One I-ONE case location');
  assert(!html.includes('id="evidence"'),'No duplicated evidence section');
  assert(html.includes('reading-flow.css'),'Disclosure and hidden-state styles load');
  assert(html.includes('interaction-cues.css'),'Unopened controls have a shared visual cue');
}
assert.equal((ux.match(/ open data-default-open/g)||[]).length,4,'The four requested UX/UI sections start open');
assert(!/<details[^>]*\sopen(?:\s|>)/.test(ax),'AX/DX secondary records remain closed unless requested');
assert(!ux.includes('3,771회'),'Unrelated blog metrics do not appear on UX/UI');
assert(ax.includes('channel-record'),'Channel record remains available on AX/DX');
assert.equal((ux.match(/ data-overflow-project/g)||[]).length,10,'All additional personal projects remain reachable');
assert.equal((ax.match(/ data-priority/g)||[]).length,6,'Six varied AX/DX examples appear first');
const print=fs.readFileSync(path.join(root,'print.js'),'utf8');
assert(print.includes('selectedLinks.has'),'Printed archive omits repeated selected projects');
assert(!print.includes("page('PROFILE & RESUME'"),'No repeated resume-image page');
assert(!print.includes("page('INTENT / OUTPUT / EVIDENCE'"),'No repeated evidence page');
console.log('PASS: single case locations, progressive project lists, focused blog context and deduplicated print composition.');
