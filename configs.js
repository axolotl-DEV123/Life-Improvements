// premade configs + share codes - 20-11-2026 (v1.3.0)
// loaded before app.js: declarations only. uses app.js / features.js globals at call time.
// codes between computers go through relay.js (main process): free ntfy relay for quick codes, free json store for permanent codes,
// both end-to-end encrypted (the code is the key). nothing can be published from inside the app.
'use strict';

const MAX_CODES = 5000, LOW_LEFT = 20, REFILL_TO = 50, DAY_MS = 864e5;
const hasRelay = () => !!(window.liaApp && window.liaApp.relay);
async function relayCall(op, args) {
  if (!hasRelay()) return { ok: false, error: 'no-desktop' };
  try { return await window.liaApp.relay(op, args); } catch { return { ok: false, error: 'relay-error' }; }
}
const ERR = {
  'no-desktop': 'Codes need the desktop app. LIA1- export / import works everywhere.',
  offline: 'No internet connection.', 'not-found': 'Code not found. It may be wrong, expired or deleted.',
  expired: 'This code has expired.', 'bad-code': 'That code is not valid.', invalid: 'That code is not valid.',
  disabled: 'The owner turned this code off.', 'rate-limited': 'The free service is busy. Try again in a minute.',
  'too-big': 'This config is too big to share by code. Use a LIA1- code instead.',
  'relay-error': 'The sharing service did not answer correctly. Try again later.', 'not-configured': 'This feature is not set up in this build.'
};
const errText = e => t(ERR[e] || ERR['relay-error']);
function codeKindOf(raw) {
  const c = String(raw || '').replace(/\s+/g, '');
  if (/^LIA1-/.test(c)) return 'lia1';
  if (/^\d{6}$/.test(c)) return 'quick';
  if (/^[A-Za-z0-9_-]{100}$/.test(c)) return 'perm';
  return null;
}
const fmtDate = ts => new Date(ts).toLocaleDateString(lang(), { year: 'numeric', month: 'short', day: 'numeric' });

