// life improvements desktop shell - 17-11-2026
const { app, BrowserWindow, Menu, Notification, ipcMain, screen, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const { createRelay } = require('./relay.js');

// same data folder for dev run and installed app
app.setPath('userData', path.join(app.getPath('appData'), 'life-improvements'));
app.setAppUserModelId('Life-Improvements');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// two instances would overwrite each other's data
if (!app.requestSingleInstanceLock()) app.quit();

const DATA_FILE = () => path.join(app.getPath('userData'), 'lia-data.json');
let data = {};
let win = null;
let locked = false;
let failsafe = null;
let covers = [];
const popups = new Set();

// 20-11-2026 share codes: network goes through the main process (the page is not allowed to connect anywhere). settings in appconfig.json
let appConfig = {};
try { appConfig = JSON.parse(fs.readFileSync(path.join(__dirname, 'appconfig.json'), 'utf8')); } catch { appConfig = {}; }
const relay = createRelay({ config: appConfig });
ipcMain.handle('relay', (_e, op, args) => relay.handle(String(op), args));

function loadData() {
  try {
    data = JSON.parse(fs.readFileSync(DATA_FILE(), 'utf8'));
  } catch (err) {
    data = {};
    // keep a corrupt file instead of overwriting it with empty data
    if (err.code !== 'ENOENT') { try { fs.copyFileSync(DATA_FILE(), DATA_FILE() + '.corrupt'); } catch {} }
  }
}
function saveData() {
  fs.mkdirSync(app.getPath('userData'), { recursive: true });
  const tmp = DATA_FILE() + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, DATA_FILE());
}

ipcMain.on('store:get', (e, k) => { e.returnValue = data[k] === undefined ? null : data[k]; });
ipcMain.on('store:set', (_e, k, v) => { data[k] = v; saveData(); });
ipcMain.on('store:remove', (_e, k) => { delete data[k]; saveData(); });

// meditation lock: kiosk + always on top on this screen, black cover windows on every other screen
function openCovers() {
  const mine = screen.getDisplayMatching(win.getBounds());
  for (const d of screen.getAllDisplays()) {
    if (d.id === mine.id) continue;
    const c = new BrowserWindow({
      x: d.bounds.x, y: d.bounds.y, width: d.bounds.width, height: d.bounds.height,
      frame: false, resizable: false, movable: false, skipTaskbar: true, focusable: false,
      alwaysOnTop: true, backgroundColor: '#0b1020', show: false
    });
    c.setAlwaysOnTop(true, 'screen-saver');
    c.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent('<body style="margin:0;background:#0b1020"></body>'));
    c.once('ready-to-show', () => c.showInactive());
    covers.push(c);
  }
}
function closeCovers() {
  covers.forEach(c => { if (!c.isDestroyed()) c.destroy(); });
  covers = [];
}
function setLock(on, secs) {
  if (on && locked) return;
  locked = on;
  clearTimeout(failsafe);
  if (!win) return;
  if (on) openCovers(); else closeCovers();
  win.setAlwaysOnTop(on || cornerOn, 'screen-saver');
  win.setKiosk(on);
  if (!on) refocusMain(true);
  if (on) {
    win.focus();
    // failsafe: unlock shortly after the session length even if the page crashes
    failsafe = setTimeout(() => setLock(false), (secs + 30) * 1000);
  }
}
ipcMain.on('med:lock', (_e, secs) => setLock(true, Math.min(3600, Math.max(10, Number(secs) || 300))));
ipcMain.on('med:unlock', () => setLock(false));

// 24-11-2026 corner mode (settings 02-12-2026): small always-on-top window in a screen corner, back to the old size on exit
// opts = { w, h, pos: 'br' | 'bl' | 'tr' | 'tl' }, clamped here so a bad value can never make the window unusable
let cornerOn = false, savedBounds = null, wasMax = false;
const clampN = (v, lo, hi, d) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
function placeCorner(opts) {
  opts = opts || {};
  const wa = screen.getDisplayMatching(win.getBounds()).workArea;
  const w = Math.min(clampN(opts.w, 300, 700, 400), wa.width - 24), h = Math.min(clampN(opts.h, 360, 900, 600), wa.height - 24);
  const pos = ['br', 'bl', 'tr', 'tl'].includes(opts.pos) ? opts.pos : 'br';
  const x = pos[1] === 'r' ? wa.x + wa.width - w - 12 : wa.x + 12, y = pos[0] === 'b' ? wa.y + wa.height - h - 12 : wa.y + 12;
  win.setMinimumSize(300, 360);
  win.setBounds({ x, y, width: w, height: h });
}
ipcMain.on('corner', (_e, on, opts) => {
  if (!win || locked) return;
  if (on) {
    if (!cornerOn) {
      wasMax = win.isMaximized(); if (wasMax) win.unmaximize();
      if (win.isFullScreen()) win.setFullScreen(false);
      savedBounds = win.getBounds();
      cornerOn = true;
    }
    win.setAlwaysOnTop(true);
    placeCorner(opts);
  } else if (cornerOn) {
    cornerOn = false;
    win.setAlwaysOnTop(false);
    win.setMinimumSize(360, 0);
    // 02-12-2026 after leaving, make sure no zoom / scaling is left over (buttons looked smaller). bounds are applied twice because windows can apply a stale dpi size the first time
    const restore = () => { if (!win || win.isDestroyed()) return; if (savedBounds) win.setBounds(savedBounds); win.webContents.setZoomFactor(1); };
    restore(); setTimeout(() => { restore(); if (wasMax) win.maximize(); }, 120);
  }
  refocusMain(false);
});

