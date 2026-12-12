// copies the shared web code from the desktop project into mobile/www and adds the mobile bridge. run: npm run build:www
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const out = path.join(__dirname, '..', 'www');
const FILES = ['app.js', 'features.js', 'menu.js', 'calendar.js', 'friends.js', 'configs.js', 'style.css', 'bg-dark.svg', 'bg-light.svg', 'icon.png'];

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of FILES) fs.copyFileSync(path.join(root, f), path.join(out, f));
for (const f of ['mobile-shim.js', 'mobile.css']) fs.copyFileSync(path.join(__dirname, '..', f), path.join(out, f));

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const edits = [
  ['<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'],
  ['<link rel="stylesheet" href="style.css">', '<link rel="stylesheet" href="style.css">\n  <link rel="stylesheet" href="mobile.css">'],
  ['<script src="features.js"></script>', '<script src="mobile-shim.js"></script>\n  <script src="features.js"></script>']
];
for (const [a, b] of edits) {
  if (!html.includes(a)) { console.error('index.html changed, cannot patch: ' + a); process.exit(1); }
  html = html.replace(a, b);
}
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log('mobile/www ready (' + (FILES.length + 3) + ' files)');