// ---------- 4 premade configs: three themes + one completely empty ----------
const BUILTIN = [
  { key: 'balanced', name: 'Balanced Everyday', desc: 'Health, mind, social, productivity and growth. A good all-round start.',
    build: () => ({ pos: defaultGroups('pos'), neg: defaultGroups('neg') }) },
  { key: 'student', name: 'Student Focus', desc: 'Study sessions, homework and focus. Penalties for cramming and distractions.',
    build: () => ({
      pos: [{ id: uid(), name: 'Study', tasks: [
        task('Study session', ['25 min', 2], ['50 min', 4], ['2 h+', 8]), task('Finished homework', ['One part', 2], ['Most', 4], ['Everything', 7]),
        task('Revised notes', ['15 min', 1], ['30 min', 3], ['1 h+', 5]), task('Practiced exercises', ['10 problems', 2], ['25 problems', 4], ['50+ problems', 7]),
        task('Prepared for tomorrow', ['Bag packed', 1], ['Plan made', 2], ['Fully prepared', 4])] },
      { id: uid(), name: 'Focus & Rest', tasks: [
        task('Phone away while studying', ['25 min', 2], ['1 h', 4], ['Whole session', 6]), task('Slept 7-9 hours', ['6-7 h', 3], ['7-9 h', 5], ['Perfect + on time', 8]),
        task('Took a real break', ['5 min', 1], ['15 min', 2], ['Walk outside', 3]), task('Meditated', ['5 min', 1], ['10-20 min', 3], ['30+ min', 5])] }],
      neg: [{ id: uid(), name: 'Study', tasks: [
        task('Skipped studying', ['One session', 2], ['A day', 4], ['Several days', 7]), task('Distracted while studying', ['Some', 1], ['Most of it', 3], ['Whole session', 5]),
        task('Cramming last minute', ['One subject', 2], ['Few subjects', 4], ['All-nighter', 8]), task('Missed a deadline', ['Small', 2], ['Important', 5], ['Major', 9])] },
      { id: uid(), name: 'Habits', tasks: [
        task('Doomscrolling', ['Short (15-30 min)', 1], ['Mid (1-2 h)', 3], ['Long (3 h+)', 6]), task('Late night screen', ['30-60 min', 2], ['1-2 h', 4], ['3 h+', 7])] }] }) },
  { key: 'fitness', name: 'Fitness & Nutrition', desc: 'Training, steps, food and sleep for getting fit.',
    build: () => ({
      pos: [{ id: uid(), name: 'Training', tasks: [
        task('Strength training', ['20 min', 3], ['45 min', 6], ['60+ min', 10]), task('Cardio', ['15 min', 2], ['30 min', 5], ['60+ min', 9]),
        task('Hit my step goal', ['5k steps', 1], ['8k steps', 3], ['10k+ steps', 5]), task('Stretching / yoga', ['10 min', 1], ['30 min', 3], ['60 min', 5])] },
      { id: uid(), name: 'Nutrition', tasks: [
        task('Hit my protein goal', ['Close', 1], ['Reached', 3], ['Exceeded cleanly', 4]), task('Ate vegetables', ['1 portion', 1], ['3 portions', 3], ['5+ portions', 5]),
        task('Drank enough water', ['Half the goal', 1], ['Full goal', 3], ['Goal + extra', 4]), task('Meal prepped', ['A few meals', 2], ['Most of the week', 5], ['All week', 8])] },
      { id: uid(), name: 'Recovery', tasks: [
        task('Slept 7-9 hours', ['6-7 h', 3], ['7-9 h', 5], ['Perfect + on time', 8]), task('Rest day done right', ['Light walk', 1], ['Full rest', 3])] }],
      neg: [{ id: uid(), name: 'Fitness', tasks: [
        task('Skipped a planned workout', ['One', 2], ['Few', 4], ['Whole week', 7]), task('Overate / cheat day', ['A bit', 1], ['A lot', 3], ['Binge', 6]),
        task('Sugary drinks', ['One', 1], ['Few', 2], ['Lots', 4]), task('Ignored pain / trained injured', ['Light', 3], ['Hard', 7])] }] }) },
  { key: 'empty', name: 'Empty (build your own)', desc: 'No groups at all. Start from zero and add exactly what you want.',
    build: () => ({ pos: [], neg: [] }) }
];
const cfgLabel = c => {
  const out = [];
  if (c.hasGroups !== false) { const g = c.pos.length + c.neg.length, k = [...c.pos, ...c.neg].reduce((n, x) => n + x.tasks.length, 0); out.push(`${g} ${t('groups')} · ${k} ${t('tasks')}`); }
  if (c.menu) out.push(t('Menu'));
  if (c.hotkeys) out.push(t('Hotkeys'));
  return out.join(' · ');
};
function cfgOfSource(src) {
  const b = BUILTIN.find(x => 'b:' + x.key === src);
  if (b) return b.build();
  const m = cur.myConfigs.find(x => 'm:' + x.id === src);        // 03-12-2026 own saved configs
  return m ? m.cfg : { pos: cur.pos, neg: cur.neg };
}
const plainCfg = src => cfgPayload(cfgOfSource(src));

