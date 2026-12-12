// life improvements app v1 - 17-11-2026
'use strict';

const $app = document.getElementById('app');
// 17-11-2026 desktop app: window.liaStore (preload) saves to a .json file, browser falls back to localStorage
const store = {
  get(k, d) {
    try {
      const v = window.liaStore ? window.liaStore.get(k) : JSON.parse(localStorage.getItem(k));
      return v == null ? d : v;
    } catch { return d; }
  },
  set(k, v) { if (window.liaStore) window.liaStore.set(k, v); else localStorage.setItem(k, JSON.stringify(v)); },
  remove(k) { if (window.liaStore) window.liaStore.remove(k); else localStorage.removeItem(k); }
};
const uid = () => Math.random().toString(36).slice(2, 9);
const clampInt = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(v) || 0)));
const fmt = n => (n > 0 ? '+' : '') + n;
const LEVELS = ['Low', 'Medium', 'High'];
const weekday = (d = new Date()) => (d.getDay() + 6) % 7;   // Mon=0 ... Sun=6
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

let users = store.get('lia_users', {});
let cur = null;          // logged in user
let view = 'auth';
let ctx = {};
let medActive = false;
let lastMed = Date.now();
const lastFire = {};     // reminder id -> last popup time

// ---------- translations (english text is the key) ----------
const DE = {
  'Hi': 'Hallo', 'Help': 'Hilfe', 'Your score': 'Dein Punktestand', 'Undo': 'Rückgängig', 'Redo': 'Wiederholen',
  'Positive': 'Positiv', 'Negative': 'Negativ', 'Config': 'Konfiguration', 'Meditation': 'Meditation',
  'Reminders': 'Erinnerungen', 'Hotlines': 'Hotlines', 'Settings': 'Einstellungen', 'Back': 'Zurück',
  'Close': 'Schließen', 'Cancel': 'Abbrechen', 'Save': 'Speichern', 'Add': 'Hinzufügen', 'Import': 'Importieren',
  'Export': 'Exportieren', 'Explore': 'Entdecken', 'Publish': 'Veröffentlichen', 'Name': 'Name',
  'Age (optional)': 'Alter (optional)', 'Email (optional)': 'E-Mail (optional)', 'Password': 'Passwort',
  'Sign up': 'Registrieren', 'Log in': 'Anmelden', 'Log out': 'Abmelden',
  'Already have an account? Log in': 'Schon ein Konto? Anmelden', 'No account yet? Sign up': 'Noch kein Konto? Registrieren',
  'Email is only saved for future password recovery.': 'Die E-Mail wird nur für eine spätere Passwort-Wiederherstellung gespeichert.',
  'Please enter a name.': 'Bitte gib einen Namen ein.', 'Please enter a password.': 'Bitte gib ein Passwort ein.',
  'Password needs at least 4 characters.': 'Das Passwort braucht mindestens 4 Zeichen.',
  'That name is already taken.': 'Dieser Name ist schon vergeben.', 'Wrong name or password.': 'Falscher Name oder Passwort.',
  'Age must be a whole number from 1 to 120.': 'Das Alter muss eine ganze Zahl von 1 bis 120 sein.',
  'Invalid email.': 'Ungültige E-Mail.', 'Need help?': 'Brauchst du Hilfe?', 'Use this as a way to add suggestions or make your configs public.': 'Nutze das, um Vorschläge zu machen oder deine Configs öffentlich zu machen.',
  'Write me a DM on Discord:': 'Schreib mir eine DM auf Discord:',
  'No groups yet.': 'Noch keine Gruppen.', 'No tasks yet.': 'Noch keine Aufgaben.', 'tasks': 'Aufgaben',
  'Add positive group': 'Positive Gruppe hinzufügen', 'Add negative group': 'Negative Gruppe hinzufügen',
  'Add task': 'Aufgabe hinzufügen', 'Group name': 'Gruppenname', 'Task name': 'Aufgabenname',
  'Low points': 'Punkte (niedrig)', 'Medium points': 'Punkte (mittel)', 'High points': 'Punkte (hoch)',
  'Points must be 1 to 1000.': 'Punkte müssen zwischen 1 und 1000 liegen.', 'Name is required.': 'Name ist erforderlich.',
  'Remove this?': 'Das entfernen?', 'Low': 'Niedrig', 'Medium': 'Mittel', 'High': 'Hoch',
  'Choose intensity': 'Intensität wählen', 'Reset score': 'Punktestand zurücksetzen', 'Set score to…': 'Punktestand setzen auf…',
  'New score': 'Neuer Punktestand', 'Score must be a whole number.': 'Der Punktestand muss eine ganze Zahl sein.',
  'Reset the score to 0?': 'Punktestand auf 0 zurücksetzen?', 'Nothing to undo': 'Nichts zum Rückgängigmachen',
  'Nothing to redo': 'Nichts zum Wiederholen', 'Undone': 'Rückgängig gemacht', 'Redone': 'Wiederholt',
  'Your config code': 'Dein Konfigurationscode', 'Copy': 'Kopieren', 'Copied!': 'Kopiert!',
  'Share this code only with people you want to use your config.': 'Teile diesen Code nur mit Leuten, die deine Konfiguration nutzen sollen.',
  'Import a config': 'Konfiguration importieren', 'Paste the code here': 'Code hier einfügen',
  'That code is not valid.': 'Dieser Code ist ungültig.', 'Imported': 'Importiert', 'Publish your config': 'Konfiguration veröffentlichen',
  'Title': 'Titel', 'Description': 'Beschreibung', 'Minimum age': 'Mindestalter', 'Title is required.': 'Titel ist erforderlich.',
  'Minimum age must be 3 to 25.': 'Das Mindestalter muss 3 bis 25 sein.', 'Published!': 'Veröffentlicht!',
  'Browse configs': 'Configs durchsuchen', 'Nothing published yet.': 'Noch nichts veröffentlicht.',
  'Only visible on this device for now (no server yet).': 'Vorerst nur auf diesem Gerät sichtbar (noch kein Server).',
  'by': 'von', 'Age': 'Alter', 'too young': 'zu jung', 'Delete': 'Löschen',
  'Emergency': 'Notruf', 'Mental health': 'Psychische Gesundheit', 'Search country': 'Land suchen',
  'Numbers can change. Please double-check them. In immediate danger call your local emergency number.':
    'Nummern können sich ändern. Bitte prüfe sie. Bei akuter Gefahr wähle die lokale Notrufnummer.',
  'Start now (5 min)': 'Jetzt starten (5 Min.)', 'Auto start every X minutes (0 = off)': 'Automatisch alle X Minuten starten (0 = aus)',
  'Locks the app screen for 5 minutes, plays calm music and guides your breathing.':
    'Sperrt den App-Bildschirm für 5 Minuten, spielt ruhige Musik und führt deine Atmung an.',
  'Breathe in': 'Einatmen', 'Hold': 'Halten', 'Breathe out': 'Ausatmen', 'Well done': 'Gut gemacht', 'Finish': 'Fertig',
  'Add reminder': 'Erinnerung hinzufügen', 'Reminder text': 'Erinnerungstext', 'Every X minutes': 'Alle X Minuten',
  'Minutes must be 1 to 1440.': 'Minuten müssen zwischen 1 und 1440 liegen.', 'No reminders yet.': 'Noch keine Erinnerungen.',
  'Reminder': 'Erinnerung', 'every': 'alle', 'min': 'Min.', 'on': 'an', 'off': 'aus',
  'Reminders only appear while this app is open in a tab.': 'Erinnerungen erscheinen nur, solange die App in einem Tab geöffnet ist.',
  'Dark / light mode': 'Dunkel- / Hellmodus', 'Dark': 'Dunkel', 'Light': 'Hell', 'Language': 'Sprache',
  'Volume': 'Lautstärke', 'Saved': 'Gespeichert', 'Account': 'Konto', 'Email': 'E-Mail',
  'Positive points': 'Pluspunkte', 'Negative points': 'Minuspunkte', 'Score reset': 'Zurückgesetzt', 'Set score': 'Punktestand gesetzt'
};
Object.assign(DE, DE_EXTRA);
const ES = {
  'Hi': 'Hola', 'Help': 'Ayuda', 'Your score': 'Tu puntuación', 'Undo': 'Deshacer', 'Redo': 'Rehacer',
  'Positive': 'Positivo', 'Negative': 'Negativo', 'Config': 'Configuración', 'Meditation': 'Meditación',
  'Reminders': 'Recordatorios', 'Hotlines': 'Líneas de ayuda', 'Settings': 'Ajustes', 'Back': 'Atrás',
  'Close': 'Cerrar', 'Save': 'Guardar', 'Add': 'Añadir', 'Import': 'Importar', 'Export': 'Exportar',
  'Name': 'Nombre', 'Password': 'Contraseña', 'Sign up': 'Registrarse', 'Log in': 'Iniciar sesión', 'Log out': 'Cerrar sesión',
  'Please enter a name.': 'Por favor introduce un nombre.', 'Please enter a password.': 'Por favor introduce una contraseña.',
  'Wrong name or password.': 'Nombre o contraseña incorrectos.', 'Language': 'Idioma', 'Dark': 'Oscuro', 'Light': 'Claro',
  'Routine': 'Rutina', "ToDo's": 'Tareas', 'Hotkeys': 'Atajos', 'Recommended': 'Recomendado', 'Volume': 'Volumen',
  'Saved': 'Guardado', 'No groups yet.': 'Aún no hay grupos.', 'No tasks yet.': 'Aún no hay tareas.', 'tasks': 'tareas',
  'Add task': 'Añadir tarea', 'Name is required.': 'El nombre es obligatorio.', 'Remove this?': '¿Eliminar esto?',
  'Breathe in': 'Inhala', 'Hold': 'Mantén', 'Breathe out': 'Exhala', 'Well done': 'Bien hecho', 'Finish': 'Terminar',
  'Start now': 'Empezar ahora', 'Leave': 'Salir', 'Done': 'Hecho', 'today': 'hoy', 'Streak': 'Racha', 'days': 'días',
  'Based on your score, history and gaps. Fully offline.': 'Basado en tu puntuación, historial y huecos. Totalmente offline.',
  'From your history': 'De tu historial', 'Keep going': 'Sigue así', 'Config idea': 'Idea de config', 'Tip': 'Consejo', 'Refresh': 'Actualizar'
};
const FR = {
  'Hi': 'Salut', 'Help': 'Aide', 'Your score': 'Ton score', 'Undo': 'Annuler', 'Redo': 'Rétablir',
  'Positive': 'Positif', 'Negative': 'Négatif', 'Config': 'Config', 'Meditation': 'Méditation',
  'Reminders': 'Rappels', 'Hotlines': 'Lignes d\'aide', 'Settings': 'Paramètres', 'Back': 'Retour',
  'Close': 'Fermer', 'Save': 'Enregistrer', 'Add': 'Ajouter', 'Import': 'Importer', 'Export': 'Exporter',
  'Name': 'Nom', 'Password': 'Mot de passe', 'Sign up': "S'inscrire", 'Log in': 'Connexion', 'Log out': 'Déconnexion',
  'Please enter a name.': 'Entre un nom.', 'Please enter a password.': 'Entre un mot de passe.',
  'Wrong name or password.': 'Nom ou mot de passe incorrect.', 'Language': 'Langue', 'Dark': 'Sombre', 'Light': 'Clair',
  'Routine': 'Routine', "ToDo's": 'À faire', 'Hotkeys': 'Raccourcis', 'Recommended': 'Recommandé', 'Volume': 'Volume',
  'Saved': 'Enregistré', 'No groups yet.': 'Pas encore de groupes.', 'No tasks yet.': 'Pas encore de tâches.', 'tasks': 'tâches',
  'Add task': 'Ajouter une tâche', 'Name is required.': 'Le nom est requis.', 'Remove this?': 'Supprimer ?',
  'Breathe in': 'Inspire', 'Hold': 'Retiens', 'Breathe out': 'Expire', 'Well done': 'Bravo', 'Finish': 'Terminer',
  'Start now': 'Commencer', 'Leave': 'Quitter', 'Done': 'Fait', 'today': "aujourd'hui", 'Streak': 'Série', 'days': 'jours',
  'Based on your score, history and gaps. Fully offline.': 'Basé sur ton score, historique et manques. Entièrement hors ligne.',
  'From your history': 'Depuis ton historique', 'Keep going': 'Continue', 'Config idea': 'Idée de config', 'Tip': 'Astuce', 'Refresh': 'Actualiser'
};
const LANGS = { de: DE, es: ES, fr: FR };
const lang = () => (cur && cur.settings.lang) || store.get('lia_ui', {}).lang || 'en';
const t = s => (LANGS[lang()] && LANGS[lang()][s]) || s;
const tf = (s, vars) => t(s).replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] != null ? vars[k] : ''));   // text with {placeholders}

