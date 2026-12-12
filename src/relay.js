// life improvements code sharing - 20-11-2026
// runs in the electron main process. configs are encrypted with the code before they leave the pc.
// quick (6 digits) + automatic (12 chars): short lived, stored on an ntfy relay (default ntfy.sh).
// permanent (100 chars): stored encrypted on an anonymous json store (default jsonblob.com).
'use strict';
const crypto = require('crypto');
const zlib = require('zlib');

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
const QUICK_TTL = 60;          // seconds, measured with the relay's own clock
const GRACE = 5;
const AUTO_LEN = 12, PERM_LEN = 100, SECRET_LEN = 43, MAX_ID = 56;
const CHUNK = 3000;            // ntfy text messages are limited to 4096 bytes
const MAX_CHUNKS = 20;
const MAX_CFG_BYTES = 512 * 1024;
const TIMEOUT = 15000;

class RelayError extends Error { constructor(code) { super(code); this.code = code; } }

const randChars = n => { const b = crypto.randomBytes(n); let s = ''; for (let i = 0; i < n; i++) s += ALPHA[b[i] & 63]; return s; };
function kindOf(code) {
  code = String(code || '').trim();
  if (/^\d{6}$/.test(code)) return 'quick';
  if (/^[A-Za-z0-9_-]{12}$/.test(code)) return 'auto';
  if (/^[A-Za-z0-9_-]{100}$/.test(code)) return 'perm';
  return null;
}

const ephKey = code => crypto.scryptSync(code, 'lia-eph-v1', 32);
const permKey = secret => Buffer.from(crypto.hkdfSync('sha256', secret, 'lia-perm-salt', 'lia-perm-v1', 32));
const topicOf = code => 'lia' + crypto.createHash('sha256').update('lia-topic-v1:' + code).digest('hex').slice(0, 40);

function seal(key, obj) {
  const raw = Buffer.from(JSON.stringify(obj));
  if (raw.length > MAX_CFG_BYTES) throw new RelayError('too-big');
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ct = Buffer.concat([c.update(zlib.deflateRawSync(raw)), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), ct]).toString('base64url');
}
function unseal(key, text) {
  try {
    const buf = Buffer.from(String(text), 'base64url');
    if (buf.length < 29) throw new Error('short');
    const d = crypto.createDecipheriv('aes-256-gcm', key, buf.subarray(0, 12));
    d.setAuthTag(buf.subarray(12, 28));
    const comp = Buffer.concat([d.update(buf.subarray(28)), d.final()]);
    return JSON.parse(zlib.inflateRawSync(comp, { maxOutputLength: MAX_CFG_BYTES }).toString('utf8'));
  } catch { throw new RelayError('bad-code'); }
}

function cleanEntry(e) {
  if (!e || typeof e !== 'object') return null;
  const s = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
  const code = s(e.code, 60000);
  const title = s(e.title, 60);
  if (!title || !code.startsWith('LIA1-')) return null;
  const min = Number.isInteger(e.minAge) ? Math.min(25, Math.max(0, e.minAge)) : 0;
  return { title, description: s(e.description, 300), author: s(e.author, 40), minAge: min, code };
}