// ---------- using a config: merge or replace ----------
// ---------- parts of a config (05-12-2026): groups, main menu, hotkeys ----------
const PARTS = [['groups', 'Groups and tasks'], ['menu', 'Main menu layout and colors'], ['hotkeys', 'Hotkeys']];
const hasPart = (c, p) => (p === 'groups' ? c.hasGroups !== false : !!c[p]);
const clone = x => JSON.parse(JSON.stringify(x));
// hotkeys point at tasks by id; inside a config they point by name so they survive being imported
function hkPack(list) {
  return list.map(s => {
    if (!s) return null;
    const o = { label: s.label, a: Object.assign({}, s.a) };
    if (s.grad) o.grad = s.grad;
    if (s.a.k === 'task') {
      const g = cur[s.a.type].find(x => x.id === s.a.gid), k = g && g.tasks.find(x => x.id === s.a.tid);
      if (!k) return null;
      o.a = { k: 'task', type: s.a.type, gname: g.name, tname: k.name, li: s.a.li };
    }
    return o;
  });
}
function hkUnpack(list) {
  return list.map(s => {
    if (!s) return null;
    const o = { label: s.label, a: Object.assign({}, s.a) };
    if (s.grad) o.grad = s.grad;
    if (s.a.k === 'task') {
      const g = cur[s.a.type].find(x => x.name.toLowerCase() === s.a.gname.toLowerCase()), k = g && g.tasks.find(x => x.name.toLowerCase() === s.a.tname.toLowerCase());
      if (!k) return null;
      o.a = { k: 'task', type: s.a.type, gid: g.id, tid: k.id, li: Math.min(s.a.li, k.levels.length - 1) };
    }
    return o;
  });
}
const HK_ACTIONS = ['task', 'go', 'undo', 'redo', 'med', 'volup', 'voldown', 'theme', 'rall', 'rnone'];
function cleanHotkeys(arr) {
  return arr.slice(0, HK_MAX).map(s => {
    if (!s || typeof s !== 'object' || !s.a || typeof s.a !== 'object' || !HK_ACTIONS.includes(s.a.k)) return null;
    const o = { label: String(s.label || '').slice(0, 20), a: { k: s.a.k } };
    if (s.a.k === 'task') {
      if (!['pos', 'neg'].includes(s.a.type) || !s.a.gname || !s.a.tname) return null;
      o.a = { k: 'task', type: s.a.type, gname: String(s.a.gname).slice(0, 40), tname: String(s.a.tname).slice(0, 60), li: clampInt(s.a.li, 0, 7) };
    } else if (s.a.k === 'go') {
      if (!/^[a-z]{2,20}$/.test(String(s.a.v))) return null;
      o.a.v = s.a.v;
    }
    if (Array.isArray(s.grad) && parseGrad(s.grad.join('->'))) o.grad = s.grad.map(x => x.toUpperCase());
    return o;
  });
}
// what the account looks like right now, only the chosen parts
function snapshotParts(parts) {
  const o = { pos: [], neg: [], hasGroups: false };
  if (parts.includes('groups')) { o.pos = clone(cur.pos); o.neg = clone(cur.neg); o.hasGroups = true; }
  if (parts.includes('menu')) o.menu = clone(cur.menu);
  if (parts.includes('hotkeys')) o.hotkeys = hkPack(cur.hotkeys);
  return o;
}
function applyParts(cfg, parts, mode) {
  if (parts.includes('groups') && hasPart(cfg, 'groups')) { if (mode === 'replace') { cur.pos = cfg.pos; cur.neg = cfg.neg; } else mergeCfg(cfg); }
  if (parts.includes('menu') && cfg.menu) { cur.menu = fixMenu(clone(cfg.menu)); menuEdit = false; menuSel = null; }
  if (parts.includes('hotkeys') && cfg.hotkeys) cur.hotkeys = hkUnpack(cfg.hotkeys);
  const need = Math.max(HK_TOTAL, cur.menu.hkMain);
  while (cur.hotkeys.length < need) cur.hotkeys.push(null);
  save();
}
function partBoxes(avail, checked = () => true) {
  return avail.map(([k, l]) => ({ k, el: h('input', { type: 'checkbox', checked: checked(k) }), label: l }));
}
const partRows = boxes => boxes.map(b => h('label', { class: 'row small' }, b.el, t(b.label)));
function applyFlow(name, raw) {
  const cfg = sanitize(raw);
  if (!cfg) return toast(t('That code is not valid.'));
  const avail = PARTS.filter(([k]) => hasPart(cfg, k));
  if (!avail.length) return toast(t('That code is not valid.'));
  const boxes = partBoxes(avail), chosen = () => boxes.filter(b => b.el.checked).map(b => b.k);
  const run = (mode, close) => { const p = chosen(); if (!p.length) return toast(t('Select at least one part.')); if (close) closeModal(); applyParts(cfg, p, mode); toast(t('Imported')); render(); };
  modal(name, h('p', { class: 'muted' }, cfgLabel(cfg)), h('p', { class: 'muted small' }, t('Use these parts:')), partRows(boxes),
    hasPart(cfg, 'groups')
      ? [h('button', { class: 'btn primary wide', onclick: () => run('add', true) }, t('Add to my setup')),
        h('button', { class: 'btn danger wide', onclick: () => confirmBox(t('Replace your whole config?'), () => run('replace', false), 'Replace') }, t('Replace my setup'))]
      : h('button', { class: 'btn primary wide', onclick: () => confirmBox(t('Replace the selected parts of your setup?'), () => run('replace', false), 'Replace') }, t('Use')));
}