// ---------- small dom helpers ----------
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k === 'value' || k === 'checked' || k === 'selected') e[k] = v;
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  for (const c of kids.flat(Infinity)) {
    if (c == null || c === false) continue;
    e.append(c.nodeType ? c : document.createTextNode(c));
  }
  return e;
}
function toast(msg) {
  const e = h('div', { class: 'toast' }, msg);
  document.body.append(e);
  setTimeout(() => e.remove(), 2200);
}
function closeModal() { const m = document.getElementById('modal'); if (m) m.remove(); }
function modal(title, ...body) {
  closeModal();
  const box = h('div', { class: 'modal-box' }, h('h2', {}, title), body,
    h('button', { class: 'btn ghost', onclick: closeModal }, t('Close')));
  document.body.append(h('div', { class: 'overlay', id: 'modal' }, box));
}
// 20-11-2026 in-app confirm. the native confirm() box looks like windows and leaves the page without keyboard focus (text boxes stop working)
function confirmBox(msg, onYes, yesLabel = 'Delete') {
  closeModal();
  const box = h('div', { class: 'modal-box' }, h('h2', {}, t('Please confirm')), h('p', {}, msg),
    h('div', { class: 'grid2' }, h('button', { class: 'btn', onclick: closeModal }, t('Cancel')),
      h('button', { class: 'btn danger', onclick: () => { closeModal(); onYes(); } }, t(yesLabel))));
  document.body.append(h('div', { class: 'overlay', id: 'modal' }, box));
}
window.addEventListener('keydown', e => { if (e.key === 'Escape' && !medActive) closeModal(); });
// fields: [{name,label,type,value,min,max,maxlength}], onSubmit(values) returns error text or nothing
function formModal(title, fields, submitLabel, onSubmit) {
  const err = h('p', { class: 'err' });
  const inputs = fields.map(f => f.options
    ? h('select', {}, f.options.map(([v, l]) => h('option', { value: v, selected: v === f.value }, l)))
    : h('input', { type: f.type || 'text', value: f.value ?? '', min: f.min, max: f.max, maxlength: f.maxlength, placeholder: f.placeholder ? f.placeholder : undefined }));
  const form = h('form', {
    onsubmit: e => {
      e.preventDefault();
      const vals = {};
      fields.forEach((f, i) => { vals[f.name] = inputs[i].value.trim(); });
      const r = onSubmit(vals);
      const fin = x => { if (x) err.textContent = x; else closeModal(); };   // 23-11-2026 async submit handlers
      if (r && typeof r.then === 'function') r.then(fin); else fin(r);
    }
  }, fields.map((f, i) => h('label', {}, t(f.label), inputs[i])), err,
    h('button', { class: 'btn primary wide', type: 'submit' }, t(submitLabel)));
  modal(title, form);
  setTimeout(() => { const i = inputs.find(x => x.tagName === 'INPUT' || x.tagName === 'SELECT' || x.tagName === 'TEXTAREA'); if (i) try { i.focus(); } catch {} }, 40);
}
function helpModal() {
  modal(t('Need help?'),
    h('p', {}, t('Write me a DM on Discord:') + ' thomasdercoole12'),
    h('p', { class: 'muted' }, t('Use this as a way to add suggestions or make your configs public.')));   // 21-11-2026
}

