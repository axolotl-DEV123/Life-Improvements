// 05-12-2026 builds mobile/Life-Improvements.apk (debug-signed, installable on any Android incl. Samsung) after "npx cap add android" + sync.
// needs Android Studio (SDK) and java on the PC. for a store release use a release keystore instead (see README).
'use strict';
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'android');
if (!fs.existsSync(dir)) { console.error('no android/ folder yet: run  npx cap add android  first'); process.exit(1); }
const win = process.platform === 'win32';
const r = spawnSync(win ? '.\\gradlew.bat' : './gradlew', ['assembleDebug'], { cwd: dir, stdio: 'inherit', shell: win });
if (r.status !== 0) process.exit(r.status || 1);
const apk = path.join(dir, 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
if (!fs.existsSync(apk)) { console.error('build finished but no apk at ' + apk); process.exit(1); }
const dest = path.join(__dirname, '..', 'Life-Improvements.apk');
fs.copyFileSync(apk, dest);
console.log('done: ' + dest + '  (copy it to site/downloads/ for the website)');