// ---------- receiving any code ----------
// ---------- my configs (03-12-2026): your own saved configs, private to this account, quick import / export ----------
const MAX_MY = 50;
function saveMyConfig(name, cfg) {
  if (cur.myConfigs.length >= MAX_MY) return t('You can keep up to 50 configs.');
  const c = { pos: cfg.pos, neg: cfg.neg };
  if (cfg.hasGroups === false) c.hasGroups = false;
  if (cfg.menu) c.menu = cfg.menu;
  if (cfg.hotkeys) c.hotkeys = cfg.hotkeys;
  cur.myConfigs.unshift({ id: uid(), name, cfg: c, created: Date.now() }); save(); return '';
}
// choose what gets saved: groups, main menu, hotkeys
function saveCurrentForm() {
  const name = h('input', { type: 'text', maxlength: 40 }), err = h('p', { class: 'err' }), boxes = partBoxes(PARTS);
  modal(t('Save current setup'), h('form', { onsubmit: e => {
    e.preventDefault();
    const n = name.value.trim(), p = boxes.filter(b => b.el.checked).map(b => b.k);
    if (!n) { err.textContent = t('Name is required.'); return; }
    if (!p.length) { err.textContent = t('Select at least one part.'); return; }
    const m = saveMyConfig(n, snapshotParts(p));
    if (m) { err.textContent = m; return; }
    closeModal(); render();
  } }, h('label', {}, t('Name'), name), h('p', { class: 'muted small' }, t('What should be saved?')), partRows(boxes), err,
  h('button', { class: 'btn primary wide', type: 'submit' }, t('Save'))));
  setTimeout(() => { try { name.focus(); } catch {} }, 40);
}
function importToMine() {
  const ta = h('textarea', { rows: 4, placeholder: t('Paste the code here') }), err = h('p', { class: 'err' });
  const nm = h('input', { type: 'text', maxlength: 40, placeholder: t('Name') });
  const btn = h('button', { class: 'btn primary wide', onclick: async () => {
    err.textContent = '';
    if (!nm.value.trim()) { err.textContent = t('Name is required.'); return; }
    btn.disabled = true;
    const raw = ta.value, kind = codeKindOf(raw), code = String(raw || '').replace(/\s+/g, '');
    let cfg = null;
    if (!kind) err.textContent = t('That code is not valid.');
    else if (kind === 'lia1') { cfg = decodeCfg(code); if (!cfg) err.textContent = t('That code is not valid.'); }
    else { const r = await relayCall('receive', { code }); if (!r.ok) err.textContent = errText(r.error); else cfg = r.data.cfg; }
    btn.disabled = false;
    if (!cfg) return;
    const s = sanitize(cfg); if (!s) { err.textContent = t('That code is not valid.'); return; }
    const e = saveMyConfig(nm.value.trim(), s); if (e) { err.textContent = e; return; }
    closeModal(); toast(t('Saved')); render();
  } }, t('Import and save'));
  modal(t('Import into my configs'), nm, ta, err, btn);
}
function myConfigCard(m) {
  const b = (label, fn, cls = '') => h('button', { class: 'btn small ' + cls, onclick: fn }, label);
  return h('div', { class: 'card' }, h('h3', {}, m.name), h('p', { class: 'muted small' }, `${cfgLabel(m.cfg)} · ${fmtDate(m.created)}`),
    h('div', { class: 'row wrap' },
      b(t('Use'), () => applyFlow(m.name, m.cfg), 'primary'),
      b('⬆ ' + t('Export'), () => exportModal('m:' + m.id)),
      b(t('Update with current'), () => confirmBox(t('Overwrite this saved config with your current setup?'), () => { m.cfg = snapshotParts(PARTS.map(x => x[0]).filter(p => hasPart(m.cfg, p))); save(); toast(t('Saved')); render(); }, 'Overwrite')),
      b(t('Rename'), () => formModal(t('Rename'), [{ name: 'name', label: 'Name', maxlength: 40, value: m.name }], 'Save', v => { if (!v.name) return t('Name is required.'); m.name = v.name; save(); render(); })),
      b('✕', () => confirmBox(t('Remove this?'), () => { cur.myConfigs = cur.myConfigs.filter(x => x.id !== m.id); save(); render(); }), 'danger')));
}
async function receiveCode(raw, onFail) {
  const kind = codeKindOf(raw), code = String(raw || '').replace(/\s+/g, '');
  if (!kind) return onFail(t('That code is not valid.'));
  if (kind === 'lia1') {
    const cfg = decodeCfg(code);
    return cfg ? (closeModal(), applyFlow(t('Imported config'), cfg)) : onFail(t('That code is not valid.'));
  }
  const r = await relayCall('receive', { code });
  if (!r.ok) return onFail(errText(r.error));
  closeModal(); applyFlow(t('Imported config'), r.data.cfg);
}
function importModal() {
  const ta = h('textarea', { rows: 4, placeholder: t('Paste the code here') });
  const err = h('p', { class: 'err' });
  const btn = h('button', { class: 'btn primary wide', onclick: async () => {
    err.textContent = ''; btn.disabled = true;
    await receiveCode(ta.value, m => { err.textContent = m; });
    btn.disabled = false;
  } }, t('Import'));
  modal(t('Import a config'), h('p', { class: 'muted small' }, t('Accepts LIA1- codes, 6-digit quick codes and permanent codes.')), ta, err, btn);
  setTimeout(() => { try { ta.focus(); } catch {} }, 40);
}
function exportModal(src) {
  const code = encodeCfg(cfgOfSource(src));
  const ta = h('textarea', { rows: 6, readonly: true }, code);
  modal(t('Your config code'), h('p', { class: 'muted small' }, t('Share this code only with people you want to use your config.')), ta,
    h('button', { class: 'btn primary wide', onclick: () => { ta.select(); copyText(code); toast(t('Copied!')); } }, t('Copy')));
}