// ---------- data ----------
const task = (name, ...lv) => ({ id: uid(), name, levels: lv.map(([label, pts]) => ({ label, pts })) });
const defaultGroups = type => type === 'pos' ? [
  { id: uid(), name: 'Health', tasks: [
    task('Workout', ['Light (15-30 min)', 2], ['Medium (30-60 min)', 5], ['Hard (60+ min)', 10]),
    task('Drank enough water', ['1-2 glasses', 1], ['Half the goal', 2], ['Full goal', 3]),
    task('Slept 7-9 hours', ['6-7 h', 3], ['7-9 h', 5], ['Perfect + on time', 8]),
    task('Healthy meal', ['One meal', 2], ['Two meals', 4], ['All day clean', 7]),
    task('Went for a walk', ['10-20 min', 1], ['30-45 min', 3], ['1 h+', 5])] },
  { id: uid(), name: 'Mind', tasks: [
    task('Meditated', ['5 min', 1], ['10-20 min', 3], ['30+ min', 5]),
    task('Read a book', ['10 min', 1], ['30 min', 3], ['1 h+', 6]),
    task('Learned something new', ['Short peek', 2], ['Solid session', 4], ['Deep dive', 8]),
    task('Journaled', ['Few lines', 1], ['Full page', 3], ['Deep reflection', 5]),
    task('Digital detox', ['30 min', 2], ['2 h', 4], ['Half day+', 7])] },
  { id: uid(), name: 'Social', tasks: [
    task('Helped someone', ['Small favor', 2], ['Real help', 5], ['Big help', 10]),
    task('Called a friend or family', ['Quick chat', 1], ['Long call', 3], ['Visited in person', 5]),
    task('Act of kindness', ['Small gesture', 2], ['Meaningful', 4], ['Significant', 8])] },
  { id: uid(), name: 'Productivity', tasks: [
    task('Focused work block', ['25 min', 2], ['50 min', 4], ['2 h+', 8]),
    task('Finished a task', ['Quick win', 1], ['Solid task', 3], ['Big finish', 6]),
    task('Planned the day', ['Quick list', 1], ['Detailed plan', 3], ['Full review', 5])] },
  { id: uid(), name: 'Growth', tasks: [
    task('Practiced a skill', ['15 min', 2], ['30-45 min', 4], ['1 h+', 7]),
    task('Saved money', ['Small amount', 1], ['Good amount', 3], ['Big save', 6]),
    task('Outdoor time', ['15 min', 1], ['45 min', 3], ['2 h+', 5])] }
] : [
  { id: uid(), name: 'Health', tasks: [
    task('Junk food', ['A snack', 1], ['A meal', 3], ['All day', 5]),
    task('Skipped sleep', ['1-2 h short', 2], ['3-5 h short', 5], ['All night', 8]),
    task('Smoked / drank', ['A little', 3], ['A lot', 6], ['Heavy', 10]),
    task('Skipped exercise', ['One day', 1], ['Few days', 3], ['Week+', 5])] },
  { id: uid(), name: 'Habits', tasks: [
    task('Doomscrolling', ['Short (15-30 min)', 1], ['Mid (1-2 h)', 3], ['Long (3 h+)', 6]),
    task('Procrastinated', ['Short(30-90min)', 1], ['Mid(2-4h)', 3], ['Long(4-8h+)', 5]),
    task('Skipped a task', ['Small skip', 1], ['Medium skip', 2], ['Important skip', 4]),
    task('Late night screen', ['30-60 min', 2], ['1-2 h', 4], ['3 h+', 7])] },
  { id: uid(), name: 'Mind', tasks: [
    task('Negative self-talk', ['Brief', 1], ['Repeated', 3], ['All day', 6]),
    task('Compared to others', ['Short moment', 1], ['Long session', 3], ['Spiral', 5])] }
];
// 17-11-2026 fills fields added in v1.1 for accounts saved by older versions
function migrate(u) {
  u.routine = u.routine || { items: [], done: {} };
  u.todos = u.todos || [];
  const fixT = l => l.forEach(x => { if (x.prio == null) x.prio = 0; if (!x.created) x.created = Date.now(); if (!Array.isArray(x.subs)) x.subs = []; fixT(x.subs); });
  fixT(u.todos);                                                                           // 23-11-2026 todo fields
  u.goals = Array.isArray(u.goals) ? u.goals : [];
  u.goals.forEach(g => { if (g.target && !g.due) g.due = g.target; delete g.target; });   // 05-12-2026 goals use the flexible due date
  u.routine.alert = ['popup', 'notify', 'off'].includes(u.routine.alert) ? u.routine.alert : 'popup';
  u.routine.fired = u.routine.fired && Array.isArray(u.routine.fired.ids) ? u.routine.fired : { day: '', ids: [] };
  u.ideas = Array.isArray(u.ideas) ? u.ideas : [];
  u.slipTexts = Array.isArray(u.slipTexts) ? u.slipTexts : [];
  u.myConfigs = Array.isArray(u.myConfigs) ? u.myConfigs : []; u.myTips = Array.isArray(u.myTips) ? u.myTips : []; u.myTexts = Array.isArray(u.myTexts) ? u.myTexts : [];   // 03-12-2026
  if (!u.money || !Array.isArray(u.money.people)) u.money = { people: [{ id: 'me', name: u.name || 'Me' }], months: {} };
  delete u.premium; delete u.patron;                                                       // premium (01-12-2026) and patron (03-12-2026) removed
  u.habits = Array.isArray(u.habits) ? u.habits : [];
  u.habits.forEach(x => {                                                                   // 02-12-2026 habit fields
    if (x.kind === 'quit') { if (typeof x.since === 'string') x.since = new Date(x.since + 'T00:00:00').getTime(); if (x.bestMs == null) x.bestMs = (x.best || 0) * 864e5; x.saves = x.saves || 0; }
    else { if (!x.since) { const f = Object.keys(x.log || {}).sort()[0]; x.since = f ? new Date(f + 'T00:00:00').getTime() : Date.now(); } x.log = x.log || {}; x.frozen = x.frozen || {}; x.ice = x.ice || 0; x.sinceIce = x.sinceIce || 0; x.iceDay = x.iceDay || ''; if (!x.checked) x.checked = shiftDay(-1); }
  });                                      // 21-11-2026 habits
  const hk = Array.isArray(u.hotkeys) ? u.hotkeys : [];
  u.hotkeys = Array.from({ length: Math.min(HK_MAX, Math.max(HK_TOTAL, hk.length)) }, (_, i) => hk[i] || null);
  u.friends = Object.assign({ share: false, score: true, acts: true, list: [], reqs: [], done: [], pub: {} }, u.friends || {}); u.friends.list = u.friends.list.filter(f => f && f.state); delete u.friends.fid;   // 05-12-2026 friends
  if (!Array.isArray(u.cal)) u.cal = []; u.cal.forEach(e => { if (!e.done) e.done = {}; });   // 04-12-2026 calendar
  u.menu = fixMenu(u.menu);                                                                // 03-12-2026 customizable main menu
  const s = u.settings;
  if (s.medSeconds == null) s.medSeconds = 300;
  if (s.medVolume == null) s.medVolume = 100;
  u.reminders.forEach(r => { if (!r.mode) r.mode = 'popup'; });
  u.routine.items.forEach(i => { if (!Array.isArray(i.days)) i.days = ALL_DAYS.slice(); });   // 20-11-2026 weekdays
  u.share = Object.assign({ codes: [], pendingRevoke: [] }, u.share || {});                 // 20-11-2026 share codes
  return u;
}
function save() {
  users[cur.name.toLowerCase()] = cur;
  store.set('lia_users', users);
  store.set('lia_ui', { theme: cur.settings.theme, lang: cur.settings.lang });
}

