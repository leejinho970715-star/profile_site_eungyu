const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const {pathToFileURL} = require('node:url');
const {sync, koreaDate} = require('../scripts/sync-pdf-dates.cjs');
const tempParent = path.resolve(__dirname, '../tmp/pdf-date-tests');
fs.mkdirSync(tempParent, {recursive: true});
const root = fs.mkdtempSync(path.join(tempParent, 'case-'));
fs.mkdirSync(path.join(root, 'assets/pdfs'), {recursive: true});
const portfolioPath = 'assets/pdfs/personal.pdf';
const summaryPath = 'assets/pdfs/summary.pdf';
const writePdf = (name, value) => fs.writeFileSync(path.join(root, name), `%PDF-1.4\n${value}`);
const hash = name => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, name))).digest('hex');
writePdf(portfolioPath, 'portfolio v1');
writePdf(summaryPath, 'summary v1');
fs.writeFileSync(path.join(root, 'assets/pdf-dates.json'), JSON.stringify({schemaVersion:1,timeZone:'Asia/Seoul',portfolioUpdatedAt:'2026-10-14',files:{[portfolioPath]:hash(portfolioPath)},snapshot:{file:summaryPath,generatedAt:'2026-10-14',sha256:hash(summaryPath)}}));
fs.writeFileSync(path.join(root, 'index.html'), '<time data-portfolio-pdf-date datetime="2026-10-14">2026.10.14</time><time data-snapshot-pdf-date datetime="2026-10-14">2026.10.14</time>');

assert.equal(koreaDate('2026-10-14T16:00:00Z'), '2026-10-15');
assert.equal(koreaDate('2026-10-14T14:59:59Z'), '2026-10-14');
const noDateLookup = () => {throw new Error('Unchanged PDFs must not consult build time or Git');};
assert.equal(sync(root, noDateLookup).metadata.portfolioUpdatedAt, '2026-10-14');
writePdf(portfolioPath, 'portfolio v2');
const changed = sync(root, files => {assert.deepEqual(files,[portfolioPath]);return '2026-10-15';});
assert.equal(changed.metadata.portfolioUpdatedAt, '2026-10-15');
assert.equal(changed.metadata.snapshot.generatedAt, '2026-10-14');
assert(fs.readFileSync(path.join(root, 'index.html'),'utf8').includes('>2026.10.15</time>'));
// Rebuilding or changing text/image files must keep the PDF upload date.
fs.writeFileSync(path.join(root, 'copy.txt'), 'unrelated site edit');
assert.equal(sync(root, noDateLookup).metadata.portfolioUpdatedAt, '2026-10-15');
writePdf('assets/pdfs/new-project.pdf', 'new project');
assert.equal(sync(root, () => '2026-10-16').metadata.portfolioUpdatedAt, '2026-10-16');
// Simulate a removed upload without deleting user data: replace fixture state
// with an extra previous filename that was never written to disk.
const statePath=path.join(root,'assets/pdf-dates.json');
const state=JSON.parse(fs.readFileSync(statePath,'utf8'));
state.files['assets/pdfs/removed.pdf']='old-hash';
fs.writeFileSync(statePath,JSON.stringify(state));
assert.equal(sync(root, () => '2026-10-17').metadata.portfolioUpdatedAt, '2026-10-17');
writePdf(summaryPath, 'summary v2');
const summaryOnly=sync(root,files=>{assert.deepEqual(files,[summaryPath]);return '2026-10-18';});
assert.equal(summaryOnly.metadata.portfolioUpdatedAt, '2026-10-17');
assert.equal(summaryOnly.metadata.snapshot.generatedAt, '2026-10-18');
assert.equal(sync(root,noDateLookup).changed.length,0);
// Verify the real Git resolver, including a later non-PDF commit and a shallow
// hosting checkout. All repositories and files are disposable test fixtures.
const git = (args, date) => execFileSync('git',args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe'],env:{...process.env,...(date?{GIT_AUTHOR_DATE:date,GIT_COMMITTER_DATE:date}:{})}}).trim();
git(['init']); git(['config','user.name','PDF Date Test']); git(['config','user.email','pdf-test@example.invalid']);
git(['add','.']); git(['commit','-m','Baseline fixture'],'2026-10-18T12:00:00Z');
writePdf(portfolioPath, 'portfolio v3'); git(['add',portfolioPath]); git(['commit','-m','Upload replacement PDF'],'2026-10-19T16:00:00Z');
fs.writeFileSync(path.join(root,'copy.txt'),'later text edit'); git(['add','copy.txt']); git(['commit','-m','Unrelated text change'],'2026-10-21T12:00:00Z');
const shallow = fs.mkdtempSync(path.join(tempParent,'shallow-'));
execFileSync('git',['clone','--depth','1',pathToFileURL(root).href,shallow],{stdio:['ignore','pipe','pipe']});
assert.equal(sync(shallow).metadata.portfolioUpdatedAt,'2026-10-20');
assert.equal(sync(root).metadata.portfolioUpdatedAt,'2026-10-20');
assert.equal(sync(shallow,noDateLookup).changed.length,0);
console.log('PASS: content changes, stable rebuilds, separate summary date, Korean timezone, real Git dates and shallow CI history.');
