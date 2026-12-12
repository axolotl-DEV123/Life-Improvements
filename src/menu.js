// customizable main menu - 03-12-2026, free layout (move/resize like slides) 04-12-2026
// cur.menu = { order: [blockId], over: { blockId: { hidden, grad } }, pos: { blockId: { x, y, w, h } }, hkMain, snap }
// x, w = percent of the menu column width (x can be negative / over 100: blocks can sit anywhere on screen), y, h = pixels. grad = ['#RRGGBB', ...] (2-8 colours). blocks without pos use their default place
const HK_MAX = 60, SNAP_X = 100 / 12, SNAP_Y = 20, MIN_W = 8, MIN_H = 30, HK_ROW = 48;
// id, label, kind (btn = has a gradient, card = plain), default width in sixths, default colour class, target screen
const MENU_BLOCKS = [
  { id: 'score', label: 'Score', kind: 'card', w: 6 },
  { id: 'pos', label: 'Positive', kind: 'btn', w: 3, cls: 'pos' },
  { id: 'neg', label: 'Negative', kind: 'btn', w: 3, cls: 'neg' },
  { id: 'hkgrid', label: 'Hotkey slots', kind: 'card', w: 6 },
  { id: 'hkbtn', label: 'Hotkeys', kind: 'btn', w: 6, cls: 'fire', icon: '🔥', go: 'hotkeys' },
  { id: 'routine', label: 'Routine', kind: 'btn', w: 3, cls: 'btn-teal', icon: '✔', go: 'routine' },
  { id: 'todos', label: "ToDo's", kind: 'btn', w: 3, cls: 'btn-indigo', icon: '☑', go: 'todos' },
  { id: 'config', label: 'Config', kind: 'btn', w: 3, cls: 'btn-slate', icon: '🧩', go: 'config' },
  { id: 'recommended', label: 'Recommended', kind: 'btn', w: 3, cls: 'btn-violet', icon: '✨', go: 'recommended' },
  { id: 'habits', label: 'Habits', kind: 'btn', w: 3, cls: 'btn-teal', icon: '🌱', go: 'habits' },
  { id: 'goals', label: 'Goals', kind: 'btn', w: 3, cls: 'btn-rose', icon: '🎯', go: 'goals' },
  { id: 'meditation', label: 'Meditation', kind: 'btn', w: 2, cls: 'btn-aurora', icon: '🧘', go: 'meditation' },
  { id: 'calendar', label: 'Calendar', kind: 'btn', w: 3, cls: 'btn-indigo', icon: '📅', go: 'calendar' },
  { id: 'friends', label: 'Friends', kind: 'btn', w: 3, cls: 'btn-aurora', icon: '👥', go: 'friends' },
  { id: 'reminders', label: 'Reminders', kind: 'btn', w: 2, cls: 'btn-amber', icon: '🔔', go: 'reminders' },
  { id: 'hotlines', label: 'Hotlines', kind: 'btn', w: 2, cls: 'btn-rose', icon: '☎', go: 'hotlines' },
  { id: 'ideas', label: 'Ideas', kind: 'card', w: 6 },
  { id: 'money', label: 'Payments', kind: 'btn', w: 6, cls: 'btn-teal', icon: '💶', go: 'money' },
  { id: 'vault', label: 'Passwords', kind: 'btn', w: 6, cls: 'btn-slate', icon: '🔑', go: 'vault' },
  { id: 'settings', label: 'Settings', kind: 'btn', w: 6, cls: 'btn-cyan', icon: '⚙', go: 'settings' }
];
const blockDef = id => MENU_BLOCKS.find(x => x.id === id);
const DEF_H = { score: 130, hkgrid: 124, ideas: 130 };
// default place of every block: simple left-to-right rows, like the old fixed menu
const DEFAULT_POS = (() => {
  const out = {}; let col = 0, y = 0, rowH = 0;
  for (const b of MENU_BLOCKS) {
    const h = DEF_H[b.id] || 56;
    if (col + b.w > 6) { y += rowH; col = 0; rowH = 0; }
    out[b.id] = { x: col * 100 / 6, y, w: b.w * 100 / 6, h };
    col += b.w; rowH = Math.max(rowH, h);
  }
  return out;
})();
const defaultMenu = () => ({ order: MENU_BLOCKS.map(x => x.id), over: {}, pos: {}, hkMain: 6, snap: true });
const layoutOf = id => (cur.menu.pos && cur.menu.pos[id]) || DEFAULT_POS[id];
let menuEdit = false, menuSel = null;

