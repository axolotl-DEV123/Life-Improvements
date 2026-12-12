// 04-12-2026 copies the built files from dist/ into site/downloads/ so the whole site/ folder can be put on any web host
const fs = require('fs'), path = require('path');
const want = ['Life-Improvements.exe', 'Life-Improvements-Setup.exe', 'Life-Improvements.AppImage'];
const out = path.join(__dirname, '..', 'site', 'downloads');
fs.mkdirSync(out, { recursive: true });
let n = 0;
for (const f of want) {
  const src = path.join(__dirname, '..', 'dist', f);
  if (fs.existsSync(src)) { fs.copyFileSync(src, path.join(out, f)); console.log('copied', f); n++; }
}
const apk = path.join(__dirname, '..', 'mobile', 'Life-Improvements.apk');
if (fs.existsSync(apk)) { fs.copyFileSync(apk, path.join(out, 'Life-Improvements.apk')); console.log('copied Life-Improvements.apk'); }
// 05-12-2026 source browser: copy the project source (as in the zip) to site/src + manifest + zip
const root = path.join(__dirname, '..'), srcOut = path.join(root, 'site', 'src');
const skip = ['node_modules', 'mobile/node_modules', 'dist', '.git', '.claude', 'graphify-out', 'site/app', 'site/downloads', 'site/src', 'mobile/www', 'mobile/android'];
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const full = path.join(d, e.name), rel = path.relative(root, full).split(path.sep).join('/');
    if (skip.some(s => rel === s || rel.startsWith(s + '/'))) continue;
    if (e.isDirectory()) walk(full); else if (!/.(exe|dmg|AppImage|apk|zip)$/i.test(e.name)) files.push(rel);
  }
})(root);
fs.rmSync(srcOut, { recursive: true, force: true });
for (const f of files) { fs.mkdirSync(path.dirname(path.join(srcOut, f)), { recursive: true }); fs.copyFileSync(path.join(root, f), path.join(srcOut, f)); }
fs.writeFileSync(path.join(srcOut, 'index.json'), JSON.stringify(files));
const zip = path.join(out, 'Life-Improvements-source.zip');
fs.rmSync(zip, { force: true });
const cp = require('child_process');
const z = process.platform === 'win32'   // 12-12-2026 windows tar.exe writes '/' paths, Compress-Archive wrote '\\'
  ? cp.spawnSync(path.join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-a', '-c', '-f', zip, '-C', srcOut, ...files], { stdio: 'inherit' })
  : cp.spawnSync('zip', ['-r', '-q', zip, '.'], { cwd: srcOut, stdio: 'inherit' });   // mac/linux need the zip command
console.log(z.status === 0 ? 'source zip written' : 'source zip skipped (could not create it)');
fs.copyFileSync(path.join(__dirname, '..', 'README.md'), path.join(__dirname, '..', 'site', 'README.md'));
console.log(n ? 'done: upload the site/ folder' : 'nothing found in dist/ - run npm run dist first');