// 20-11-2026 after a pop-up closes or the meditation lock ends windows can leave the page without keyboard focus
// (text boxes stop working until re-login). give it back explicitly.
function refocusMain(steal) {
  setTimeout(() => {
    if (!win || win.isDestroyed() || win.isMinimized() || !win.isVisible()) return;
    if (steal) win.focus();
    win.webContents.focus();
  }, 80);
}

// reminders: windows notification or an always-on-top pop-up that stays until "done"
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 21-11-2026 pop-up uses the same background picture + colours as the app (dark / light) and can show a description
const PAL = {
  dark: { bg: 'bg-dark.svg', card: 'rgba(28,31,43,.88)', line: '#2c3040', text: '#eceef7', muted: '#9096ad', btn: '#5b6cff,#8a6bff,#6a8bff' },
  light: { bg: 'bg-light.svg', card: 'rgba(255,255,255,.88)', line: '#dfe2ec', text: '#1d2130', muted: '#6b7185', btn: '#5b6cff,#8a6bff,#6a8bff' }
};
function showPopup(text, title, done, desc, theme) {
  const c = PAL[theme === 'light' ? 'light' : 'dark'];
  let img = '';
  try { img = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(__dirname, c.bg)).toString('base64'); } catch { /* plain colour then */ }
  const p = new BrowserWindow({
    width: 480, height: desc ? 340 : 280, show: false, frame: false, resizable: false, minimizable: false, maximizable: false,
    alwaysOnTop: true, center: true, backgroundColor: theme === 'light' ? '#f4f5f9' : '#12141c',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  p.setAlwaysOnTop(true, 'screen-saver');
  p.doneFlag = false;
  popups.add(p);
  p.on('close', e => { if (!p.doneFlag) e.preventDefault(); });
  p.on('closed', () => { popups.delete(p); if (!popups.size) refocusMain(false); });
  const html = `<body style="margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:${img ? `url(${img}) center/cover` : c.card};color:${c.text};text-align:center;overflow:hidden">
<div style="background:${c.card};border:1px solid ${c.line};border-radius:16px;padding:28px 24px;max-width:92%;box-shadow:0 12px 40px rgba(0,0,0,.45);backdrop-filter:blur(8px)">
<div style="color:${c.muted};font-size:14px;margin-bottom:10px;letter-spacing:.02em">🔔 ${esc(title)}</div>
<div style="font-size:22px;font-weight:700;line-height:1.35;word-break:break-word;margin-bottom:${desc ? 10 : 22}px">${esc(text)}</div>
${desc ? `<div style="color:${c.muted};font-size:15px;line-height:1.4;word-break:break-word;margin-bottom:22px">${esc(desc)}</div>` : ''}
<button onclick="liaApp.popupDone()" style="font:inherit;font-size:16px;font-weight:600;padding:12px 40px;border:0;border-radius:12px;background-color:#5b6cff;background-image:linear-gradient(110deg,${c.btn});background-size:250% 100%;background-repeat:no-repeat;color:#fff;cursor:pointer;animation:s 8s ease-in-out infinite alternate">${esc(done)}</button>
</div><style>@keyframes s{from{background-position:0% 50%}to{background-position:100% 50%}}</style></body>`;
  p.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
  p.once('ready-to-show', () => { p.show(); p.focus(); });
}
ipcMain.on('popup:done', e => {
  const w = BrowserWindow.fromWebContents(e.sender);
  if (w && popups.has(w)) { w.doneFlag = true; w.close(); }
});
ipcMain.on('remind', (_e, text, mode, labels) => {
  text = String(text || '').slice(0, 200);
  labels = labels || {};
  const title = String(labels.title || 'Reminder').slice(0, 40), done = String(labels.done || 'Done').slice(0, 20);
  const desc = String(labels.desc || '').slice(0, 300);
  // 21-11-2026 windows message header is the app name, not the old developer id
  if (mode === 'notify' && Notification.isSupported()) new Notification({ title: 'Life-Improvements', body: desc ? `${text}\n${desc}` : text }).show();
  else showPopup(text, title, done, desc, labels.theme);
});

function createWindow() {
  win = new BrowserWindow({
    width: 900, height: 760, minWidth: 360, title: 'Life Improvements',
    icon: path.join(__dirname, 'icon.png'),
    // keep timers running when minimized so reminders still fire
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, backgroundThrottling: false }
  });
  win.loadFile('index.html');
  win.webContents.setVisualZoomLevelLimits(1, 1);   // no pinch zoom, ctrl+wheel can not change the button size by accident
  win.on('close', e => { if (locked) e.preventDefault(); });
  win.on('blur', () => { if (locked) win.focus(); });
  win.on('focus', () => win.webContents.focus());
  if (process.argv.includes('--devtools')) win.webContents.openDevTools({ mode: 'detach' });
  win.on('closed', () => { popups.forEach(p => { p.doneFlag = true; p.destroy(); }); closeCovers(); win = null; });
  win.webContents.on('before-input-event', (e) => { if (locked) e.preventDefault(); });
  // open mailto / tel / https links outside the app
  const external = url => { if (/^(mailto:|tel:|https:)/.test(url)) shell.openExternal(url); };
  win.webContents.setWindowOpenHandler(({ url }) => { external(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); external(url); } });
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  loadData();
  createWindow();
});
app.on('before-quit', () => popups.forEach(p => { p.doneFlag = true; }));
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());
