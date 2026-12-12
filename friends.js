// friends - 05-12-2026, v2 with requests
// no own server. a request goes to the other person's inbox on the free ntfy.sh relay, they must accept. after that both sides share a secret made for this friendship
// (see relay.js) and status messages are encrypted for just the two of you. only works in the desktop app.
// cur.friends = { share, score, acts, list: [{ name, id, state: 'sent'|'ok'|'declined', priv, mypub, pub, accepted, confirmed, accAt, code, last, checked, err }],
//   reqs: [{ id, from, pub, time }], done: [ids already handled], pub: { hash, at, on } }
const FRIEND_MAX = 30, REQ_MAX = 30, PUB_MIN_MS = 30000, PUB_EVERY_MS = 30 * 60000, INBOX_EVERY_MS = 10 * 60000;
const fLow = s => String(s).trim().toLowerCase();
const fRandId = () => { const a = crypto.getRandomValues(new Uint8Array(12)); return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const friendByName = n => cur.friends.list.find(f => fLow(f.name) === fLow(n));
const friendMsg = () => {
  const f = cur.friends, m = { v: 1, u: cur.name, off: !f.share };
  if (f.share && f.score) m.score = cur.score;
  if (f.share && f.acts) m.acts = cur.hist.slice(-10).map(e => ({ l: String(e.label || '').slice(0, 40), d: e.d, t: e.t || 0 }));
  return m;
};
const fDone = id => { const f = cur.friends; f.done.push(id); if (f.done.length > 200) f.done.shift(); };

// ---- inbox: requests, answers, removals ----
async function pollInbox() {
  const f = cur.friends;
  const r = await relayCall('friendInbox', { user: cur.name });
  f.inboxAt = Date.now();
  if (!r.ok) return false;
  let changed = false;
  for (const { time, msg: m } of r.data.sort((a, b) => a.time - b.time)) {
    const from = fLow(m.from);
    if (from === fLow(cur.name)) continue;
    if (m.t === 'req') {
      if (f.done.includes(m.id) || f.reqs.some(x => x.id === m.id) || f.reqs.length >= REQ_MAX) continue;
      const ex = friendByName(m.from);
      if (ex && ex.state === 'ok' && ex.id === m.id) continue;
      f.reqs.push({ id: m.id, from: m.from, pub: m.pub, time: time * 1000 }); changed = true;
      toast(`${t('Friend request from')} ${m.from}`);
    } else {
      const fr = f.list.find(x => x.id === m.id && fLow(x.name) === from);
      if (!fr) continue;
      if (m.t === 'acc' && fr.state === 'sent') { fr.pub = m.pub; fr.state = 'ok'; fr.code = ''; changed = true; toast(`${fr.name} ${t('accepted your request')}`); }
      else if (m.t === 'rej' && fr.state === 'sent') { fr.state = 'declined'; changed = true; }
      else if (m.t === 'del') { f.list = f.list.filter(x => x !== fr); changed = true; toast(`${fr.name} ${t('removed you')}`); }
    }
  }
  if (changed) save();
  return true;
}
// ---- status of accepted friends ----
async function readFriend(fr) {
  const r = await relayCall('friendRead', { priv: fr.priv, pub: fr.pub });
  if (!r.ok) { fr.err = r.error; return; }
  fr.err = ''; fr.checked = Date.now();
  const mine = r.data.filter(x => x.msg && x.msg.v === 1 && fLow(x.msg.u || '') === fLow(fr.name)).sort((a, b) => a.time - b.time);
  const x = mine[mine.length - 1];
  if (!x) { fr.last = null; return; }
  const m = x.msg;
  fr.confirmed = true;
  fr.last = { off: !!m.off, score: Number.isFinite(m.score) ? m.score : null, time: x.time * 1000,
    acts: Array.isArray(m.acts) ? m.acts.slice(0, 10).map(a => ({ l: String(a.l || '').slice(0, 40), d: Number(a.d) || 0, t: Number(a.t) || 0 })) : null };
  if (!fr.code) relayCall('friendCode', { priv: fr.priv, pub: fr.pub }).then(c => { if (c.ok) { fr.code = c.data; save(); if (view === 'friends') render(); } });
}
async function refreshFriends() {
  await pollInbox();
  for (const fr of cur.friends.list) if (fr.state === 'ok') await readFriend(fr);
  save(); if (view === 'friends') render();
}
// called every 5 s from tick()
function friendTick() {
  const f = cur.friends;
  if (!f || !hasRelay() || f.busy) return;
  const now = Date.now();
  if (now - (f.inboxAt || 0) >= INBOX_EVERY_MS) { f.busy = true; f.inboxAt = now; pollInbox().then(() => { f.busy = false; if (view === 'friends') render(); }); return; }
  const oks = f.list.filter(x => x.state === 'ok'), p = f.pub || (f.pub = {});
  if (!oks.length || (!f.share && !p.on)) return;
  const m = friendMsg(), hash = JSON.stringify(m);
  const due = hash !== p.hash ? now - (p.at || 0) >= PUB_MIN_MS : f.share && now - (p.at || 0) >= PUB_EVERY_MS;
  if (!due) return;
  f.busy = true; p.at = now;
  Promise.all(oks.map(async fr => {
    const r = await relayCall('friendPost', { priv: fr.priv, pub: fr.pub, msg: Object.assign({ t: now }, m) });
    // the one who accepted repeats the answer until the other side's first status arrives (the answer may have expired from the relay)
    if (fr.accepted && !fr.confirmed && now - (fr.accAt || 0) >= PUB_EVERY_MS) { fr.accAt = now; relayCall('friendSend', { to: fr.name, msg: { t: 'acc', id: fr.id, from: cur.name, pub: fr.mypub } }); }
    return r.ok;
  })).then(res => {
    f.busy = false;
    if (res.every(Boolean)) { p.hash = hash; p.on = f.share; save(); } else p.at = now - PUB_MIN_MS + 5000;
  });
}

// ---- actions ----
async function sendRequest(fr) { return relayCall('friendSend', { to: fr.name, msg: { t: 'req', id: fr.id, from: cur.name, pub: fr.mypub } }); }
async function addFriend(name) {
  const f = cur.friends;
  const inc = f.reqs.find(x => fLow(x.from) === fLow(name));
  if (inc) return acceptReq(inc);                                 // they already asked us: adding them back means yes
  const k = await relayCall('friendKeygen');
  if (!k.ok) return toast(t('Could not reach the relay.'));
  const fr = { name, id: fRandId(), state: 'sent', priv: k.data.priv, mypub: k.data.pub, pub: '', accepted: false, confirmed: false, last: null, checked: 0 };
  const r = await sendRequest(fr);
  if (!r.ok) return toast(t('Could not send the request. Try again later.'));
  f.list.push(fr); save(); render(); toast(t('Request sent'));
}
async function acceptReq(rq) {
  const f = cur.friends, k = await relayCall('friendKeygen');
  if (!k.ok) return toast(t('Could not reach the relay.'));
  const r = await relayCall('friendSend', { to: rq.from, msg: { t: 'acc', id: rq.id, from: cur.name, pub: k.data.pub } });
  if (!r.ok) return toast(t('Could not send the answer. Try again later.'));
  f.list = f.list.filter(x => fLow(x.name) !== fLow(rq.from));
  f.list.push({ name: rq.from, id: rq.id, state: 'ok', priv: k.data.priv, mypub: k.data.pub, pub: rq.pub, accepted: true, confirmed: false, accAt: Date.now(), last: null, checked: 0 });
  f.reqs = f.reqs.filter(x => x !== rq); fDone(rq.id); f.pub.hash = ''; save(); render(); toast(t('Friend added'));
}
async function declineReq(rq) {
  const f = cur.friends;
  f.reqs = f.reqs.filter(x => x !== rq); fDone(rq.id); save(); render();
  relayCall('friendSend', { to: rq.from, msg: { t: 'rej', id: rq.id, from: cur.name } });
}
function removeFriend(fr) {
  const f = cur.friends;
  f.list = f.list.filter(x => x !== fr); save(); render();
  if (fr.state !== 'declined') relayCall('friendSend', { to: fr.name, msg: { t: 'del', id: fr.id, from: cur.name } });
}

// ---- screen ----
const ago = ms => { const m = Math.max(0, Math.round((Date.now() - ms) / 60000)); return m < 1 ? t('just now') : m < 60 ? `${m} ${t('min ago')}` : m < 1440 ? `${Math.round(m / 60)} ${t('h ago')}` : `${Math.round(m / 1440)} ${t('d ago')}`; };
function friendCard(fr) {
  const l = fr.last, head = h('div', { class: 'row-item' }, h('b', { class: 'main' }, '👤 ' + fr.name),
    h('button', { class: 'btn x', onclick: () => confirmBox(t(fr.state === 'ok' ? 'Remove this friend? They stop seeing your activity.' : 'Remove this?'), () => removeFriend(fr), t('Remove')) }, '✕'));
  if (fr.state === 'sent') return h('div', { class: 'card' }, head, h('p', { class: 'muted small' }, '⏳ ' + t('Waiting for them to accept.')),
    btnEl(t('Send again'), async () => { const r = await sendRequest(fr); toast(r.ok ? t('Request sent') : t('Could not send the request. Try again later.')); }, 'small'));
  if (fr.state === 'declined') return h('div', { class: 'card' }, head, h('p', { class: 'muted small' }, t('They declined.')));
  return h('div', { class: 'card' }, head,
    fr.err ? h('p', { class: 'err small' }, t('Could not load. Try again later.')) : null,
    !l ? h('p', { class: 'muted small' }, fr.checked ? t('Nothing shared right now (they are not sharing yet, or it was too long ago).') : t('Not loaded yet.'))
      : l.off ? h('p', { class: 'muted small' }, t('Not sharing right now.'))
        : [l.score != null ? h('p', {}, `${t('Score')}: `, h('b', {}, String(l.score))) : null,
          l.acts && l.acts.length ? h('div', {}, l.acts.slice().reverse().map(a => h('div', { class: 'row-item' }, h('span', { class: 'main' }, a.l || '?'), h('span', { class: a.d < 0 ? 'muted neg-txt' : 'muted' }, (a.d > 0 ? '+' : '') + a.d), a.t ? h('span', { class: 'muted small' }, ago(a.t)) : null))) : null,
          h('p', { class: 'muted small' }, `${t('Updated')}: ${ago(l.time)}`)],
    fr.code ? h('p', { class: 'muted small' }, `🔐 ${t('Safety code')}: ${fr.code} · ${t('Both of you should see the same code.')}`) : null);
}
function addFriendForm() {
  formModal(t('Add friend'), [{ name: 'name', label: 'Username', maxlength: 30 }], 'Send request', v => {
    const n = v.name.trim(), f = cur.friends;
    if (!n) return t('Name is required.');
    if (fLow(n) === fLow(cur.name)) return t('That is you.');
    if (friendByName(n)) return t('Already in your list.');
    if (f.list.length >= FRIEND_MAX) return t('Friend list is full.');
    addFriend(n);
  });
}
function reqCard(rq) {
  return h('div', { class: 'card' }, h('b', {}, '👤 ' + rq.from), h('p', { class: 'muted small' }, t('wants to be your friend. They see nothing until you accept and share.')),
    h('div', { class: 'row wrap' }, btnEl('✔ ' + t('Accept'), () => acceptReq(rq), 'small primary'), btnEl(t('Decline'), () => declineReq(rq), 'small danger')));
}
function viewFriends() {
  const f = cur.friends, chk = (key, label) => h('label', { class: 'row small' }, h('input', { type: 'checkbox', checked: !!f[key], disabled: !f.share, onchange: e => { f[key] = e.target.checked; save(); } }), t(label));
  if (hasRelay() && !ctx.loaded) { ctx.loaded = true; refreshFriends(); }
  return screen('👥 ' + t('Friends'), 'home',
    !hasRelay() ? h('p', { class: 'muted' }, t('Friends need the desktop app (internet connection).')) : null,
    f.reqs.length ? [h('h2', { class: 'sec' }, `${t('Requests')} (${f.reqs.length})`), f.reqs.map(reqCard)] : null,
    h('div', { class: 'card' }, h('h2', {}, t('What I share')),
      h('p', { class: 'muted small' }, `${t('Your username')}: ${cur.name}. ` + t('Friends send you a request with this name. Only friends you accepted can see what you share here, and nobody else can read it. Off by default.')),
      h('label', { class: 'row' }, h('input', { type: 'checkbox', checked: f.share, onchange: e => { f.share = e.target.checked; save(); render(); friendTick(); } }), t('Share my activity with my friends')),
      chk('score', 'My score'), chk('acts', 'My last actions (task names)')),
    h('div', { class: 'row wrap' }, btnEl('+ ' + t('Add friend'), addFriendForm, 'primary'),
      btnEl('↻ ' + t('Refresh'), () => { toast(t('Loading...')); refreshFriends(); }, '')),
    f.list.length ? f.list.map(friendCard) : h('p', { class: 'muted' }, t('No friends yet.')),
    h('p', { class: 'muted small' }, t('Usernames are not verified. Compare the safety code with your friend (call or message) to be sure it is really them. Requests and data only travel while the app is open; answers can take a few minutes.')));
}