function createRelay(opts) {
  const cfg = Object.assign({ relayUrl: 'https://ntfy.sh', blobUrl: 'https://jsonblob.com/api/jsonBlob', publicIndexUrl: '' }, (opts && opts.config) || {});
  const doFetch = (opts && opts.fetch) || globalThis.fetch;
  const relay = String(cfg.relayUrl).replace(/\/+$/, '');
  const blob = String(cfg.blobUrl).replace(/\/+$/, '');

  async function http(url, init) {
    try { return await doFetch(url, Object.assign({ signal: AbortSignal.timeout(TIMEOUT) }, init || {})); }
    catch { throw new RelayError('offline'); }
  }
  const check = res => {
    if (res.status === 429) throw new RelayError('rate-limited');
    if (res.status >= 500 || (!res.ok && res.status !== 404)) throw new RelayError('relay-error');
  };

  // ---- ephemeral codes on the ntfy relay ----
  async function poll(code, since) {
    const res = await http(`${relay}/${topicOf(code)}/json?poll=1&since=${since}`, { headers: { Accept: 'application/x-ndjson' } });
    check(res);
    const now = Date.parse(res.headers.get('date') || '') / 1000 || Date.now() / 1000;
    if (res.status === 404) return { msgs: [], now };
    const text = await res.text();
    const msgs = text.split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } })
      .filter(m => m && m.event === 'message' && typeof m.message === 'string' && m.message.startsWith('LIA1|'));
    return { msgs, now };
  }
  async function publish(code, config) {
    const data = seal(ephKey(code), { v: 1, cfg: config });
    const n = Math.ceil(data.length / CHUNK);
    if (n > MAX_CHUNKS) throw new RelayError('too-big');
    const id = crypto.randomBytes(4).toString('hex');
    for (let i = 0; i < n; i++) {
      const res = await http(`${relay}/${topicOf(code)}`, {
        method: 'POST', headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        body: `LIA1|${id}|${i}|${n}|${data.slice(i * CHUNK, (i + 1) * CHUNK)}`
      });
      check(res);
    }
  }
  async function quickSend(config) {
    for (let a = 0; a < 6; a++) {
      const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
      const { msgs, now } = await poll(code, '2m');
      if (msgs.some(m => now - m.time <= QUICK_TTL + 10)) continue;   // somebody else uses this code right now
      await publish(code, config);
      return { code, ttl: QUICK_TTL };
    }
    throw new RelayError('relay-error');
  }
  async function autoSend(config) {
    const code = randChars(AUTO_LEN);
    await publish(code, config);
    return { code, ttl: QUICK_TTL };
  }
  async function fetchEphemeral(code) {
    const { msgs, now } = await poll(code, '15m');
    const groups = new Map();
    for (const m of msgs) {
      const p = m.message.split('|');
      if (p.length < 5) continue;
      const [, id, i, n] = p, data = p.slice(4).join('|');
      const g = groups.get(id) || { time: 0, n: Number(n), parts: new Map() };
      g.time = Math.max(g.time, m.time); g.parts.set(Number(i), data);
      groups.set(id, g);
    }
    let expired = false;
    for (const g of [...groups.values()].sort((a, b) => b.time - a.time)) {
      if (!(g.n >= 1 && g.n <= MAX_CHUNKS) || g.parts.size !== g.n) continue;
      let text = '';
      for (let i = 0; i < g.n; i++) text += g.parts.get(i) || '';
      if (now - g.time > QUICK_TTL + GRACE) { expired = true; continue; }
      try { return unseal(ephKey(code), text).cfg; } catch { /* corrupt or foreign message */ }
    }
    throw new RelayError(expired ? 'expired' : 'not-found');
  }

  // ---- permanent codes on the json store ----
  async function permCreate(config) {
    const secret = randChars(SECRET_LEN);
    const body = JSON.stringify({ v: 1, d: seal(permKey(secret), { v: 1, cfg: config }), meta: { created: Date.now(), lastUsed: null, uses: 0 } });
    const res = await http(blob, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body });
    check(res);
    const loc = res.headers.get('location') || '';
    const id = loc.split('/').filter(Boolean).pop() || res.headers.get('x-jsonblob') || '';
    if (!new RegExp(`^[A-Za-z0-9_-]{1,${MAX_ID}}$`).test(id)) throw new RelayError('relay-error');
    const code = ALPHA[id.length] + id + secret;
    return { code: code + randChars(PERM_LEN - code.length), blobId: id };
  }
  function parsePerm(code) {
    const len = ALPHA.indexOf(code[0]);
    if (len < 1 || len > MAX_ID) throw new RelayError('bad-code');
    return { id: code.slice(1, 1 + len), secret: code.slice(1 + len, 1 + len + SECRET_LEN) };
  }
  async function getBlob(id) {
    const res = await http(`${blob}/${encodeURIComponent(id)}`, { headers: { Accept: 'application/json' } });
    check(res);
    if (res.status === 404) return null;
    try { const r = await res.json(); return r && r.v === 1 ? r : null; } catch { return null; }
  }
  async function permFetch(code) {
    const { id, secret } = parsePerm(code);
    const rec = await getBlob(id);
    if (!rec || typeof rec.d !== 'string') throw new RelayError('not-found');
    if (rec.meta && rec.meta.disabled) throw new RelayError('disabled');   // 20-11-2026 owner turned the code off
    const out = unseal(permKey(secret), rec.d).cfg;
    // best effort usage counter, lets the owner see the code was used
    try {
      const fresh = await getBlob(id);                       // keep a disable that happened meanwhile
      const meta = Object.assign({ uses: 0 }, fresh ? fresh.meta : rec.meta);
      meta.uses = (Number(meta.uses) || 0) + 1; meta.lastUsed = Date.now();
      await http(`${blob}/${encodeURIComponent(id)}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ v: 1, d: rec.d, meta }) });
    } catch { /* ignore */ }
    return out;
  }
  async function permStat(id) {
    const rec = await getBlob(id);
    if (!rec) return { exists: false };
    const m = rec.meta || {};
    return { exists: true, uses: Number(m.uses) || 0, lastUsed: m.lastUsed || null, created: m.created || null, disabled: !!m.disabled };
  }
  // 20-11-2026 temporarily turn a permanent code off / on (the stored config stays, only access changes)
  async function permSetDisabled(id, disabled) {
    const rec = await getBlob(id);
    if (!rec) throw new RelayError('not-found');
    const meta = Object.assign({ uses: 0 }, rec.meta, { disabled: !!disabled });
    const res = await http(`${blob}/${encodeURIComponent(id)}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ v: 1, d: rec.d, meta }) });
    check(res);
    return true;
  }
  async function permRevoke(id) {
    const res = await http(`${blob}/${encodeURIComponent(id)}`, { method: 'DELETE', headers: { Accept: 'application/json' } });
    if (!res.ok && res.status !== 404) throw new RelayError(res.status === 429 ? 'rate-limited' : 'relay-error');
    return true;
  }

  async function publicIndex() {
    const url = String(cfg.publicIndexUrl || '');
    if (!(opts && opts.allowInsecure ? /^https?:\/\//i : /^https:\/\//i).test(url)) throw new RelayError('not-configured');
    const res = await http(url, { headers: { Accept: 'application/json' } });
    check(res);
    if (res.status === 404) throw new RelayError('not-found');
    const text = await res.text();
    if (text.length > 4e6) throw new RelayError('too-big');
    let data; try { data = JSON.parse(text); } catch { throw new RelayError('invalid'); }
    const arr = Array.isArray(data) ? data : (data && Array.isArray(data.configs) ? data.configs : null);
    if (!arr) throw new RelayError('invalid');
    return arr.slice(0, 200).map(cleanEntry).filter(Boolean);
  }

  // ---- friends (05-12-2026, requests v2) ----
  // no account system: a request goes to the other person's inbox topic, they accept, both sides derive a shared secret (ECDH P-256 from keys made for this friendship),
  // and from then on status messages are AES-GCM encrypted and posted to a topic only the two of them can compute. inbox messages carry only names and public keys.
  const lower = s => String(s).trim().toLowerCase();
  const goodName = n => typeof n === 'string' && n.trim().length >= 1 && n.trim().length <= 30;
  const inboxTopic = name => 'liai' + crypto.createHash('sha256').update('lia-inbox-v1:' + lower(name)).digest('hex').slice(0, 40);
  const b64u = b => Buffer.from(b).toString('base64url');
  const PUB_RE = /^[A-Za-z0-9_-]{80,100}$/, PRIV_RE = /^[A-Za-z0-9_-]{40,50}$/, ID_RE = /^[A-Za-z0-9_-]{8,24}$/;
  function friendKeygen() {
    const e = crypto.createECDH('prime256v1'); e.generateKeys();
    return { pub: b64u(e.getPublicKey()), priv: b64u(e.getPrivateKey()) };
  }
  function secretOf(priv, pub) {
    if (!PRIV_RE.test(String(priv)) || !PUB_RE.test(String(pub))) throw new RelayError('invalid');
    try {
      const e = crypto.createECDH('prime256v1'); e.setPrivateKey(Buffer.from(priv, 'base64url'));
      return Buffer.from(crypto.hkdfSync('sha256', e.computeSecret(Buffer.from(pub, 'base64url')), 'lia-friend-salt', 'lia-friend-v2', 32));
    } catch { throw new RelayError('invalid'); }
  }
  const sharedTopic = sec => 'liaf' + crypto.createHash('sha256').update(Buffer.concat([Buffer.from('topic'), sec])).digest('hex').slice(0, 40);
  const sharedKey = sec => crypto.createHash('sha256').update(Buffer.concat([Buffer.from('key'), sec])).digest();
  // six digits both sides can compare (out of band) to notice a man in the middle
  const friendCode = (priv, pub) => { const n = crypto.createHash('sha256').update(Buffer.concat([Buffer.from('code'), secretOf(priv, pub)])).digest().readUInt32BE(0) % 1000000; const s = String(n).padStart(6, '0'); return s.slice(0, 3) + ' ' + s.slice(3); };
  async function postText(topic, text) {
    const res = await http(`${relay}/${topic}`, { method: 'POST', headers: { 'Content-Type': 'text/plain; charset=utf-8' }, body: text });
    check(res);
  }
  async function pollTopic(topic) {
    const res = await http(`${relay}/${topic}/json?poll=1&since=all`, { headers: { Accept: 'application/x-ndjson' } });
    check(res);
    if (res.status === 404) return [];
    const out = [];
    for (const l of (await res.text()).split('\n').filter(Boolean).slice(-200)) {
      try { const m = JSON.parse(l); if (m && m.event === 'message' && typeof m.message === 'string') out.push({ time: Number(m.time) || 0, text: m.message }); } catch { /* skip */ }
    }
    return out;
  }
  async function friendSend(to, msg) {
    if (!goodName(to) || !msg || !['req', 'acc', 'rej', 'del'].includes(msg.t) || !ID_RE.test(String(msg.id)) || !goodName(msg.from)) throw new RelayError('invalid');
    if ((msg.t === 'req' || msg.t === 'acc') && !PUB_RE.test(String(msg.pub))) throw new RelayError('invalid');
    const clean = { t: msg.t, id: msg.id, from: msg.from.trim() }; if (msg.pub) clean.pub = msg.pub;
    await postText(inboxTopic(to), 'LIAI1|' + JSON.stringify(clean));
    return true;
  }
  async function friendInbox(user) {
    if (!goodName(user)) throw new RelayError('invalid');
    const out = [];
    for (const x of await pollTopic(inboxTopic(user))) {
      if (!x.text.startsWith('LIAI1|')) continue;
      let m; try { m = JSON.parse(x.text.slice(6)); } catch { continue; }
      if (!m || !['req', 'acc', 'rej', 'del'].includes(m.t) || !ID_RE.test(String(m.id)) || !goodName(m.from)) continue;
      if ((m.t === 'req' || m.t === 'acc') && !PUB_RE.test(String(m.pub))) continue;
      out.push({ time: x.time, msg: { t: m.t, id: m.id, from: m.from.trim(), pub: m.pub } });
    }
    return out;
  }
  async function friendPost(priv, pub, msg) {
    const sec = secretOf(priv, pub);
    await postText(sharedTopic(sec), 'LIAF2|' + seal(sharedKey(sec), msg));
    return true;
  }
  async function friendRead(priv, pub) {
    const sec = secretOf(priv, pub), key = sharedKey(sec), out = [];
    for (const x of await pollTopic(sharedTopic(sec))) {
      if (!x.text.startsWith('LIAF2|')) continue;
      try { out.push({ time: x.time, msg: unseal(key, x.text.slice(6)) }); } catch { /* not from the two of us */ }
    }
    return out;
  }

  async function selfTest() {
    const out = { relay: false, blob: false };
    try { const r = await http(`${relay}/v1/health`); out.relay = r.ok; } catch { /* stays false */ }
    try { const c = await permCreate({ pos: [], neg: [] }); await permRevoke(c.blobId); out.blob = true; } catch { /* stays false */ }
    return out;
  }

  async function handle(op, args) {
    args = args || {};
    try {
      switch (op) {
        case 'quickSend': return { ok: true, data: await quickSend(args.cfg) };
        case 'autoSend': return { ok: true, data: await autoSend(args.cfg) };
        case 'receive': {
          const kind = kindOf(args.code);
          if (!kind) throw new RelayError('bad-code');
          const code = String(args.code).trim();
          return { ok: true, data: { kind, cfg: kind === 'perm' ? await permFetch(code) : await fetchEphemeral(code) } };
        }
        case 'permCreate': return { ok: true, data: await permCreate(args.cfg) };
        case 'permStat': return { ok: true, data: await permStat(String(args.blobId || '')) };
        case 'permDisable': return { ok: true, data: await permSetDisabled(String(args.blobId || ''), !!args.disabled) };
        case 'permRevoke': return { ok: true, data: await permRevoke(String(args.blobId || '')) };
        case 'friendKeygen': return { ok: true, data: friendKeygen() };
        case 'friendSend': return { ok: true, data: await friendSend(args.to, args.msg) };
        case 'friendInbox': return { ok: true, data: await friendInbox(args.user) };
        case 'friendPost': return { ok: true, data: await friendPost(args.priv, args.pub, args.msg) };
        case 'friendRead': return { ok: true, data: await friendRead(args.priv, args.pub) };
        case 'friendCode': return { ok: true, data: friendCode(args.priv, args.pub) };
        case 'publicIndex': return { ok: true, data: await publicIndex() };
        case 'selfTest': return { ok: true, data: await selfTest() };
        default: return { ok: false, error: 'invalid' };
      }
    } catch (e) {
      return { ok: false, error: e instanceof RelayError ? e.code : 'relay-error' };
    }
  }
  return { handle };
}

module.exports = { createRelay, kindOf, ALPHA, QUICK_TTL, AUTO_LEN, PERM_LEN };