// ---------- score, undo / redo ----------
function applyDelta(d, label) {
  cur.score += d;
  cur.hist.push({ d, label, t: Date.now() });
  if (cur.hist.length > 200) cur.hist.shift();
  cur.redo = [];
  save();
}
function undo() {
  const e = cur.hist.pop();
  if (!e) return toast(t('Nothing to undo'));
  cur.score -= e.d; cur.redo.push(e); save(); render();
  toast(`${t('Undone')}: ${e.label} (${fmt(-e.d)})`);
}
function redo() {
  const e = cur.redo.pop();
  if (!e) return toast(t('Nothing to redo'));
  cur.score += e.d; cur.hist.push(e); save(); render();
  toast(`${t('Redone')}: ${e.label} (${fmt(e.d)})`);
}

// ---------- config code / sharing ----------
// 05-12-2026 a config can hold groups, main menu and hotkeys (each optional)
function cfgPayload(c) {
  const o = { v: 1 };
  if (c.hasGroups !== false) { o.pos = c.pos; o.neg = c.neg; } else o.hasGroups = false;
  if (c.menu) o.menu = c.menu;
  if (c.hotkeys) o.hotkeys = c.hotkeys;
  return o;
}
const encodeCfg = c => 'LIA1-' + btoa(unescape(encodeURIComponent(JSON.stringify(cfgPayload(c)))));
function decodeCfg(code) {
  try {
    code = code.replace(/\s+/g, '');
    if (!code.startsWith('LIA1-')) return null;
    return sanitize(JSON.parse(decodeURIComponent(escape(atob(code.slice(5))))));
  } catch { return null; }
}
function sanitize(d) {
  if (!d || typeof d !== 'object') return null;
  const out = {};
  for (const type of ['pos', 'neg']) {
    const groups = Array.isArray(d[type]) ? d[type] : [];
    out[type] = groups.slice(0, 50).map(g => ({
      id: uid(), name: String((g && g.name) || '').trim().slice(0, 40),
      tasks: (Array.isArray(g && g.tasks) ? g.tasks : []).slice(0, 100).map(k => {
        const lv = (Array.isArray(k && k.levels) ? k.levels : []).slice(0, 8).map((l, i) => ({
          label: String((l && l.label) || LEVELS[i] || 'Level ' + (i + 1)).trim().slice(0, 40),
          pts: clampInt(l && l.pts, 1, 1000)
        }));
        return { id: uid(), name: String((k && k.name) || '').trim().slice(0, 60), levels: lv.length ? lv : [1, 3, 5].map((pts, i) => ({ label: LEVELS[i], pts })) };
      }).filter(k => k.name)
    })).filter(g => g.name);
  }
  out.hasGroups = d.hasGroups !== false && (Array.isArray(d.pos) || Array.isArray(d.neg));
  if (d.menu && typeof d.menu === 'object') out.menu = fixMenu(JSON.parse(JSON.stringify(d.menu)));
  if (Array.isArray(d.hotkeys)) out.hotkeys = cleanHotkeys(d.hotkeys);
  return out;
}
function mergeCfg(cfg) {
  let n = 0;
  for (const type of ['pos', 'neg']) {
    for (const g of cfg[type]) {
      let target = cur[type].find(x => x.name.toLowerCase() === g.name.toLowerCase());
      if (!target) { target = { id: uid(), name: g.name, tasks: [] }; cur[type].push(target); }
      for (const k of g.tasks) {
        if (!target.tasks.some(x => x.name.toLowerCase() === k.name.toLowerCase())) { target.tasks.push(k); n++; }
      }
    }
  }
  save();
  return n;
}
const myAge = () => (cur.age == null ? 18 : cur.age);