// ---------- config screen ----------
function viewConfig() {
  const b = (label, fn, cls = '') => h('button', { class: 'btn ' + cls, onclick: fn }, label);
  return screen(t('Config'), 'home',
    h('div', { class: 'grid3' }, b('⬇ ' + t('Import'), importModal), b('⬆ ' + t('Export'), () => exportModal('current')),
      b('📡 ' + t('Share codes'), () => go('share'))),
    h('h2', { class: 'sec' }, t('My configs')),
    h('p', { class: 'muted small' }, t('Only you can see these. Save your current setup, switch between setups, export or import them here.')),
    h('div', { class: 'row wrap' }, b('💾 ' + t('Save current setup'), saveCurrentForm, 'small primary'), b('⬇ ' + t('Import into my configs'), importToMine, 'small')),
    cur.myConfigs.length ? cur.myConfigs.map(myConfigCard) : h('p', { class: 'muted' }, t('No saved configs yet.')),
    h('h2', { class: 'sec' }, t('Premade configs')),
    BUILTIN.map(x => { const c = x.build(); return h('div', { class: 'card' }, h('h3', {}, x.name), h('p', { class: 'muted small' }, x.desc),
      h('p', { class: 'muted small' }, cfgLabel(c)),
      h('div', { class: 'row wrap' }, b(t('Use'), () => applyFlow(x.name, c), 'small primary'), b(t('Share'), () => go('share', { source: 'b:' + x.key }), 'small'))); }),
    h('h2', { class: 'sec' }, t('Score')),
    b(t('Reset score'), () => {
      if (cur.score !== 0) confirmBox(t('Reset the score to 0?'), () => { applyDelta(-cur.score, t('Score reset')); render(); }, 'Reset score');
    }, 'wide'),
    b(t('Set score to…'), () => formModal(t('Set score to…'), [{ name: 'n', label: 'New score', type: 'number', value: cur.score }], 'Save', v => {
      const n = Number(v.n);
      if (v.n === '' || !Number.isInteger(n)) return t('Score must be a whole number.');
      if (n !== cur.score) applyDelta(n - cur.score, t('Set score'));
      go('home');
    }), 'wide'));
}