// '#ff0000 -> #00ff00 -> #0000ff' (2-8 colours) -> ['#FF0000', ...] or null
function parseGrad(str) {
  const parts = String(str || '').split(/->|→|>/).map(x => x.trim()).filter(Boolean);
  if (parts.length < 2 || parts.length > 8 || !parts.every(c => /^#[0-9a-f]{6}$/i.test(c))) return null;
  return parts.map(c => c.toUpperCase());
}
const gradCss = g => `linear-gradient(110deg, ${g.join(', ')})`;
const gradStyle = g => (g && g.length >= 2 ? `background-image:${gradCss(g)};background-color:${g[0]}` : '');
// repairs whatever is stored (old versions, hand-edited files)
function fixMenu(m) {
  const ids = MENU_BLOCKS.map(x => x.id);
  m = m && typeof m === 'object' ? m : {};
  const order = (Array.isArray(m.order) ? m.order : []).filter((x, i, a) => ids.includes(x) && a.indexOf(x) === i);
  ids.forEach(id => { if (!order.includes(id)) order.push(id); });
  const over = {}, pos = {};
  const num = (v, lo, hi) => (typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null);
  for (const id of ids) {
    const o = (m.over && m.over[id]) || {}, r = {};
    if (o.hidden === true) r.hidden = true;
    if (Array.isArray(o.grad) && parseGrad(o.grad.join('->'))) r.grad = o.grad.map(c => c.toUpperCase());
    if (Object.keys(r).length) over[id] = r;
    const p = m.pos && m.pos[id];
    if (p) {
      const w = num(p.w, MIN_W, 500), x = num(p.x, -400, 500), y = num(p.y, 0, 3000), hh = num(p.h, MIN_H, 600);
      if (w !== null && x !== null && y !== null && hh !== null) pos[id] = { x, y, w, h: hh };
    }
  }
  const hk = Number(m.hkMain);
  return { order, over, pos, hkMain: Number.isInteger(hk) && hk >= 0 && hk <= HK_MAX ? hk : 6, snap: m.snap !== false };
}
const ov = id => cur.menu.over[id] || (cur.menu.over[id] = {});
const tidyOv = id => { if (cur.menu.over[id] && !Object.keys(cur.menu.over[id]).length) delete cur.menu.over[id]; };

// ---------- colour picker (saturation/brightness square + hue bar) ----------
function hexToHsv(hex) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let hh = 0;
  if (d) hh = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [hh * 60, mx ? d / mx : 0, mx];
}
function hsvToHex(hh, s, v) {
  const f = n => { const k = (n + hh / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return '#' + [f(5), f(3), f(1)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}
// drag helper: calls fn(fx, fy) with 0..1 positions inside el while the pointer is down
function dragIn(el, fn) {
  const at = e => { const r = el.getBoundingClientRect(); fn(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))); };
  el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture(e.pointerId); at(e); const mv = ev => at(ev), up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); }; el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); });
}
function colorPicker(hex, onChange) {
  let [hh, s, v] = hexToHsv(hex);
  const sv = h('div', { class: 'cp-sv' }, h('i', { class: 'cp-dot' })), hue = h('div', { class: 'cp-hue' }, h('i', { class: 'cp-dot' }));
  const code = h('input', { type: 'text', maxlength: 7, class: 'cp-hex' });
  const paint = (fromCode) => {
    sv.style.backgroundColor = hsvToHex(hh, 1, 1);
    sv.firstChild.style.left = s * 100 + '%'; sv.firstChild.style.top = (1 - v) * 100 + '%';
    hue.firstChild.style.left = hh / 360 * 100 + '%';
    if (!fromCode) code.value = hsvToHex(hh, s, v);
  };
  const fire = () => { paint(false); onChange(hsvToHex(hh, s, v)); };
  dragIn(sv, (fx, fy) => { s = fx; v = 1 - fy; fire(); });
  dragIn(hue, fx => { hh = fx * 360; fire(); });
  code.addEventListener('input', () => { let c = code.value.trim(); if (c[0] !== '#') c = '#' + c; if (/^#[0-9a-f]{6}$/i.test(c)) { [hh, s, v] = hexToHsv(c); paint(true); onChange(c.toUpperCase()); } });
  paint(false);
  return { el: h('div', { class: 'cp' }, sv, hue, code), set: c => { [hh, s, v] = hexToHsv(c); paint(false); } };
}

// ---------- gradient editor (shared by menu blocks and hotkey slots) ----------
function gradField(start) {
  let cols = start && start.length >= 2 ? start.map(c => c.toUpperCase()) : [], sel = 0;
  const txt = h('input', { type: 'text', maxlength: 100, placeholder: '#RRGGBB -> #RRGGBB', value: cols.join(' -> ') });
  const bar = h('div', { class: 'gradbar' }), sw = h('div', { class: 'row wrap' }), pickBox = h('div', {}), err = h('p', { class: 'err' });
  let picker = null;
  const sync = () => { txt.value = cols.join(' -> '); bar.style.cssText = cols.length >= 2 ? gradStyle(cols) : ''; };
  const rebuild = () => {
    sel = Math.min(sel, Math.max(0, cols.length - 1));
    sw.replaceChildren(...cols.map((c, i) => h('button', { type: 'button', class: 'cswatch' + (i === sel ? ' sel' : ''), style: `background:${c}`, title: c, onclick: () => { sel = i; rebuild(); } })));
    picker = cols.length ? colorPicker(cols[sel], c => { cols[sel] = c; sync(); sw.children[sel].style.background = c; sw.children[sel].title = c; }) : null;
    pickBox.replaceChildren(...(picker ? [picker.el] : []));
    sync(); err.textContent = '';
  };
  txt.addEventListener('input', () => {
    const g = parseGrad(txt.value);
    err.textContent = txt.value.trim() && !g ? t('Use 2 to 8 colours like #RRGGBB -> #RRGGBB') : '';
    if (g) { cols = g; bar.style.cssText = gradStyle(g); rebuild(); txt.value = txt.value; err.textContent = ''; } else if (!txt.value.trim()) { cols = []; bar.style.cssText = ''; rebuild(); }
  });
  const more = btnEl('+ ' + t('Color'), () => { if (cols.length >= 8) return; if (cols.length < 2) cols = ['#5B6CFF', '#8A6BFF']; else cols.splice(sel + 1, 0, cols[sel]); sel = cols.length < 3 ? 0 : sel + 1; rebuild(); }, 'small');
  const less = btnEl('− ' + t('Color'), () => { if (cols.length <= 2) return; cols.splice(sel, 1); rebuild(); }, 'small');
  rebuild();
  return { el: h('div', {}, h('label', {}, t('Gradient'), txt), bar, sw, pickBox, h('div', { class: 'row' }, more, less), err),
    // null = invalid, [] = none (default look), array = custom
    get: () => (txt.value.trim() ? parseGrad(txt.value) : []) };
}
function gradModal(title, start, onSave) {
  const f = gradField(start);
  modal(title, f.el, btnEl(t('Save'), () => { const g = f.get(); if (g === null) return; closeModal(); onSave(g); }, 'primary wide'),
    btnEl(t('Back to default colors'), () => { closeModal(); onSave([]); }, 'wide'));
}

// ---------- building the menu ----------
function menuBlockNode(id) {
  const d = blockDef(id), o = cur.menu.over[id] || {};
  const btn = (cls, label, fn) => h('button', { class: `btn ${cls}`, style: gradStyle(o.grad), onclick: fn }, label);
  switch (id) {
    case 'score': return h('div', { class: 'score-card' }, h('div', { class: 'score-label' }, t('Your score')),
      h('div', { class: 'score' + (cur.score < 0 ? ' neg' : '') }, String(cur.score)),
      h('div', { class: 'row' },
        h('button', { class: 'btn small', onclick: undo, disabled: !cur.hist.length }, '↶ ' + t('Undo')),
        h('button', { class: 'btn small', onclick: redo, disabled: !cur.redo.length }, t('Redo') + ' ↷')));
    case 'pos': return btn('pos', '+ ' + t('Positive'), () => go('groups', { type: 'pos' }));
    case 'neg': return btn('neg', '− ' + t('Negative'), () => go('groups', { type: 'neg' }));
    case 'hkgrid': return cur.menu.hkMain ? h('div', { class: 'grid3 hkgrid' }, cur.hotkeys.slice(0, cur.menu.hkMain).map((_, i) => hotkeySlot(i, false)))
      : h('p', { class: 'muted small' }, t('No hotkey slots on the main menu.'));
    case 'ideas': return h('div', { class: 'card' }, ideaInput(), h('button', { class: 'btn btn-violet wide', onclick: () => go('ideas') }, '💡 ' + t('Show ideas') + ` (${cur.ideas.length})`));
    default: return btn(d.cls, `${d.icon} ${t(d.label)}`, () => go(d.go));
  }
}
// slots: add one to the main menu (main = true) or the extra menu
function hkAdd(main) {
  if (cur.hotkeys.length >= HK_MAX) return false;
  if (main) {
    const r0 = Math.ceil(cur.menu.hkMain / 3);
    cur.hotkeys.splice(cur.menu.hkMain, 0, null); cur.menu.hkMain++;
    const d = Math.ceil(cur.menu.hkMain / 3) - r0;
    if (d > 0) { const p = Object.assign({}, layoutOf('hkgrid')); p.h += d * HK_ROW; cur.menu.pos.hkgrid = p; }
  } else cur.hotkeys.push(null);
  return true;
}
function hkRemoveMain() {
  if (cur.menu.hkMain <= 0) return;
  const r0 = Math.ceil(cur.menu.hkMain / 3);
  cur.menu.hkMain--;
  const d = r0 - Math.ceil(cur.menu.hkMain / 3);
  if (d > 0) { const p = Object.assign({}, layoutOf('hkgrid')); p.h = Math.max(MIN_H, p.h - d * HK_ROW); cur.menu.pos.hkgrid = p; }
}
const menuBottom = () => Math.max(60, ...cur.menu.order.filter(id => !(cur.menu.over[id] || {}).hidden).map(id => { const p = layoutOf(id); return p.y + p.h; })) + 10;
function menuGrid() {
  const canvas = h('div', { class: 'menu-canvas' + (menuEdit ? ' editing' + (cur.menu.snap ? ' snap' : '') : '') });
  const fit = () => { canvas.style.height = menuBottom() + 'px'; };
  // limits in % of the column so a block stays on screen: lo = left screen edge, hi = right screen edge
  const bounds = () => { const r = canvas.getBoundingClientRect(), W = r.width || 1; return { W, lo: -r.left / W * 100, hi: (document.documentElement.clientWidth - r.left) / W * 100 }; };
  const keep = (p, b) => Math.min(Math.max(p.x, b.lo), Math.max(b.lo, b.hi - p.w));
  canvas.clampAll = () => { const b = bounds(); canvas.querySelectorAll('.mblock').forEach(el => { const p = layoutOf(el.dataset.id); el.style.left = keep(p, b) + '%'; }); };
  const place = (el, p) => { el.style.left = p.x + '%'; el.style.top = p.y + 'px'; el.style.width = p.w + '%'; el.style.height = p.h + 'px'; };
  cur.menu.order.filter(id => !(cur.menu.over[id] || {}).hidden).forEach(id => {
    const el = h('div', { class: 'mblock' + (menuEdit ? ' editing' : '') + (menuEdit && menuSel === id ? ' selected' : '') , 'data-id': id }, h('div', { class: 'mcontent' }, menuBlockNode(id)));
    place(el, layoutOf(id));
    if (menuEdit) {
      const handle = h('div', { class: 'mresize', title: t('Resize') }, '◢');
      el.append(handle, h('span', { class: 'mlabel' }, t(blockDef(id).label)));
      const drag = (ev, mode) => {
        ev.preventDefault(); ev.stopPropagation();
        const wasSel = menuSel === id; menuSel = id;
        document.querySelectorAll('.mblock.selected').forEach(x => x.classList.remove('selected')); el.classList.add('selected');
        const bd = bounds(), W = bd.W, p0 = Object.assign({}, layoutOf(id)), sx = ev.clientX, sy = ev.clientY, snap = cur.menu.snap;
        const sn = (v, st) => (snap ? Math.round(v / st) * st : v);
        let p = p0, moved = false;
        el.setPointerCapture(ev.pointerId);
        const mv = e => {
          moved = true;
          const dx = (e.clientX - sx) / W * 100, dy = e.clientY - sy;
          p = Object.assign({}, p0);
          if (mode === 'move') { p.x = Math.min(bd.hi - p0.w, Math.max(bd.lo, sn(p0.x + dx, SNAP_X))); p.y = Math.max(0, sn(p0.y + dy, SNAP_Y)); }
          else { p.w = Math.min(bd.hi - p0.x, Math.max(MIN_W, sn(p0.w + dx, SNAP_X))); p.h = Math.max(MIN_H, sn(p0.h + dy, SNAP_Y)); }
          place(el, p); cur.menu.pos[id] = p; fit();
        };
        const up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); if (moved) { cur.menu.pos[id] = p; save(); } if (moved || !wasSel) render(); };
        el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      };
      el.addEventListener('pointerdown', e => drag(e, 'move'));
      handle.addEventListener('pointerdown', e => drag(e, 'size'));
    }
    canvas.append(el);
  });
  fit();
  requestAnimationFrame(() => canvas.isConnected && canvas.clampAll());
  return canvas;
}
function menuHiddenList() { return cur.menu.order.filter(id => (cur.menu.over[id] || {}).hidden); }
function addBackModal() {
  const list = menuHiddenList();
  modal(t('Add back to the menu'), list.length ? list.map(id => h('div', { class: 'row-item' }, h('span', { class: 'main' }, t(blockDef(id).label)),
    btnEl(t('Add'), () => { delete cur.menu.over[id].hidden; tidyOv(id); save(); closeModal(); render(); }, 'small primary'))) : h('p', { class: 'muted' }, t('Nothing was removed.')));
}
function resetMenu() { confirmBox(t('Reset the whole main menu to normal?'), () => { cur.menu = defaultMenu(); menuEdit = false; menuSel = null; save(); render(); }, t('Reset')); }
// tools for the selected block
function menuSelTools() {
  const id = menuSel && menuHiddenList().indexOf(menuSel) < 0 ? menuSel : null;
  if (!id) return h('p', { class: 'muted small' }, t('Tap a block to select it. Drag it to move (any direction), drag the corner to resize. Full-width blocks must be made narrower before they can move sideways.'));
  const d = blockDef(id), o = ov(id);
  const tb = (label, fn, cls = '') => h('button', { class: 'btn small ' + cls, onclick: fn }, label);
  return h('div', { class: 'mtools' }, h('b', { class: 'mname' }, t(d.label)),
    d.kind === 'btn' ? tb('🎨 ' + t('Gradient'), () => gradModal(t(d.label), o.grad, g => { if (g.length) o.grad = g; else delete o.grad; tidyOv(id); save(); render(); })) : null,
    id === 'hkgrid' ? tb('+ ' + t('Slot'), () => { hkAdd(true); save(); render(); }) : null,
    id === 'hkgrid' ? tb('− ' + t('Slot'), () => { hkRemoveMain(); save(); render(); }) : null,
    tb('⟲ ' + t('Reset'), () => { delete cur.menu.over[id]; delete cur.menu.pos[id]; save(); render(); }),
    tb('✕ ' + t('Remove'), () => confirmBox(t('Remove this from the main menu? You can add it back in Settings.'), () => { ov(id).hidden = true; menuSel = null; save(); render(); }, t('Remove')), 'danger'));
}
function menuEditBar() {
  const n = menuHiddenList().length;
  return h('div', { class: 'card hero' }, h('b', {}, '✎ ' + t('Editing the main menu')),
    h('p', { class: 'muted small' }, t('Move, resize, recolor or remove blocks. The ↺ button at the top right resets everything.')),
    h('div', { class: 'row wrap' }, btnEl('✔ ' + t('Done'), () => { menuEdit = false; menuSel = null; render(); }, 'small primary'),
      h('label', { class: 'row small' }, h('input', { type: 'checkbox', checked: !!cur.menu.snap, onchange: e => { cur.menu.snap = e.target.checked; save(); render(); } }), t('Snap to grid')),
      btnEl('+ ' + t('Add back') + (n ? ` (${n})` : ''), addBackModal, 'small')),
    menuSelTools());
}
function menuSettings() {
  const hid = id => (cur.menu.over[id] || {}).hidden;
  return h('div', { class: 'card' }, h('h2', {}, '☰ ' + t('Main menu')),
    btnEl('✎ ' + t('Edit main menu'), () => { menuEdit = true; go('home'); }, 'small primary'),
    h('p', { class: 'muted small' }, t('Add back removed blocks or reset a single block to how it was.')),
    cur.menu.order.map(id => h('div', { class: 'row-item' }, h('span', { class: 'main' + (hid(id) ? ' muted' : '') }, t(blockDef(id).label) + (hid(id) ? ' (' + t('removed') + ')' : '')),
      hid(id) ? btnEl(t('Add back'), () => { delete cur.menu.over[id].hidden; tidyOv(id); save(); render(); }, 'small primary') : null,
      cur.menu.over[id] ? btnEl(t('Reset'), () => { delete cur.menu.over[id]; delete cur.menu.pos[id]; save(); render(); }, 'small') : null)));
}

window.addEventListener('resize', () => { const c = document.querySelector('.menu-canvas'); if (c && c.clampAll) c.clampAll(); });