// ---------- auth ----------
async function hashPw(pw, salt) {
  const data = new TextEncoder().encode(salt + pw);
  if (window.crypto && crypto.subtle) {
    const b = await crypto.subtle.digest('SHA-256', data);
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  let x = 5381; for (const c of data) x = ((x << 5) + x + c) | 0;
  return 'f' + x;
}
async function doAuth(signup, v) {
  purgeExpired();
  const key = v.name.toLowerCase();
  if (!v.name) return t('Please enter a name.');
  if (!v.pw) return t('Please enter a password.');
  let user;
  if (signup) {
    if (users[key]) return t('That name is already taken.');
    if (v.pw.length < 4) return t('Password needs at least 4 characters.');
    let age = null;
    if (v.age !== '') {
      age = Number(v.age);
      if (!Number.isInteger(age) || age < 1 || age > 120) return t('Age must be a whole number from 1 to 120.');
    }
    if (v.email && !/^\S+@\S+\.\S+$/.test(v.email)) return t('Invalid email.');
    const salt = uid() + uid();
    user = {
      name: v.name, age, email: v.email || '', salt, hash: await hashPw(v.pw, salt),
      score: 0, pos: defaultGroups('pos'), neg: defaultGroups('neg'), hist: [], redo: [], reminders: [],
      settings: { theme: store.get('lia_ui', {}).theme || 'dark', lang: store.get('lia_ui', {}).lang || 'en', volume: 50, autoMed: 0 }
    };
  } else {
    user = users[key];
    if (!user || user.hash !== await hashPw(v.pw, user.salt)) return t('Wrong name or password.');
  }
  cur = migrate(user); lastMed = Date.now(); shareTick.last = 0;
  save(); store.set('lia_session', key);
  go('home');
}

// ---------- screens ----------
function screen(title, back, ...kids) {
  return h('div', {}, h('div', { class: 'top' },
    h('button', { class: 'btn small', onclick: () => go(...[].concat(back)) }, '← ' + t('Back')),
    h('h1', {}, title), h('span', {})), kids);
}
function row(title, sub, onOpen, onRemove, onEdit) {
  return h('div', { class: 'row-item' },
    h('button', { class: 'btn main', onclick: onOpen }, h('span', {}, title), h('span', { class: 'muted' }, sub)),
    onEdit && h('button', { class: 'btn x edit', onclick: onEdit }, '✎'),
    onRemove && h('button', { class: 'btn x', onclick: onRemove }, '✕'));
}

function viewAuth() {
  const su = !!ctx.signup;
  const el = {};
  const field = (n, type, label) => {
    el[n] = h('input', { type, autocomplete: 'off', maxlength: n === 'name' ? 30 : undefined });
    if (n === 'name') el[n].autofocus = true;
    return h('label', {}, t(label), el[n]);
  };
  const err = h('p', { class: 'err' });
  const form = h('form', {
    onsubmit: async e => {
      e.preventDefault();
      err.textContent = (await doAuth(su, {
        name: el.name.value.trim(), pw: el.pw.value, age: el.age ? el.age.value.trim() : '', email: el.email ? el.email.value.trim() : ''
      })) || '';
    }
  }, field('name', 'text', 'Name'), su && field('age', 'number', 'Age (optional)'),
    su && field('email', 'email', 'Email (optional)'), field('pw', 'password', 'Password'),
    su && h('p', { class: 'muted small' }, t('Email is only saved for future password recovery.')), err,
    h('button', { class: 'btn primary wide', type: 'submit' }, t(su ? 'Sign up' : 'Log in')));
  const root = h('div', {}, h('div', { class: 'top' }, h('h1', {}, 'Life Improvements'),
    h('button', { class: 'btn small', onclick: helpModal }, t('Help'))),
    h('div', { class: 'card' }, form,
      h('button', { class: 'btn ghost', onclick: () => go('auth', { signup: !su }) },
        t(su ? 'Already have an account? Log in' : 'No account yet? Sign up')),
      ));
  setTimeout(() => { try { el.name && el.name.focus(); } catch {} }, 50);
  return root;
}

function viewHome() {
  return h('div', {},
    h('div', { class: 'top' }, h('h1', {}, `${t('Hi')}, ${cur.name}!`),
      window.liaApp && window.liaApp.corner && h('button', { class: 'btn small', title: t('Corner mode'), onclick: () => setCorner(!cornerMode) }, cornerMode ? '⤢' : '◰'),
      // 03-12-2026 this reset button is not part of the editable menu, so it can never be removed
      h('button', { class: 'btn small', title: t('Reset menu'), onclick: resetMenu }, '↺'),
      h('button', { class: 'btn small', onclick: helpModal }, t('Help'))),
    menuEdit ? menuEditBar() : null,
    menuGrid());
}

function viewGroups() {
  const type = ctx.type;
  const title = t(type === 'pos' ? 'Positive' : 'Negative');
  return screen(title, 'home',
    cur[type].length ? cur[type].map(g => row(g.name, `${g.tasks.length} ${t('tasks')}`,
      () => go('tasks', { type, gid: g.id }),
      () => confirmBox(t('Remove this?'), () => { cur[type] = cur[type].filter(x => x.id !== g.id); save(); render(); })))
      : h('p', { class: 'muted' }, t('No groups yet.')),
    h('button', { class: 'btn primary wide', onclick: () => addGroup(type) },
      '+ ' + t(type === 'pos' ? 'Add positive group' : 'Add negative group')));
}
function addGroup(type) {
  formModal(t(type === 'pos' ? 'Add positive group' : 'Add negative group'),
    [{ name: 'name', label: 'Group name', maxlength: 40 }], 'Add', v => {
      if (!v.name) return t('Name is required.');
      cur[type].push({ id: uid(), name: v.name, tasks: [] }); save(); render();
    });
}

function viewTasks() {
  const { type, gid } = ctx;
  const g = cur[type].find(x => x.id === gid);
  if (!g) return viewHome();
  const range = k => { const p = k.levels.map(l => l.pts), sg = type === 'pos' ? 1 : -1; return `${fmt(sg * Math.min(...p))} … ${fmt(sg * Math.max(...p))}`; };
  return screen(g.name, ['groups', { type }],
    g.tasks.length ? g.tasks.map(k => row(k.name, range(k),
      () => go('intensity', { type, gid, tid: k.id }),
      () => confirmBox(t('Remove this?'), () => { g.tasks = g.tasks.filter(x => x.id !== k.id); save(); render(); }),
      () => taskEditor(g, k)))
      : h('p', { class: 'muted' }, t('No tasks yet.')),
    h('button', { class: 'btn primary wide', onclick: () => taskEditor(g) }, '+ ' + t('Add task')));
}

function viewIntensity() {
  const { type, gid, tid } = ctx;
  const g = cur[type].find(x => x.id === gid);
  const k = g && g.tasks.find(x => x.id === tid);
  if (!k) return viewHome();
  return screen(k.name, ['tasks', { type, gid }], h('p', { class: 'muted' }, t('Choose intensity')),
    k.levels.map(l => {
      const d = type === 'pos' ? l.pts : -l.pts;
      return h('button', { class: 'btn wide ' + type, onclick: () => {
        applyDelta(d, k.name); go('home'); toast(`${k.name}: ${fmt(d)}`);
      } }, `${t(l.label)}  ${fmt(d)}`);
    }));
}

// numbers checked 17-11-2026 from memory, shown with a "double-check" note
const HOTLINES = [
  { c: 'Europe (EU)', em: [['112', '112']] },
  { c: 'Germany', em: [['Police', '110'], ['Ambulance / Fire', '112']], psy: [['Telefonseelsorge', '0800 111 0 111'], ['Telefonseelsorge', '116 123']] },
  { c: 'Austria', em: [['Police', '133'], ['Ambulance', '144']], psy: [['Telefonseelsorge', '142']] },
  { c: 'Switzerland', em: [['Police', '117'], ['Ambulance', '144']], psy: [['Die Dargebotene Hand', '143']] },
  { c: 'United States', em: [['Emergency', '911']], psy: [['988 Suicide & Crisis Lifeline', '988']] },
  { c: 'Canada', em: [['Emergency', '911']], psy: [['988 Suicide Crisis Helpline', '988']] },
  { c: 'United Kingdom', em: [['Emergency', '999']], psy: [['Samaritans', '116 123']] },
  { c: 'Ireland', em: [['Emergency', '999']], psy: [['Samaritans', '116 123']] },
  { c: 'France', em: [['Police', '17'], ['Ambulance (SAMU)', '15']], psy: [['Suicide prevention', '3114']] },
  { c: 'Spain', em: [['Emergency', '112']], psy: [['Suicide line', '024']] },
  { c: 'Italy', em: [['Emergency', '112']], psy: [['Telefono Amico', '02 2327 2327']] },
  { c: 'Netherlands', em: [['Emergency', '112']], psy: [['113 Suicide Prevention', '113']] },
  { c: 'Poland', em: [['Emergency', '112']], psy: [['Crisis line (adults)', '116 123']] },
  { c: 'Australia', em: [['Emergency', '000']], psy: [['Lifeline', '13 11 14']] },
  { c: 'New Zealand', em: [['Emergency', '111']], psy: [['Need to talk? (call or text)', '1737']] },
  { c: 'Brazil', em: [['Police', '190'], ['Ambulance', '192']], psy: [['CVV', '188']] },
  { c: 'Mexico', em: [['Emergency', '911']], psy: [['Línea de la Vida', '800 911 2000']] },
  { c: 'India', em: [['Emergency', '112']], psy: [['Tele-MANAS', '14416']] },
  { c: 'Japan', em: [['Police', '110'], ['Ambulance / Fire', '119']], psy: [['Yorisoi Hotline', '0120-279-338']] }
];
function viewHotlines() {
  const box = h('div', {});
  const draw = q => {
    box.replaceChildren(...HOTLINES.filter(x => x.c.toLowerCase().includes(q.toLowerCase())).map(x => {
      const line = ([l, n]) => h('div', { class: 'hot' }, h('span', {}, l), h('a', { href: 'tel:' + n.replace(/[^\d+]/g, '') }, n));
      return h('div', { class: 'card' }, h('h3', {}, x.c),
        h('div', { class: 'muted small' }, t('Emergency')), x.em.map(line),
        x.psy && [h('div', { class: 'muted small' }, t('Mental health')), x.psy.map(line)]);
    }));
  };
  const search = h('input', { type: 'search', placeholder: t('Search country'), oninput: e => draw(e.target.value) });
  draw('');
  return screen(t('Hotlines'), 'home', h('p', { class: 'muted small' },
    t('Numbers can change. Please double-check them. In immediate danger call your local emergency number.')), search, box);
}

function viewReminders() {
  const setAll = on => { cur.reminders.forEach(r => { r.on = on; }); save(); render(); };
  return screen(t('Reminders'), 'home',
    h('p', { class: 'muted small' }, t('Pop-ups stay on top until you press Done. The app must be running (it can be minimized).')),
    h('div', { class: 'grid2' },
      h('button', { class: 'btn', onclick: () => setAll(true), disabled: !cur.reminders.length }, t('Enable all')),
      h('button', { class: 'btn', onclick: () => setAll(false), disabled: !cur.reminders.length }, t('Disable all'))),
    cur.reminders.length ? cur.reminders.map(r => h('div', { class: 'row-item' },
      h('button', { class: 'btn main', onclick: () => { r.on = !r.on; save(); render(); } },
        h('span', {}, r.text), h('span', { class: 'muted' }, `${t('every')} ${r.every} ${t('min')} · ${t(r.on ? 'on' : 'off')}`)),
      h('button', { class: 'btn x edit', title: t('Description'), onclick: () => descModal(r) }, r.desc ? 'ℹ' : '✎'),
      h('button', { class: 'btn x edit', onclick: () => { r.mode = r.mode === 'notify' ? 'popup' : 'notify'; save(); render(); } }, r.mode === 'notify' ? '🔔' : '🪟'),
      h('button', { class: 'btn x', onclick: () => { cur.reminders = cur.reminders.filter(x => x.id !== r.id); save(); render(); } }, '✕')))
      : h('p', { class: 'muted' }, t('No reminders yet.')),
    h('p', { class: 'muted small' }, t('🪟 = pop-up in the middle of the screen, 🔔 = small Windows notification. Tap the icon to switch. ℹ = description.')),
    h('button', { class: 'btn primary wide', onclick: addReminder }, '+ ' + t('Add reminder')));
}
// 21-11-2026 description of a reminder: shown in the pop-up / message, edit it here
function descModal(r) {
  formModal(t('Description'), [{ name: 'desc', label: 'Description (optional)', maxlength: 300, value: r.desc || '' }], 'Save', v => {
    r.desc = (v.desc || '').trim(); save(); render();
  });
}
function addReminder() {
  formModal(t('Add reminder'), [
    { name: 'text', label: 'Reminder text', maxlength: 100 },
    { name: 'every', label: 'Every X minutes', type: 'number', value: 60, min: 1, max: 1440 },
    { name: 'desc', label: 'Description (optional)', maxlength: 300 },
    { name: 'mode', label: 'Show as', options: [['popup', t('Pop-up (stays until Done)')], ['notify', t('Windows notification')]], value: 'popup' }
  ], 'Add', v => {
    const n = Number(v.every);
    if (!v.text) return t('Name is required.');
    if (!Number.isInteger(n) || n < 1 || n > 1440) return t('Minutes must be 1 to 1440.');
    cur.reminders.push({ id: uid(), text: v.text, desc: (v.desc || '').trim(), every: n, on: true, mode: v.mode === 'notify' ? 'notify' : 'popup' }); save(); render();
  });
}
// 24-11-2026 routine step due: pop-up / notification at its time (today's steps, once per day, only if not ticked, up to 10 min late)
function routineAlerts() {
  const R = cur.routine;
  if (R.alert === 'off') return;
  const tk = dayKey();
  if (R.fired.day !== tk) R.fired = { day: tk, ids: [] };
  const d = new Date(), nowMin = d.getHours() * 60 + d.getMinutes();
  const doneIds = R.done[tk] ? R.done[tk].ids : [];
  for (const i of itemsFor(weekday())) {
    if (!i.time || R.fired.ids.includes(i.id) || doneIds.includes(i.id)) continue;
    const [hh, mm] = i.time.split(':').map(Number), at = hh * 60 + mm;
    if (nowMin < at) continue;
    R.fired.ids.push(i.id); save();
    if (nowMin - at > 10) continue;
    if (!window.liaApp && document.getElementById('modal')) { R.fired.ids.pop(); continue; }
    if (window.liaApp) window.liaApp.remind(i.text, R.alert, { title: t('Routine'), done: t('Done'), desc: fmtTime(i.time), theme: cur.settings.theme });
    else modal('✔ ' + t('Routine'), h('p', { class: 'big-text' }, i.text), h('p', { class: 'muted' }, fmtTime(i.time)));
  }
}
function fireReminder(r) {
  if (window.liaApp) window.liaApp.remind(r.text, r.mode, { title: t('Reminder'), done: t('Done'), desc: r.desc || '', theme: cur.settings.theme });
  else modal('🔔 ' + t('Reminder'), h('p', { class: 'big-text' }, r.text), r.desc ? h('p', { class: 'muted' }, r.desc) : null);
}

const fmtClock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const effVol = () => (cur.settings.volume / 100) * (cur.settings.medVolume / 100);
function viewMeditation() {
  const s = cur.settings;
  const secs = h('input', { type: 'number', min: 10, max: 3600, value: s.medSeconds });
  const auto = h('input', { type: 'number', min: 0, max: 1440, value: s.autoMed });
  const vol = h('input', { type: 'range', min: 0, max: 100, value: s.medVolume, onchange: e => { s.medVolume = Number(e.target.value); save(); } });
  return screen(t('Meditation'), 'home', h('p', { class: 'muted' }, t('Locks the screen, plays calm music and guides your breathing. You can leave any time.')),
    h('button', { class: 'btn primary wide', onclick: () => { s.medSeconds = clampInt(secs.value, 10, 3600); save(); startMeditation(); } }, '🧘 ' + t('Start now')),
    h('label', {}, t('Session length (seconds)'), secs),
    h('label', {}, t('Meditation music volume'), vol),
    h('label', {}, t('Auto start every X minutes (0 = off)'), auto),
    h('button', { class: 'btn wide', onclick: () => {
      s.medSeconds = clampInt(secs.value, 10, 3600); s.autoMed = clampInt(auto.value, 0, 1440); lastMed = Date.now(); save(); toast(t('Saved')); render();
    } }, t('Save')));
}
function startAudio(vol) {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    const master = ac.createGain();
    master.gain.value = 0; master.connect(ac.destination);
    master.gain.linearRampToValueAtTime(vol * 0.25, ac.currentTime + 4);
    [130.81, 196, 246.94, 329.63, 392].forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
      o.type = 'sine'; o.frequency.value = f; o.detune.value = i % 2 ? 4 : -4;
      g.gain.value = 0.2; lfo.frequency.value = 0.04 + i * 0.017; lg.gain.value = 0.15;
      lfo.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(master);
      o.start(); lfo.start();
    });
    return {
      setVol: v => { master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(v * 0.25, ac.currentTime, 0.2); },
      stop: () => {
        master.gain.cancelScheduledValues(ac.currentTime);
        master.gain.setValueAtTime(master.gain.value, ac.currentTime);
        master.gain.linearRampToValueAtTime(0, ac.currentTime + 1.5);
        setTimeout(() => ac.close(), 1800);
      }
    };
  } catch { return { setVol() {}, stop() {} }; }
}
function startMeditation() {
  if (medActive) return;
  medActive = true; closeModal();
  const s = cur.settings;
  const DUR = clampInt(s.medSeconds, 10, 3600);
  let elapsed = 0, ended = false;
  const circle = h('div', { class: 'breath' });
  const txt = h('div', { class: 'breath-text' });
  const clock = h('div', { class: 'med-clock' }, fmtClock(DUR));
  const volEl = h('input', { type: 'range', min: 0, max: 100, value: s.medVolume,
    oninput: e => { s.medVolume = Number(e.target.value); audio.setVol(effVol()); }, onchange: save });
  const leave = h('button', { class: 'btn', onclick: closeOverlay }, t('Leave'));
  const done = h('button', { class: 'btn primary', hidden: true, onclick: closeOverlay }, t('Finish'));
  document.body.append(h('div', { id: 'med' }, circle, txt, clock, h('label', { class: 'med-vol' }, '🔊', volEl), h('div', { class: 'row' }, leave, done)));
  const audio = startAudio(effVol());
  const block = e => { e.preventDefault(); e.returnValue = ''; };
  window.addEventListener('beforeunload', block);
  window.addEventListener('keydown', block, true);
  window.addEventListener('contextmenu', block, true);
  if (window.liaApp) window.liaApp.lock(DUR); // 17-11-2026 desktop: kiosk + covers all screens, see main.js
  else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  const phase = p => {
    if (p === 0) { txt.textContent = t('Breathe in'); circle.style.transition = 'transform 4s ease-in-out'; circle.style.transform = 'scale(1.4)'; }
    else if (p === 4) txt.textContent = t('Hold');
    else if (p === 8) { txt.textContent = t('Breathe out'); circle.style.transition = 'transform 6s ease-in-out'; circle.style.transform = 'scale(.7)'; }
  };
  setTimeout(() => phase(0), 50);
  function cleanup() {
    if (ended) return;
    ended = true;
    clearInterval(iv); audio.stop();
    if (window.liaApp) window.liaApp.unlock();
    window.removeEventListener('beforeunload', block);
    window.removeEventListener('keydown', block, true);
    window.removeEventListener('contextmenu', block, true);
  }
  function closeOverlay() {
    cleanup();
    const m = document.getElementById('med'); if (m) m.remove();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    medActive = false; lastMed = Date.now(); render();
  }
  const iv = setInterval(() => {
    elapsed++;
    const left = DUR - elapsed;
    clock.textContent = fmtClock(Math.max(0, left));
    if (left <= 0) { cleanup(); txt.textContent = t('Well done'); leave.hidden = true; done.hidden = false; }
    else phase(elapsed % 14);
  }, 1000);
}

