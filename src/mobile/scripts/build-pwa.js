// 05-12-2026 builds the installable web app (PWA) into site/app/. Samsung/Android: open site/app/ in Chrome or Samsung Internet -> "Install app".
// same web code as desktop, no APK and no store needed. needs https (or localhost) because of the service worker.
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const out = path.join(root, 'site', 'app');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const FILES = ['app.js', 'features.js', 'menu.js', 'calendar.js', 'friends.js', 'configs.js', 'style.css', 'bg-dark.svg', 'bg-light.svg', 'icon.png'];

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of FILES) fs.copyFileSync(path.join(root, f), path.join(out, f));
fs.copyFileSync(path.join(__dirname, '..', 'mobile.css'), path.join(out, 'mobile.css'));

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const edits = [
  ['<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n  <meta name="theme-color" content="#12141c">\n  <link rel="manifest" href="manifest.webmanifest">\n  <link rel="icon" href="icon.png">'],
  ['<link rel="stylesheet" href="style.css">', '<link rel="stylesheet" href="style.css">\n  <link rel="stylesheet" href="mobile.css">'],
  ['<script src="features.js"></script>', '<script src="pwa-register.js"></script>\n  <script src="features.js"></script>']
];
for (const [a, b] of edits) {
  if (!html.includes(a)) { console.error('index.html changed, cannot patch: ' + a); process.exit(1); }
  html = html.replace(a, b);
}
fs.writeFileSync(path.join(out, 'index.html'), html);

fs.writeFileSync(path.join(out, 'pwa-register.js'), "if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});\n");
fs.writeFileSync(path.join(out, 'manifest.webmanifest'), JSON.stringify({
  name: 'Life-Improvements', short_name: 'Life', description: 'Score, habits, todos, routine, calendar and more. Free and offline.',
  start_url: './index.html', scope: './', display: 'standalone', orientation: 'portrait', background_color: '#12141c', theme_color: '#12141c',
  icons: [{ src: 'icon.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: 'icon.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }]
}, null, 2));
const shell = ['./', 'index.html', 'pwa-register.js', 'manifest.webmanifest', 'mobile.css', ...FILES];
fs.writeFileSync(path.join(out, 'sw.js'), `// offline cache, cache name changes with every version so updates arrive
const CACHE = 'lia-${pkg.version}';
const SHELL = ${JSON.stringify(shell)};
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
`);
console.log('site/app ready (' + (FILES.length + 5) + ' files), version ' + pkg.version);
