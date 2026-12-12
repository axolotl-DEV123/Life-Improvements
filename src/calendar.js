// calendar - 04-12-2026
// cur.cal = [{ id, text, kind:'todo'|'reminder', date:'YYYY-MM-DD', time:'HH:MM'|'', repeat:'none'|'yearly'|'days', every:N, done:{ 'YYYY-MM-DD': true } }]
// 'none' = that date only, 'yearly' = same day every year, 'days' = starts on date, then every N days. reminders pop up at their time (08:00 if none)
let calMonth = null, calDay = null;                     // calMonth = first day of shown month, calDay = selected 'YYYY-MM-DD'
const calParse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const calDays = (a, b) => Math.round((Date.UTC(...b.split('-').map((n, i) => (i === 1 ? n - 1 : n))) - Date.UTC(...a.split('-').map((n, i) => (i === 1 ? n - 1 : n)))) / 86400000);
function calHits(e, k) {
  if (e.repeat === 'yearly') {
    const [, m, d] = e.date.split('-'), [y, km, kd] = k.split('-');
    if (+y < +e.date.slice(0, 4)) return false;
    if (m === km && d === kd) return true;
    return m === '02' && d === '29' && km === '02' && kd === '28' && new Date(+y, 1, 29).getDate() !== 29;   // 29 feb -> 28 feb in other years
  }
  if (e.repeat === 'days') { const n = calDays(e.date, k); return n >= 0 && n % e.every === 0; }
  return e.date === k;
}
const calFor = k => cur.cal.filter(e => calHits(e, k)).sort((a, b) => (a.time || '08:00') < (b.time || '08:00') ? -1 : 1);
// todos, goals and ideas whose due date names this exact day
function calTodos(k, list = cur.todos, out = []) {
  const hit = x => x.due && x.due.length >= 10 && x.due.slice(0, 10) === k;
  list.forEach(x => { if (!x.done && hit(x)) out.push(x); calTodos(k, x.subs || [], out); });
  if (list === cur.todos) { cur.goals.forEach(g => { if (!g.done && hit(g)) out.push(g); }); cur.ideas.forEach(i => { if (hit(i)) out.push(i); }); }
  return out;
}
function calForm(e, date) {
  formModal(t(e ? 'Edit entry' : 'Add to calendar'), [
    { name: 'text', label: 'Text', maxlength: 100, value: e ? e.text : '' },
    { name: 'kind', label: 'Type', options: [['reminder', t('Reminder')], ['todo', t('ToDo')]], value: e ? e.kind : 'reminder' },
    { name: 'date', label: 'Date (dd.mm.yyyy), for repeating: first day', maxlength: 10, value: e ? calShow(e.date) : calShow(date) },
    { name: 'time', label: 'Time (optional)', maxlength: 8, placeholder: timePlaceholder(), value: e ? fmtTime(e.time) : '' },
    { name: 'repeat', label: 'Repeat', options: [['none', t('This day only')], ['yearly', t('Every year')], ['days', t('Every X days')]], value: e ? e.repeat : 'none' },
    { name: 'every', label: 'X days (only for "Every X days"), e.g. pills', type: 'number', min: 1, max: 3650, value: e && e.repeat === 'days' ? e.every : 1 }
  ], 'Save', v => {
    if (!v.text) return t('Name is required.');
    const m = v.date.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (!m) return t('Date not understood. Use dd.mm.yyyy.');
    const dt = new Date(+m[3], +m[2] - 1, +m[1]);
    if (dt.getDate() !== +m[1] || dt.getMonth() !== +m[2] - 1 || +m[3] < 1970 || +m[3] > 2200) return t('Date not understood. Use dd.mm.yyyy.');
    const time = parseTime(v.time); if (time === null) return t('Time not understood.');
    const every = Number(v.every);
    if (v.repeat === 'days' && !(Number.isInteger(every) && every >= 1 && every <= 3650)) return t('X must be 1 to 3650.');
    const o = { text: v.text, kind: v.kind === 'todo' ? 'todo' : 'reminder', date: dayKey(dt), time, repeat: ['yearly', 'days'].includes(v.repeat) ? v.repeat : 'none', every: v.repeat === 'days' ? every : 1 };
    if (e) Object.assign(e, o); else cur.cal.push(Object.assign({ id: uid(), done: {} }, o));
    calDay = o.date; calMonth = new Date(dt.getFullYear(), dt.getMonth(), 1);
    save(); render();
  });
}
const calShow = k => k.split('-').reverse().join('.');
function calEntry(e, k) {
  const rep = e.repeat === 'yearly' ? ' ↻ ' + t('yearly') : e.repeat === 'days' ? ' ↻ ' + tf('every {n} days', { n: e.every }) : '';
  const done = !!e.done[k];
  return h('div', { class: 'row-item' + (done ? ' done' : '') },
    h('button', { class: 'btn main', onclick: () => { if (done) delete e.done[k]; else e.done[k] = true; save(); render(); } },
      h('span', {}, (done ? '☑ ' : '☐ ') + (e.kind === 'reminder' ? '🔔 ' : '') + e.text),
      h('span', { class: 'muted' }, (e.time ? fmtTime(e.time) : '') + rep)),
    h('button', { class: 'btn x edit', onclick: () => calForm(e) }, '✎'),
    h('button', { class: 'btn x', onclick: () => confirmBox(t(e.repeat === 'none' ? 'Remove this entry?' : 'Remove this entry and all its repeats?'), () => { cur.cal = cur.cal.filter(x => x !== e); save(); render(); }) }, '✕'));
}
function viewCalendar() {
  const today = dayKey();
  if (!calMonth) { const d = new Date(); calMonth = new Date(d.getFullYear(), d.getMonth(), 1); }
  if (!calDay) calDay = today;
  const y = calMonth.getFullYear(), m = calMonth.getMonth(), loc = lang() === 'de' ? 'de-DE' : 'en-GB';
  const shift = n => () => { calMonth = new Date(y, m + n, 1); render(); };
  const lead = (new Date(y, m, 1).getDay() + 6) % 7, nd = new Date(y, m + 1, 0).getDate();
  const names = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(loc, { weekday: 'short' }));
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push(h('span', { class: 'calc empty' }));
  for (let d = 1; d <= nd; d++) {
    const k = dayKey(new Date(y, m, d)), n = calFor(k).length + calTodos(k).length;
    cells.push(h('button', { class: 'calc' + (k === today ? ' today' : '') + (k === calDay ? ' sel' : ''), onclick: () => { calDay = k; render(); } }, String(d), n ? h('i', {}, n > 3 ? '●●●+' : '●'.repeat(n)) : null));
  }
  const items = calFor(calDay), tds = calTodos(calDay);
  return screen(t('Calendar'), 'home',
    h('div', { class: 'calnav' },
      h('button', { class: 'btn small', onclick: shift(-1) }, '◀'),
      h('b', {}, calMonth.toLocaleDateString(loc, { month: 'long', year: 'numeric' })),
      h('button', { class: 'btn small', onclick: shift(1) }, '▶'),
      h('button', { class: 'btn small', onclick: () => { calMonth = null; calDay = null; render(); } }, t('Today'))),
    h('div', { class: 'calgrid' }, names.map(n => h('span', { class: 'calh' }, n)), cells),
    h('div', { class: 'card' }, h('h2', {}, calParse(calDay).toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })),
      items.map(e => calEntry(e, calDay)),
      tds.map(x => h('div', { class: 'row-item' }, h('span', { class: 'main' }, (x.term ? '🎯 ' : x.at ? '💡 ' : '☐ ') + x.text), h('span', { class: 'muted' }, t("ToDo's") + (x.due.length > 10 ? ' ' + fmtTime(x.due.slice(11)) : '')))),
      items.length || tds.length ? null : h('p', { class: 'muted' }, t('Nothing on this day.')),
      btnEl('+ ' + t('Add to calendar'), () => calForm(null, calDay), 'wide primary')));
}
// pop-up at the entry's time (reminders only, up to 10 min late, once per entry per day)
function calAlerts() {
  const tk = dayKey();
  if (!cur.calFired || cur.calFired.day !== tk) cur.calFired = { day: tk, ids: [] };
  const d = new Date(), nowMin = d.getHours() * 60 + d.getMinutes();
  for (const e of calFor(tk)) {
    if (e.kind !== 'reminder' || e.done[tk] || cur.calFired.ids.includes(e.id)) continue;
    const [hh, mm] = (e.time || '08:00').split(':').map(Number), at = hh * 60 + mm;
    if (nowMin < at) continue;
    cur.calFired.ids.push(e.id); save();
    if (nowMin - at > 10) continue;
    if (!window.liaApp && document.getElementById('modal')) { cur.calFired.ids.pop(); continue; }
    if (window.liaApp) window.liaApp.remind(e.text, 'popup', { title: t('Calendar'), done: t('Done'), desc: e.time ? fmtTime(e.time) : '', theme: cur.settings.theme });
    else modal('📅 ' + t('Calendar'), h('p', { class: 'big-text' }, e.text), e.time ? h('p', { class: 'muted' }, fmtTime(e.time)) : null);
  }
}