function viewSettings() {
  const s = cur.settings;
  const sel = (opts, val, fn) => h('select', { onchange: e => fn(e.target.value) },
    opts.map(([v, l]) => h('option', { value: v, selected: v === val }, l)));
  const age = h('input', { type: 'number', min: 1, max: 120, value: cur.age == null ? '' : cur.age });
  const err = h('p', { class: 'err' });
  return screen(t('Settings'), 'home',
    h('label', {}, t('Dark / light mode'), sel([['dark', t('Dark')], ['light', t('Light')]], s.theme, v => { s.theme = v; save(); render(); })),
    h('label', {}, t('Language'), sel([['en', 'English'], ['de', 'Deutsch'], ['es', 'Español'], ['fr', 'Français']], s.lang, v => { s.lang = v; save(); render(); })),
    menuSettings(),
    cornerSettings(sel),
    h('label', {}, t('Time format'), sel([['24', '00:00 – 23:59'], ['12', '12:00 AM – 11:59 PM']], s.time12 ? '12' : '24', v => { s.time12 = v === '12'; save(); render(); })),
    h('label', {}, t('Volume'), h('input', { type: 'range', min: 0, max: 100, value: s.volume,
      onchange: e => { s.volume = Number(e.target.value); save(); } })),
    h('label', {}, t('Age (optional)'), age), err,
    h('button', { class: 'btn wide', onclick: () => {
      const v = age.value.trim();
      const n = Number(v);
      if (v !== '' && (!Number.isInteger(n) || n < 1 || n > 120)) { err.textContent = t('Age must be a whole number from 1 to 120.'); return; }
      cur.age = v === '' ? null : n; save(); err.textContent = ''; toast(t('Saved'));
    } }, t('Save')),
    h('p', { class: 'muted small' }, `${t('Account')}: ${cur.name}${cur.email ? ' · ' + cur.email : ''}`),
    h('button', { class: 'btn wide neg', onclick: () => deleteAccount(true) }, t('Delete account')),
    h('button', { class: 'btn wide', onclick: () => { cur = null; store.remove('lia_session'); go('auth'); } }, t('Log out')));
}

