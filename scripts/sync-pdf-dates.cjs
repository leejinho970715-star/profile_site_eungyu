/* Runs on both hosting builds. Hash PDFs, not file mtimes or deployment time. */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');

function koreaDate(value = new Date()) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) throw new Error('Invalid PDF update timestamp');
  return new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit'}).format(date);
}
function hashPdf(filename) {
  const bytes = fs.readFileSync(filename);
  if (bytes.subarray(0, 5).toString() !== '%PDF-') throw new Error(`Invalid PDF: ${filename}`);
  return crypto.createHash('sha256').update(bytes).digest('hex');
}
function gitDateForPaths(root, files) {
  const git = args => execFileSync('git', args, {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim();
  // Local uploads can be synchronized before committing. CI always uses the
  // actual PDF commit, never the date of an unrelated later site deployment.
  if (git(['status', '--porcelain', '--', ...files])) return koreaDate();
  if (git(['rev-parse', '--is-shallow-repository']) === 'true') {
    // Vercel can read recent commits but may not have remote fetch credentials.
    // Exclude the shallow boundary, where every file looks newly added.
    const boundary = fs.readFileSync(path.resolve(root, git(['rev-parse', '--git-path', 'shallow'])), 'utf8').trim().split(/\s+/);
    const recent = git(['log', '-1', '--format=%cI', 'HEAD', ...boundary.map(id => '^' + id), '--', ...files]);
    if (recent) return koreaDate(recent);
    // Fetch commit history without downloading every old version of large PDFs.
    git(['fetch', '--unshallow', '--filter=blob:none', 'origin']);
  }
  const timestamp = git(['log', '-1', '--format=%cI', '--', ...files]);
  if (!timestamp) throw new Error('Cannot find the PDF upload commit; refusing to invent a date.');
  return koreaDate(timestamp);
}
function sync(root, dateForPaths = files => gitDateForPaths(root, files)) {
  const metadataPath = path.join(root, 'assets/pdf-dates.json');
  const previous = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
  const files = Object.fromEntries(fs.readdirSync(path.join(root, 'assets/pdfs')).filter(name => name.toLowerCase().endsWith('.pdf')).map(name => `assets/pdfs/${name}`).filter(name => name !== previous.snapshot.file).sort().map(name => [name, hashPdf(path.join(root, name))]));
  const changed = [...new Set([...Object.keys(previous.files), ...Object.keys(files)])].filter(name => previous.files[name] !== files[name]);
  const metadata = {...previous, files, snapshot: {...previous.snapshot}};
  if (changed.length) metadata.portfolioUpdatedAt = [previous.portfolioUpdatedAt, dateForPaths(changed)].sort().at(-1);
  const snapshotHash = hashPdf(path.join(root, previous.snapshot.file));
  if (snapshotHash !== previous.snapshot.sha256) {
    metadata.snapshot.generatedAt = [previous.snapshot.generatedAt, dateForPaths([previous.snapshot.file])].sort().at(-1);
    metadata.snapshot.sha256 = snapshotHash;
  }
  const htmlPath = path.join(root, 'index.html');
  let html = fs.readFileSync(htmlPath, 'utf8');
  for (const [attribute, value] of [['data-portfolio-pdf-date', metadata.portfolioUpdatedAt], ['data-snapshot-pdf-date', metadata.snapshot.generatedAt]]) {
    const pattern = new RegExp(`<time ${attribute} datetime="[^"]+">[^<]+</time>`, 'g');
    if (!pattern.test(html)) throw new Error(`Missing homepage date marker: ${attribute}`);
    html = html.replace(pattern, `<time ${attribute} datetime="${value}">${value.replaceAll('-', '.')}</time>`);
  }
  fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2) + '\n');
  fs.writeFileSync(htmlPath, html);
  return {metadata, changed};
}
if (require.main === module) {
  const result = sync(path.resolve(__dirname, '..'));
  console.log(`PDF dates synchronized: portfolio ${result.metadata.portfolioUpdatedAt}, summary ${result.metadata.snapshot.generatedAt}; ${result.changed.length} source PDF changes.`);
}
module.exports = {sync, koreaDate};