// ---------- share codes: quick (6 digits, 60 s) and permanent (100 characters, until you delete them) ----------
let quickState = null;                     // { code, exp }
const leftSecs = until => Math.max(0, Math.ceil((until - Date.now()) / 1000));
async function makeQuick(src) {
  const r = await relayCall('quickSend', { cfg: plainCfg(src) });
  if (!r.ok) return toast(errText(r.error));
  quickState = { code: r.data.code, exp: Date.now() + r.data.ttl * 1000 };
  render();
}
function shareTick() {                     // every second: countdown text, hourly housekeeping
  if (!cur) { quickState = null; return; }
  if (quickState) {
    const l = leftSecs(quickState.exp), e = document.getElementById('qs-left'), c = document.getElementById('qs-code');
    if (e) e.textContent = l ? `${l} s` : t('Expired');
    if (c) c.classList.toggle('dead', !l);
  }
  if (!shareTick.last || Date.now() - shareTick.last > 3600e3) { shareTick.last = Date.now(); cleanCodes(); }
}
const codeIdle = c => Date.now() - (c.lastUsed || c.created);          // how long nobody used this code
async function dropCode(c) {                // removes the code only: the config itself is never touched
  cur.share.codes = cur.share.codes.filter(x => x.id !== c.id);
  const r = await relayCall('permRevoke', { blobId: c.blobId });
  if (!r.ok && !cur.share.pendingRevoke.includes(c.blobId)) cur.share.pendingRevoke.push(c.blobId);
  save();
}
// asks the server about a batch of codes (the ones checked longest ago), so 5000 codes do not mean 5000 requests every time
async function refreshCodes(limit = 40) {
  const batch = cur.share.codes.slice().sort((a, b) => (a.checked || 0) - (b.checked || 0)).slice(0, limit);
  for (const c of batch) {
    const r = await relayCall('permStat', { blobId: c.blobId });
    if (!cur) return;
    c.checked = Date.now();
    if (r.ok) {
      if (!r.data.exists) { cur.share.codes = cur.share.codes.filter(x => x.id !== c.id); continue; }
      c.uses = r.data.uses; c.lastUsed = r.data.lastUsed; c.off = r.data.disabled;
    } else if (r.error === 'offline' || r.error === 'no-desktop') break;
  }
  save();
}
// pool of 5000 permanent codes (02-12-2026, was 100). when only 20 or fewer are free, the codes that were not used for the longest time are removed
// until at least 50 are free again. only the code goes away, the owner can simply generate a new one.
async function cleanCodes() {
  if (!cur) return 0;
  const S = cur.share;
  for (const id of S.pendingRevoke.slice()) {
    const r = await relayCall('permRevoke', { blobId: id });
    if (r.ok) S.pendingRevoke = S.pendingRevoke.filter(x => x !== id);
    else if (r.error === 'offline' || r.error === 'no-desktop') break;
  }
  if (MAX_CODES - S.codes.length > LOW_LEFT) { save(); return 0; }
  await refreshCodes(200);                  // fresh "last used" times when online
  let n = 0;
  while (MAX_CODES - S.codes.length < REFILL_TO && S.codes.length) {
    const c = S.codes.slice().sort((a, b) => codeIdle(b) - codeIdle(a))[0];
    await dropCode(c); n++;
  }
  save();
  if (n && view === 'share') render();
  if (n) toast(tf('{n} old codes were removed to free space.', { n }));
  return n;
}
async function createPermCode(src) {
  await cleanCodes();
  const r = await relayCall('permCreate', { cfg: plainCfg(src) });
  if (!r.ok) return toast(errText(r.error));
  const srcName = src === 'current' ? t('My current setup') : (BUILTIN.find(x => 'b:' + x.key === src) || { name: '' }).name;
  cur.share.codes.push({ id: uid(), blobId: r.data.blobId, code: r.data.code, created: Date.now(), uses: 0, lastUsed: null, off: false, name: srcName });
  save(); render();
}
async function toggleCode(c) {
  const r = await relayCall('permDisable', { blobId: c.blobId, disabled: !c.off });
  if (!r.ok) return toast(errText(r.error));
  c.off = !c.off; save(); render();
}
function revokeAllCodes() {                  // used by account deletion
  cur.share.codes.slice().forEach(c => dropCode(c));
}

