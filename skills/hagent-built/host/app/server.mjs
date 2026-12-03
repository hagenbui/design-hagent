// Admin service for hagent-built prototypes. Caddy serves the prototypes; this service only
// keeps the record (SITE/data/<id>/meta.json) and the public links (SITE/www/<id> symlinks).
//
//   node server.mjs                serve the admin page and API on :8000 (behind Caddy, path /admin)
//   node server.mjs set-password   set the admin password and authenticator code (interactive, run by the owner)
//   node server.mjs publish        register SITE/data/<id>/_upload as the next version; stdin {"id","name"}
//
// Login = password (scrypt) + 6-digit authenticator code (TOTP, each code works once). One login check runs
// at a time; tries are counted before checking, per client (IPv6 by /64) and across all clients, and the
// global count survives restarts. Sessions live on the server behind a __Host- cookie (Secure, HttpOnly,
// SameSite=Strict) and end when the password changes. Every change needs the session's CSRF token and the
// page's own origin. Each prototype is private (only the logged-in admin may open it) or public (anyone with
// the link): Caddy asks /admin/api/gate before serving any prototype file.
import http from 'node:http';
import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

process.umask(0o077); // designs are confidential: only uid 1000 (both containers) reads what this writes
const env = process.env;
const SITE = env.SITE_DIR || '/srv';
const SECRETS = env.SECRETS_DIR || '/secrets';
const FAIL_DELAY_MS = env.FAIL_DELAY_MS === undefined ? 1000 : Number(env.FAIL_DELAY_MS);
const UI = path.join(path.dirname(fileURLToPath(import.meta.url)), 'admin');
const DATA = path.join(SITE, 'data'), WWW = path.join(SITE, 'www'), TRASH = path.join(SITE, 'trash');
const ADMIN_FILE = path.join(SECRETS, 'admin.json'), FAILS_FILE = path.join(SECRETS, 'failures.json');
const ID = /^[0-9a-f]{16}$/;
const COOKIE = '__Host-proto_admin';
const IDLE_MS = 2 * 3600e3, MAX_AGE_MS = 12 * 3600e3;
const SCRYPT = { N: 2 ** 15, r: 8, p: 1, maxmem: 128 * 1024 * 1024 };
const PER_CLIENT = 5, GLOBAL_PER_HOUR = 20, TRASH_DAYS = 30;
export const clock = { now: () => Date.now() }; // tests move time forward

const origins = () => (env.PUBLIC_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
const log = msg => console.log(`${new Date().toISOString()} ${msg}`);

// ---- password and authenticator code ----

const scrypt = (pw, salt, o) => new Promise((res, rej) => scryptCb(pw, salt, 64, o, (e, k) => (e ? rej(e) : res(k))));
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const base32 = buf => { let bits = '', out = ''; for (const b of buf) bits += b.toString(2).padStart(8, '0'); for (let i = 0; i < bits.length; i += 5) out += B32[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)]; return out; };
const unbase32 = s => { let bits = ''; for (const c of s.replace(/=+$/, '')) bits += B32.indexOf(c).toString(2).padStart(5, '0'); const out = []; for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2)); return Buffer.from(out); };

export function totp(secret, counter) {
  const c = Buffer.alloc(8);
  c.writeBigUInt64BE(BigInt(counter));
  const h = createHmac('sha1', unbase32(secret)).update(c).digest();
  const o = h[h.length - 1] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0');
}

const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
const codeStep = (secret, code) => { const now = Math.floor(clock.now() / 30000); let step = -1; for (const c of [now - 1, now, now + 1]) if (same(totp(secret, c), code)) step = c; return step; };