// ---------- router ----------
const VIEWS = {
  auth: viewAuth, home: viewHome, groups: viewGroups, tasks: viewTasks, intensity: viewIntensity,
  config: viewConfig, share: viewShare, hotlines: viewHotlines, reminders: viewReminders,
  meditation: viewMeditation, settings: viewSettings,
  routine: viewRoutine, todos: viewTodos, hotkeys: viewHotkeys, ideas: viewIdeas, vault: viewVault, money: viewMoney, goals: viewGoals, mytips: viewMyTips, calendar: viewCalendar, friends: viewFriends,
  recommended: viewRecommended, habits: viewHabits
};
function render() {
  const s = cur ? cur.settings : store.get('lia_ui', {});
  document.documentElement.dataset.theme = s.theme || 'dark';
  document.documentElement.lang = lang();
  $app.replaceChildren(VIEWS[view]());
}
// 24-11-2026 corner mode: small window in the screen corner, quick access
let cornerMode = false;
const CORNER_SIZES = { small: [320, 440], medium: [400, 600], large: [480, 760] };
function cornerOpts() {
  const c = Object.assign({ size: 'medium', pos: 'br', w: 400, h: 600 }, cur && cur.settings.corner);
  const [w, h] = c.size === 'custom' ? [c.w, c.h] : (CORNER_SIZES[c.size] || CORNER_SIZES.medium);
  return { w, h, pos: c.pos, size: c.size };
}
function setCorner(on) {
  cornerMode = on; document.body.classList.toggle('corner', on);
  try { window.liaApp.corner(on, cornerOpts()); } catch {}
  render();
}
// preview: a mini screen with the corner window drawn in its real proportion
function cornerPreview() {
  const o = cornerOpts(), sw = window.screen.availWidth || 1920, sh = window.screen.availHeight || 1080, pw = 220, ph = Math.round(pw * sh / sw);
  const w = Math.min(o.w, sw - 24), hh = Math.min(o.h, sh - 24);
  const bw = Math.round(w / sw * pw), bh = Math.round(hh / sh * ph);
  const st = `width:${bw}px;height:${bh}px;position:absolute;${o.pos[0] === 'b' ? 'bottom' : 'top'}:2px;${o.pos[1] === 'r' ? 'right' : 'left'}:2px`;
  return h('div', { class: 'cprev-wrap' }, h('div', { class: 'cprev', style: `width:${pw}px;height:${ph}px` }, h('div', { class: 'cprev-win', style: st })),
    h('p', { class: 'muted small' }, `${w} × ${hh} px  ·  ${t('screen')} ${sw} × ${sh}`));
}
function cornerSettings(sel) {
  const s = cur.settings; s.corner = Object.assign({ size: 'medium', pos: 'br', w: 400, h: 600 }, s.corner);
  const c = s.corner, apply = () => { save(); if (cornerMode) { try { window.liaApp.corner(true, cornerOpts()); } catch {} } render(); };
  const sl = (key, lo, hi) => h('input', { type: 'range', min: lo, max: hi, step: 10, value: c[key], onchange: e => { c[key] = Number(e.target.value); apply(); } });
  return h('div', { class: 'card' }, h('h2', {}, '◰ ' + t('Corner mode')),
    h('label', {}, t('Size'), sel([['small', t('Small') + ' 320×440'], ['medium', t('Medium') + ' 400×600'], ['large', t('Large') + ' 480×760'], ['custom', t('Custom')]], c.size, v => { c.size = v; apply(); })),
    c.size === 'custom' && h('div', {}, h('label', {}, `${t('Width')}: ${c.w}`, sl('w', 300, 700)), h('label', {}, `${t('Height')}: ${c.h}`, sl('h', 360, 900))),
    h('label', {}, t('Position'), sel([['br', t('Bottom right')], ['bl', t('Bottom left')], ['tr', t('Top right')], ['tl', t('Top left')]], c.pos, v => { c.pos = v; apply(); })),
    cornerPreview(),
    window.liaApp && window.liaApp.corner ? btnEl(cornerMode ? t('Leave corner mode') : t('Try it now'), () => setCorner(!cornerMode), 'small pos') : h('p', { class: 'muted small' }, t('Corner mode works in the desktop app.')));
}
function go(v, c = {}) { if (v !== 'vault') { vault = null; vaultPane = 'list'; } if (v !== 'todos') todoPath = []; if (v !== 'home') menuEdit = false; if (v !== 'calendar') { calMonth = null; calDay = null; } if (v === 'auth' && cornerMode) { cornerMode = false; document.body.classList.remove('corner'); try { window.liaApp.corner(false); } catch {} } view = v; ctx = c; render(); window.scrollTo(0, 0); }

// ---------- background timers (reminders + auto meditation + midnight routine) ----------
let lastDayKey = dayKey();
function tick() {
  if (!cur) return;
  if (medActive) return;
  const now = Date.now();
  const dk = dayKey();
  if (dk !== lastDayKey) {
    lastDayKey = dk;
    if (view === 'routine') render();
  }
  for (const r of cur.reminders) {
    if (!r.on) { delete lastFire[r.id]; continue; }
    if (!lastFire[r.id]) lastFire[r.id] = now;
    if (now - lastFire[r.id] >= r.every * 60000) {
      if (!window.liaApp && document.getElementById('modal')) continue;
      lastFire[r.id] = now;
      fireReminder(r);
    }
  }
  routineAlerts(); calAlerts(); friendTick();
  const m = cur.settings.autoMed;
  if (m > 0 && now - lastMed >= m * 60000) startMeditation();
}
setInterval(tick, 5000);
setInterval(shareTick, 1000);                       // share code countdown + hourly cleanup (configs.js)

// ---------- start ----------
purgeExpired();
const sess = store.get('lia_session', null);
if (sess && users[sess]) { cur = migrate(users[sess]); view = 'home'; }
render();