function viewShare() {
  const S = cur.share, src = ctx.source || 'current', live = hasRelay();
  const srcSel = h('select', { onchange: e => go('share', { source: e.target.value }) },
    [['current', t('My current setup')], ...BUILTIN.map(x => ['b:' + x.key, x.name])].map(([v, l]) => h('option', { value: v, selected: v === src }, l)));
  const input = h('input', { type: 'text', placeholder: t('Paste the code here'), maxlength: 200 });
  const err = h('p', { class: 'err' });
  if (live && !ctx.stats) { ctx.stats = true; refreshCodes().then(() => { if (view === 'share') render(); }); }
  const copyBtn = text => btnEl(t('Copy'), () => { copyText(text); toast(t('Copied!')); }, 'small');
  return screen('📡 ' + t('Share codes'), 'config',
    !live && h('p', { class: 'err' }, t(ERR['no-desktop'])),
    h('p', { class: 'muted small' }, t('Codes are end-to-end encrypted: the code itself is the key. Nobody can read a config without it.')),
    h('label', {}, t('Config to share'), srcSel),
    h('div', { class: 'card' }, h('h3', {}, t('Receive a code')), input, err,
      h('button', { class: 'btn primary wide', onclick: async () => { err.textContent = ''; await receiveCode(input.value, m => { err.textContent = m; }); } }, t('Import'))),
    h('div', { class: 'card' }, h('h3', {}, '⚡ ' + t('Quick-share code')),
      h('p', { class: 'muted small' }, t('6 digits, valid for 60 seconds. Works between different computers.')),
      quickState && leftSecs(quickState.exp) > 0 ? h('div', { class: 'bigcode', id: 'qs-code' }, quickState.code) : null,
      h('div', { class: 'muted small center', id: 'qs-left' }, ''),
      h('div', { class: 'row' }, btnEl(quickState ? t('New code') : t('Generate code'), () => makeQuick(src), 'primary small'),
        quickState && leftSecs(quickState.exp) > 0 && copyBtn(quickState.code))),
    h('div', { class: 'card' }, h('h3', {}, '♾ ' + t('Permanent codes')),
      h('p', { class: 'muted small' }, t('100 characters, valid until you delete them. A snapshot of the selected config is stored encrypted.')),
      h('p', { class: 'muted small' }, tf('{n} of {max} codes used. When 20 or fewer are free, the codes unused for the longest time are removed until 50 are free. Your configs are never deleted, you can always make a new code.', { n: S.codes.length, max: MAX_CODES })),
      btnEl('+ ' + t('Create permanent code'), () => createPermCode(src), 'primary wide'),
      S.codes.slice().sort((a, b) => b.created - a.created).slice(0, ctx.all ? S.codes.length : 25).map(c => h('div', { class: 'permcode' },
        h('div', { class: 'muted small' }, `${c.name || ''} · ${fmtDate(c.created)} · ${t('Used')}: ${c.uses || 0}×${c.off ? ' · ' + t('Off') : ''}`),
        h('div', { class: 'bigcode tiny' + (c.off ? ' dead' : '') }, c.code),
        h('div', { class: 'row' }, copyBtn(c.code), btnEl(c.off ? t('Turn on') : t('Turn off'), () => toggleCode(c), 'small'),
          btnEl(t('Delete'), () => confirmBox(t('Delete this code? Nobody can use it afterwards. Your config stays.'), async () => { await dropCode(c); render(); }), 'small danger'))))),
    S.codes.length > 25 && !ctx.all ? btnEl(tf('Show all {n} codes', { n: S.codes.length }), () => go('share', { source: src, all: true }), 'small') : null,
    S.pendingRevoke.length ? h('p', { class: 'muted small' }, tf('{n} deletion(s) will be finished when you are online again.', { n: S.pendingRevoke.length })) : null,
    btnEl(t('Test connection'), async () => {
      const r = await relayCall('selfTest');
      toast(r.ok ? `relay: ${r.data.relay ? 'OK' : '✕'} · store: ${r.data.blob ? 'OK' : '✕'}` : errText(r.error));
    }, 'small'));
}