export async function makeAdmin(password, dir = SECRETS) {
  if (typeof password !== 'string' || [...password].length < 12) throw new Error('the password needs at least 12 characters');
  const salt = randomBytes(16), secret = base32(randomBytes(20));
  const hash = await scrypt(password.normalize('NFKC'), salt, SCRYPT);
  const admin = { salt: salt.toString('base64'), hash: hash.toString('base64'), N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p,
    totp: secret, totpLast: 0, changedAt: clock.now() };
  writeJson(path.join(dir, 'admin.json'), admin, 0o600);
  return { secret };
}

const readAdmin = () => { try { return JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf8')); } catch { return null; } };

// The code must be fresh (±30 s) and newer than the last one used, so a seen code cannot be replayed.
async function verifyLogin(password, code) {
  const a = readAdmin();
  if (!a) return 'unset';
  const key = await scrypt(String(password ?? '').normalize('NFKC'), Buffer.from(a.salt, 'base64'), { N: a.N, r: a.r, p: a.p, maxmem: SCRYPT.maxmem });
  const pwOk = timingSafeEqual(key, Buffer.from(a.hash, 'base64'));
  const step = codeStep(a.totp, code);
  const fresh = readAdmin(); // re-read after the slow hash: another login may have used this code meanwhile
  if (!pwOk || step < 0 || !Number.isInteger(fresh?.totpLast) || step <= fresh.totpLast) return false;
  fresh.totpLast = step;
  writeJson(ADMIN_FILE, fresh, 0o600);
  return true;
}

// ---- limits on guessing ----

const clients = new Map(); // client key -> { n, until }
// IPv6 clients can rotate through a whole /64, so they count as one.
const clientKey = ip => (ip.includes(':') ? ip.split(':').slice(0, 4).join(':') + '::/64' : ip);
// Caddy sets X-Client-IP from Cloudflare's CF-Connecting-IP and drops any client-sent copy.
const clientIp = req => String(req.headers['x-client-ip'] || req.socket.remoteAddress);

function clientWait(key) { const c = clients.get(key); return c && c.until > clock.now() ? c.until - clock.now() : 0; }
function countTry(key) {
  const now = clock.now();
  if (clients.size > 5000) for (const [k, c] of clients) if (c.until < now) clients.delete(k);
  const c = clients.get(key) || { n: 0, until: 0 };
  c.n++;
  if (c.n >= PER_CLIENT) c.until = now + Math.min(15 * 60e3 * 2 ** (c.n - PER_CLIENT), 24 * 3600e3); // 15 min, doubling
  clients.set(key, c);
}

const recentFails = () => { try { return JSON.parse(fs.readFileSync(FAILS_FILE, 'utf8')).filter(t => t > clock.now() - 3600e3); } catch { return []; } };
function globalWait() {
  const f = recentFails();
  return f.length >= GLOBAL_PER_HOUR ? f[0] + 3600e3 - clock.now() : 0;
}
function countGlobalFail() { writeJson(FAILS_FILE, [...recentFails(), clock.now()], 0o600); }

let checking = false; // one scrypt at a time: bounds memory (32 MiB each) and the guessing rate

// ---- sessions ----

const sessions = new Map(); // token -> { csrf, created, seen }

function session(req) {
  const m = /(?:^|;\s*)__Host-proto_admin=([A-Za-z0-9_-]{43})/.exec(req.headers.cookie || '');
  const s = m && sessions.get(m[1]);
  if (!s) return null;
  const now = clock.now(), changed = readAdmin()?.changedAt || 0;
  if (now - s.seen > IDLE_MS || now - s.created > MAX_AGE_MS || s.created < changed) { sessions.delete(m[1]); return null; }
  s.seen = now;
  return { token: m[1], ...s };
}

function newSession() {
  if (sessions.size >= 20) sessions.delete(sessions.keys().next().value); // oldest first
  const token = randomBytes(32).toString('base64url'), csrf = randomBytes(32).toString('base64url');
  sessions.set(token, { csrf, created: clock.now(), seen: clock.now() });
  return { token, csrf };
}

const cookie = (v, maxAge) => `${COOKIE}=${v}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${maxAge}`;

// ---- prototypes: SITE/data/<id>/{meta.json, v1/, v2/, ...}, public links SITE/www/<id> and <id>-v<n> ----

function writeJson(file, value, mode = 0o600) {
  const tmp = `${file}.${randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2), { mode });
  fs.renameSync(tmp, file);
}
const metaFile = id => path.join(DATA, id, 'meta.json');
const readMeta = id => JSON.parse(fs.readFileSync(metaFile(id), 'utf8'));
const exists = id => ID.test(id) && fs.existsSync(metaFile(id));

// The publish command runs in its own process: both sides take this lock around read-change-write.
function withLock(id, fn) {
  const lock = path.join(DATA, `.${id}.lock`), until = Date.now() + 5000;
  for (;;) {
    try { fs.closeSync(fs.openSync(lock, 'wx')); break; } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      if (Date.now() - fs.statSync(lock, { throwIfNoEntry: false })?.mtimeMs > 30000) fs.rmSync(lock, { force: true }); // left by a crash
      if (Date.now() > until) throw new Error('busy: try again');
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
    }
  }
  try { return fn(); } finally { fs.rmSync(lock, { force: true }); }
}

function walk(dir, visit) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    visit(p, e);
    if (e.isDirectory()) walk(p, visit);
  }
}
function dirSize(dir) { let n = 0; walk(dir, p => { const s = fs.lstatSync(p); if (s.isFile()) n += s.size; }); return n; }

function link(name, target) { // swap in place: a visitor never sees the link missing
  const tmp = path.join(WWW, `.${name}.${randomBytes(4).toString('hex')}`);
  fs.symlinkSync(target, tmp);
  fs.renameSync(tmp, path.join(WWW, name));
}

export const accessOf = meta => (meta?.access === 'public' ? 'public' : 'private'); // anything else, older records too, is private

function relink(id, meta) {
  const want = new Map(meta ? [...meta.versions.map(v => [`${id}-v${v.n}`, `../data/${id}/v${v.n}`]), [id, `../data/${id}/v${meta.live}`]] : []);
  for (const [name, target] of want) link(name, target);
  for (const f of fs.readdirSync(WWW)) {
    if ((f === id || f.startsWith(id + '-v')) && !want.has(f)) {
      const p = path.join(WWW, f);
      try { if (fs.lstatSync(p).isSymbolicLink()) fs.unlinkSync(p); } catch (e) { if (e.code !== 'ENOENT') throw e; } // the link, never its folder
    }
  }
}

export function publish(id, name) {
  if (!ID.test(id)) throw new Error('bad id');
  const dir = path.join(DATA, id), upload = path.join(dir, '_upload');
  if (!fs.existsSync(path.join(upload, 'index.html'))) throw new Error('nothing uploaded');
  walk(upload, (p, e) => { if (e.isSymbolicLink()) throw new Error(`refused: the upload holds a symlink (${path.relative(upload, p)})`); });
  fs.mkdirSync(WWW, { recursive: true }); // publish may run before the service ever started
  return withLock(id, () => {
    const meta = fs.existsSync(metaFile(id)) ? readMeta(id) : { name: '', label: '', access: 'private', live: 0, next: 1, versions: [] };
    const n = Math.max(meta.next || 1, ...meta.versions.map(v => v.n + 1)); // never reuses a deleted version's number or link
    fs.renameSync(upload, path.join(dir, `v${n}`));
    meta.name = String(name || meta.name || id).slice(0, 120);
    meta.versions.push({ n, published: new Date(clock.now()).toISOString(), size: dirSize(path.join(dir, `v${n}`)) });
    meta.live = n;
    meta.next = n + 1;
    writeJson(metaFile(id), meta);
    relink(id, meta);
    return { version: n, access: accessOf(meta) };
  });
}

function list() {
  if (!fs.existsSync(DATA)) return [];
  return fs.readdirSync(DATA).filter(exists).map(id => { const m = readMeta(id); delete m.visible; return { id, ...m, access: accessOf(m) }; })
    .sort((a, b) => (b.versions.at(-1)?.published || '').localeCompare(a.versions.at(-1)?.published || ''));
}

function update(id, body) {
  return withLock(id, () => {
    const meta = readMeta(id);
    if ('label' in body) {
      if (typeof body.label !== 'string' || body.label.length > 80) return [400, 'label: text up to 80 characters'];
      meta.label = body.label.trim();
    }
    if ('access' in body) {
      if (!['private', 'public'].includes(body.access)) return [400, 'access: "private" or "public"'];
      meta.access = body.access;
      delete meta.visible;
    }
    if ('live' in body) {
      if (!meta.versions.some(v => v.n === body.live)) return [400, 'live: not a version of this prototype'];
      meta.live = body.live;
    }
    writeJson(metaFile(id), meta);
    relink(id, meta);
    return [200, { id, ...meta, access: accessOf(meta) }];
  });
}

// Deleted prototypes wait 30 days in the trash (never served), then are removed for good.
function toTrash(from, name) {
  fs.mkdirSync(TRASH, { recursive: true });
  fs.renameSync(from, path.join(TRASH, `${name}-${clock.now()}-${randomBytes(3).toString('hex')}`));
  for (const f of fs.readdirSync(TRASH)) {
    const t = Number(f.split('-').at(-2));
    if (t && t < clock.now() - TRASH_DAYS * 86400e3) fs.rmSync(path.join(TRASH, f), { recursive: true, force: true });
  }
}

function removeVersion(id, n) {
  return withLock(id, () => {
    const meta = readMeta(id);
    if (!meta.versions.some(v => v.n === n)) return [404, 'no such version'];
    if (meta.live === n) return [409, 'this is the live version: make another version live first'];
    meta.versions = meta.versions.filter(v => v.n !== n);
    writeJson(metaFile(id), meta);
    relink(id, meta);
    toTrash(path.join(DATA, id, `v${n}`), `${id}-v${n}`);
    return [200, { id, ...meta }];
  });
}

function removeProto(id) {
  return withLock(id, () => {
    relink(id, null);
    toTrash(path.join(DATA, id), id);
    return [200, { deleted: id }];
  });
}

// ---- HTTP ----

const security = () => ({
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  // Exact files, not 'self': a script inside a prototype on this host is never accepted as an admin script.
  'Content-Security-Policy': `default-src 'none'; script-src ${origins().flatMap(o => [o + '/admin/qr.js', o + '/admin/app.js']).join(' ') || "'none'"}; `
    + `style-src ${origins().map(o => o + '/admin/app.css').join(' ') || "'none'"}; connect-src 'self'; img-src 'self'; `
    + "form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
});
const STATIC = { '/admin/': ['index.html', 'text/html'], '/admin/app.js': ['app.js', 'text/javascript'], '/admin/qr.js': ['qr.js', 'text/javascript'], '/admin/app.css': ['app.css', 'text/css'] };

function send(res, status, body, headers = {}) {
  const json = typeof body !== 'string';
  res.writeHead(status, { ...security(), 'Content-Type': json ? 'application/json' : 'text/plain; charset=utf-8', ...headers });
  res.end(json ? JSON.stringify(body) : body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    const onData = c => {
      size += c.length;
      if (size <= 4096) return chunks.push(c);
      req.off('data', onData);
      req.pause(); // the answer goes out with Connection: close, so the rest is never read
      reject(Object.assign(new Error('request too large'), { status: 413 }));
    };
    req.on('data', onData);
    req.on('end', () => {
      let v;
      try { v = chunks.length ? JSON.parse(Buffer.concat(chunks)) : {}; } catch { return reject(new Error('bad json')); }
      if (!v || typeof v !== 'object' || Array.isArray(v)) return reject(new Error('expected a JSON object'));
      resolve(v);
    });
    req.on('error', reject);
  });
}

// A change must come from the admin page itself: its origin, and the session's CSRF token.
function sameOrigin(req) {
  const o = req.headers.origin;
  if (!o || !origins().includes(o)) return false;
  const site = req.headers['sec-fetch-site'];
  return !site || site === 'same-origin';
}

const pause = ms => new Promise(r => setTimeout(r, ms));
const minutes = ms => Math.max(1, Math.ceil(ms / 60000));

async function login(req, res) {
  if (!sameOrigin(req)) return send(res, 403, { error: 'wrong origin' });
  const ip = clientIp(req), key = clientKey(ip);
  const wait = clientWait(key) || globalWait();
  if (wait) return send(res, 429, { error: `too many failed tries: wait ${minutes(wait)} min` });
  if (checking) return send(res, 429, { error: 'busy: try again in a moment' });
  let body;
  try { body = await readBody(req); } catch (e) { return send(res, e.status || 400, { error: e.message }, { Connection: 'close' }); }
  if (checking) return send(res, 429, { error: 'busy: try again in a moment' });
  checking = true;
  countTry(key); // counted before the check, so parallel tries cannot slip past the limit
  let ok;
  try { ok = await verifyLogin(body.password, body.code); } finally { checking = false; }
  if (ok === 'unset') { clients.delete(key); return send(res, 503, { error: 'no admin password yet: run set-password on the server' }); }
  if (!ok) {
    countGlobalFail();
    log(`login failed from ${ip}${clientWait(key) ? ' (now locked)' : ''}`);
    await pause(FAIL_DELAY_MS);
    return send(res, 401, { error: 'wrong password or code' });
  }
  clients.delete(key);
  const s = newSession();
  log(`login ok from ${ip}`);
  return send(res, 200, { csrf: s.csrf }, { 'Set-Cookie': cookie(s.token, MAX_AGE_MS / 1000) });
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://x'), p = url.pathname, method = req.method;
  if (method === 'GET' && (p === '/admin' || p in STATIC)) {
    if (p === '/admin') return send(res, 308, '', { Location: '/admin/' });
    const [file, type] = STATIC[p];
    return send(res, 200, fs.readFileSync(path.join(UI, file), 'utf8'), { 'Content-Type': `${type}; charset=utf-8` });
  }
  if (!p.startsWith('/admin/api/')) return send(res, 404, 'Not found');
  const route = p.slice('/admin/api'.length);
  if (route === '/login' && method === 'POST') return login(req, res);

  const s = session(req);
  // Caddy's forward_auth asks this before serving any prototype file (Caddy does not expose this route).
  if (route === '/gate' && method === 'GET') {
    const m = /^\/([0-9a-f]{16})(?:-v\d{1,6})?(?:\/|$)/.exec(String(req.headers['x-forwarded-uri'] || ''));
    if (!m || !exists(m[1]) || accessOf(readMeta(m[1])) === 'public' || s) return send(res, 200, 'ok'); // not a prototype: Caddy answers 404
    return send(res, 302, '', { Location: `/admin/?next=${encodeURIComponent(m[0].endsWith('/') ? m[0] : m[0] + '/')}` });
  }
  if (route === '/me' && method === 'GET') return send(res, 200, s ? { loggedIn: true, csrf: s.csrf } : { loggedIn: false });
  if (!s) return send(res, 401, { error: 'log in first' });
  if (method !== 'GET' && (!sameOrigin(req) || !same(req.headers['x-csrf-token'] || '', s.csrf))) return send(res, 403, { error: 'refused: reload the page' });

  if (route === '/logout' && method === 'POST') { sessions.delete(s.token); return send(res, 200, { ok: true }, { 'Set-Cookie': cookie('', 0) }); }
  if (route === '/protos' && method === 'GET') return send(res, 200, list());

  const m = /^\/protos\/([^/]+)(?:\/v\/(\d{1,6}))?$/.exec(route);
  if (!m) return send(res, 404, { error: 'not found' });
  if (!exists(m[1])) return send(res, 404, { error: 'no such prototype' });
  let out;
  if (!m[2] && method === 'PATCH') {
    let body;
    try { body = await readBody(req); } catch (e) { return send(res, e.status || 400, { error: e.message }, { Connection: 'close' }); }
    out = update(m[1], body);
  } else if (!m[2] && method === 'DELETE') out = removeProto(m[1]);
  else if (m[2] && method === 'DELETE') out = removeVersion(m[1], Number(m[2]));
  else return send(res, 405, { error: 'method not allowed' });
  if (out[0] === 200) log(`${method} ${route} from ${clientIp(req)}`);
  return send(res, out[0], typeof out[1] === 'string' ? { error: out[1] } : out[1]);
}

export function serve(port = 8000) {
  fs.mkdirSync(DATA, { recursive: true });
  fs.mkdirSync(WWW, { recursive: true });
  const server = http.createServer((req, res) => handle(req, res).catch(e => {
    console.error(e);
    if (!res.headersSent) send(res, /busy/.test(e.message) ? 503 : 500, { error: /busy/.test(e.message) ? e.message : 'server error' });
  }));
  server.headersTimeout = 10000;
  server.requestTimeout = 15000;
  return server.listen(port);
}

// ---- command line ----

function ask(question, hidden) {
  return new Promise(resolve => {
    const input = process.stdin;
    process.stdout.write(question);
    if (hidden && input.isTTY) input.setRawMode(true);
    let s = '';
    const onData = buf => {
      for (const ch of buf.toString('utf8')) {
        if (ch === '\u0003') process.exit(130);
        if (ch === '\r' || ch === '\n') {
          input.off('data', onData);
          if (hidden && input.isTTY) input.setRawMode(false);
          input.pause();
          process.stdout.write('\n');
          return resolve(s);
        }
        s = ch === '\u007f' ? s.slice(0, -1) : s + ch;
      }
    };
    input.on('data', onData);
    input.resume();
  });
}

async function setPassword() {
  if (!process.stdin.isTTY) throw new Error('run it in a terminal: ssh -t <server> docker exec -it proto-admin node /app/server.mjs set-password');
  const pw = await ask('New admin password (12+ characters): ', true);
  if (pw !== await ask('Again: ', true)) throw new Error('the two passwords differ');
  const tmpDir = fs.mkdtempSync(path.join(SECRETS, '.new-'));
  try {
    const { secret } = await makeAdmin(pw, tmpDir);
    console.log(`\nAdd this to your authenticator app (Google Authenticator, 1Password, ...):\n  key: ${secret}\n  or the link: otpauth://totp/hagent-built:admin?secret=${secret}&issuer=hagent-built\n`);
    const step = codeStep(secret, (await ask('Code from the app, to confirm: ')).trim());
    if (step < 0) throw new Error('that code does not match: nothing was changed');
    const fresh = JSON.parse(fs.readFileSync(path.join(tmpDir, 'admin.json'), 'utf8'));
    fresh.totpLast = step; // the confirmation code cannot be used to log in
    writeJson(ADMIN_FILE, fresh, 0o600);
    console.log('Saved. Every open admin session is now logged out.');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function main() {
  const cmd = process.argv[2];
  if (!cmd) { serve(8000); log('admin on :8000'); return; }
  if (cmd === 'set-password') return setPassword();
  if (cmd === 'publish') {
    let raw = '';
    for await (const c of process.stdin) raw += c;
    const { id, name } = JSON.parse(raw);
    console.log(JSON.stringify(publish(id, name)));
    return;
  }
  throw new Error(`unknown command ${cmd}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(e => { console.error(e.message); process.exit(1); });
