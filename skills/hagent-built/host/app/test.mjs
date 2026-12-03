// node --test host/app/test.mjs   (from the skill folder)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'proto-admin-'));
const SITE = path.join(root, 'site'), SECRETS = path.join(root, 'secrets');
fs.mkdirSync(SECRETS);
let base, server, mod, secret, ip = 0;
const PASSWORD = 'correct horse battery staple';

before(async () => {
  Object.assign(process.env, { SITE_DIR: SITE, SECRETS_DIR: SECRETS, FAIL_DELAY_MS: '0' });
  mod = await import('./server.mjs');
  server = mod.serve(0);
  await new Promise(r => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
  process.env.PUBLIC_ORIGIN = base;
  ({ secret } = await mod.makeAdmin(PASSWORD));
  mod.clock.now = () => t;
});
after(() => { server.close(); fs.rmSync(root, { recursive: true, force: true }); });

// Each login comes from its own client IP so the lockout of one test does not leak into another.
// A code works once, so every login moves the server's clock to the next 30 s step.
let t = Date.now();
const step = () => Math.floor(t / 30000);
const code = (offset = 0) => mod.totp(secret, step() + offset);
async function call(method, p, { body, cookie, csrf, origin = base, from } = {}) {
  const headers = { 'Content-Type': 'application/json', 'X-Client-IP': from || `10.0.0.${++ip}` };
  if (origin) headers.Origin = origin;
  if (cookie) headers.Cookie = cookie;
  if (csrf) headers['X-CSRF-Token'] = csrf;
  const res = await fetch(base + p, { method, headers, body: body ? JSON.stringify(body) : undefined });
  return { status: res.status, body: await res.json().catch(() => null), cookie: res.headers.get('set-cookie'), headers: res.headers };
}
async function login() {
  t += 30000;
  const r = await call('POST', '/admin/api/login', { body: { password: PASSWORD, code: code() } });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  return { cookie: r.cookie.split(';')[0], csrf: r.body.csrf, raw: r.cookie, headers: r.headers };
}
function upload(id, marker) {
  const dir = path.join(SITE, 'data', id, '_upload');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), marker);
}
const linkTarget = name => fs.readlinkSync(path.join(SITE, 'www', name));
const ID = 'a09718fdedde5b07';

test('wrong password, wrong code and a reused code are refused; the cookie is locked down', async () => {
  assert.equal((await call('POST', '/admin/api/login', { body: { password: 'nope', code: code() } })).status, 401);
  assert.equal((await call('POST', '/admin/api/login', { body: { password: PASSWORD, code: '000000' } })).status, 401);
  const s = await login();
  assert.match(s.cookie, /^__Host-proto_admin=/);
  const again = await call('POST', '/admin/api/login', { body: { password: PASSWORD, code: code() } });
  assert.equal(again.status, 401, 'a code works once');
  const old = await call('POST', '/admin/api/login', { body: { password: PASSWORD, code: code(-2) } });
  assert.equal(old.status, 401, 'a code older than 30 s is refused');
  const r = await call('POST', '/admin/api/login', { body: { password: 'x', code: '1' } });
  assert.equal(r.status, 401);
});

test('login sets a Secure, HttpOnly, SameSite=Strict cookie and security headers', async () => {
  const r = await login();
  for (const flag of ['Secure', 'HttpOnly', 'SameSite=Strict', 'Path=/']) assert.ok(r.raw.includes(flag), flag);
  assert.equal(r.headers.get('cache-control'), 'no-store');
  assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/);
});

test('five failures lock that client out, others are not affected', async () => {
  for (let i = 0; i < 5; i++) assert.equal((await call('POST', '/admin/api/login', { from: '10.9.9.9', body: { password: 'bad', code: '123456' } })).status, 401);
  const locked = await call('POST', '/admin/api/login', { from: '10.9.9.9', body: { password: PASSWORD, code: code() } });
  assert.equal(locked.status, 429, 'even the right password waits out the lock');
  assert.notEqual((await call('POST', '/admin/api/login', { from: '10.9.9.10', body: { password: 'bad', code: '1' } })).status, 429);
});

test('login from another origin is refused', async () => {
  assert.equal((await call('POST', '/admin/api/login', { origin: 'https://evil.example', body: { password: PASSWORD, code: code() } })).status, 403);
  assert.equal((await call('POST', '/admin/api/login', { origin: null, body: { password: PASSWORD, code: code() } })).status, 403);
});

test('the API needs a session, and changes need the CSRF token and same origin', async () => {
  assert.equal((await call('GET', '/admin/api/protos')).status, 401);
  upload(ID, 'v1');
  mod.publish(ID, 'Demo');
  const s = await login();
  assert.equal((await call('GET', '/admin/api/protos', { cookie: s.cookie })).status, 200);
  assert.equal((await call('PATCH', `/admin/api/protos/${ID}`, { cookie: s.cookie, body: { label: 'x' } })).status, 403);
  assert.equal((await call('PATCH', `/admin/api/protos/${ID}`, { cookie: s.cookie, csrf: 'wrong', body: { label: 'x' } })).status, 403);
  assert.equal((await call('PATCH', `/admin/api/protos/${ID}`, { cookie: s.cookie, csrf: s.csrf, origin: 'https://evil.example', body: { label: 'x' } })).status, 403);
  assert.equal((await call('PATCH', `/admin/api/protos/${ID}`, { cookie: s.cookie, csrf: s.csrf, body: { label: 'Paywall test' } })).status, 200);
  assert.equal((await call('POST', '/admin/api/logout', { cookie: s.cookie, csrf: s.csrf })).status, 200);
  assert.equal((await call('GET', '/admin/api/protos', { cookie: s.cookie })).status, 401, 'logout ends the session');
});

test('versions, live, access and delete move the links', async () => {
  upload(ID, 'v2');
  assert.deepEqual(mod.publish(ID, 'Demo'), { version: 2, access: 'private' }, 'new prototypes start private');
  assert.equal(linkTarget(ID), `../data/${ID}/v2`);
  assert.equal(fs.readFileSync(path.join(SITE, 'www', ID, 'index.html'), 'utf8'), 'v2');
  assert.equal(linkTarget(`${ID}-v1`), `../data/${ID}/v1`);
  const s = await login();
  const patch = body => call('PATCH', `/admin/api/protos/${ID}`, { cookie: s.cookie, csrf: s.csrf, body });

  assert.equal((await patch({ live: 1 })).status, 200);
  assert.equal(linkTarget(ID), `../data/${ID}/v1`, 'roll back');
  assert.equal((await patch({ live: 9 })).status, 400);
  assert.equal((await patch({ label: 'x'.repeat(81) })).status, 400);
  assert.equal((await patch({ access: 'everyone' })).status, 400);

  assert.equal((await patch({ access: 'public' })).status, 200);
  upload(ID, 'v3');
  assert.deepEqual(mod.publish(ID, 'Demo'), { version: 3, access: 'public' }, 'a new version keeps its access');
  assert.equal(linkTarget(ID), `../data/${ID}/v3`);

  const del = n => call('DELETE', `/admin/api/protos/${ID}/v/${n}`, { cookie: s.cookie, csrf: s.csrf });
  assert.equal((await del(3)).status, 409, 'the live version stays');
  assert.equal((await del(2)).status, 200);
  assert.ok(!fs.existsSync(path.join(SITE, 'www', `${ID}-v2`)));
  assert.ok(fs.readdirSync(path.join(SITE, 'trash')).some(f => f.startsWith(`${ID}-v2-`)), 'moved to trash');

  const list = (await call('GET', '/admin/api/protos', { cookie: s.cookie })).body;
  assert.deepEqual(list[0].versions.map(v => v.n), [1, 3]);
  assert.equal(list[0].label, 'Paywall test');

  assert.equal((await call('DELETE', `/admin/api/protos/${ID}`, { cookie: s.cookie, csrf: s.csrf })).status, 200);
  assert.ok(!fs.existsSync(path.join(SITE, 'data', ID)));
  assert.deepEqual(fs.readdirSync(path.join(SITE, 'www')).filter(f => f.startsWith(ID)), []);
  assert.ok(fs.readdirSync(path.join(SITE, 'trash')).some(f => f.startsWith(`${ID}-`) && !f.includes('-v')), 'the whole prototype is in trash');
});

test('ids are checked: no traversal, no unknown prototypes', async () => {
  const s = await login();
  for (const bad of ['..%2F..%2Fsecrets', 'ABCDEF0123456789', 'a09718fdedde5b0', '../data']) {
    const r = await call('DELETE', `/admin/api/protos/${bad}`, { cookie: s.cookie, csrf: s.csrf });
    assert.ok([404].includes(r.status), `${bad}: ${r.status}`);
  }
  assert.throws(() => mod.publish('../../x', 'n'), /bad id/);
  assert.throws(() => mod.publish('0000000000000000', 'n'), /nothing uploaded/);
});

test('bodies over 4 KB and broken JSON are refused', async () => {
  const s = await login();
  upload('1111111111111111', 'x');
  mod.publish('1111111111111111', 'B');
  const big = await call('PATCH', '/admin/api/protos/1111111111111111', { cookie: s.cookie, csrf: s.csrf, body: { label: 'x'.repeat(5000) } });
  assert.equal(big.status, 413);
  const broken = await fetch(base + '/admin/api/protos/1111111111111111', { method: 'PATCH', headers: { Origin: base, Cookie: s.cookie, 'X-CSRF-Token': s.csrf }, body: '{nope' });
  assert.equal(broken.status, 400);
});

test('a burst of parallel guesses from one client gets at most 5 real tries', async () => {
  const rs = await Promise.all(Array.from({ length: 30 }, () => call('POST', '/admin/api/login', { from: '10.7.7.7', body: { password: 'bad', code: '123456' } })));
  const checked = rs.filter(r => r.status === 401).length;
  assert.ok(checked <= 5, `${checked} tries were checked`);
  assert.ok(rs.every(r => [401, 429].includes(r.status)));
});

test('IPv6 clients in one /64 share a lockout', async () => {
  for (let i = 0; i < 5; i++) await call('POST', '/admin/api/login', { from: `2001:db8:1:2::${i + 1}`, body: { password: 'bad', code: '1' } });
  assert.equal((await call('POST', '/admin/api/login', { from: '2001:db8:1:2::99', body: { password: 'bad', code: '1' } })).status, 429);
});

test('a body that is not a JSON object is refused, not a crash', async () => {
  const s = await login();
  upload('2222222222222222', 'x');
  mod.publish('2222222222222222', 'C');
  for (const body of ['null', '"text"', '[1]']) {
    const r = await fetch(base + '/admin/api/protos/2222222222222222', { method: 'PATCH', headers: { Origin: base, Cookie: s.cookie, 'X-CSRF-Token': s.csrf }, body });
    assert.equal(r.status, 400, body);
  }
});

test('a deleted version number is never given out again', async () => {
  const id = '3333333333333333', s = await login();
  for (const v of ['a', 'b', 'c']) { upload(id, v); mod.publish(id, 'D'); }
  assert.equal((await call('PATCH', `/admin/api/protos/${id}`, { cookie: s.cookie, csrf: s.csrf, body: { live: 2 } })).status, 200);
  assert.equal((await call('DELETE', `/admin/api/protos/${id}/v/3`, { cookie: s.cookie, csrf: s.csrf })).status, 200);
  upload(id, 'd');
  assert.equal(mod.publish(id, 'D').version, 4);
});

test('an upload holding a symlink is refused', () => {
  const id = '4444444444444444';
  upload(id, 'x');
  fs.symlinkSync('/etc', path.join(SITE, 'data', id, '_upload', 'escape'));
  assert.throws(() => mod.publish(id, 'E'), /symlink/);
});

test('changing the password logs out every session', async () => {
  const s = await login();
  assert.equal((await call('GET', '/admin/api/protos', { cookie: s.cookie })).status, 200);
  t += 1000;
  ({ secret } = await mod.makeAdmin(PASSWORD));
  assert.equal((await call('GET', '/admin/api/protos', { cookie: s.cookie })).status, 401);
  await login();
});

test('20 failed logins in an hour, from anywhere, pause all logins', async () => {
  for (let i = 0; i < 25; i++) await call('POST', '/admin/api/login', { from: `10.8.${i}.1`, body: { password: 'bad', code: '1' } });
  t += 30000;
  const r = await call('POST', '/admin/api/login', { from: '10.8.200.1', body: { password: PASSWORD, code: code() } });
  assert.equal(r.status, 429, 'even the right login waits');
  t += 3600e3;
  await login();
});

test('the gate lets anyone into public prototypes and only the admin into private ones', async () => {
  const pub = '5555555555555555', priv = '6666666666666666';
  for (const id of [pub, priv]) { upload(id, 'x'); mod.publish(id, 'G'); }
  const s = await login();
  assert.equal((await call('PATCH', `/admin/api/protos/${pub}`, { cookie: s.cookie, csrf: s.csrf, body: { access: 'public' } })).status, 200);
  const gate = async (uri, cookie) => {
    const r = await fetch(base + '/admin/api/gate', { redirect: 'manual', headers: { 'X-Forwarded-Uri': uri, ...(cookie ? { Cookie: cookie } : {}) } });
    return [r.status, r.headers.get('location')];
  };
  assert.deepEqual(await gate(`/${pub}/`), [200, null]);
  assert.deepEqual(await gate(`/${pub}-v1/flow/screens/a.png`), [200, null]);
  assert.deepEqual(await gate(`/${priv}/`), [302, `/admin/?next=${encodeURIComponent(`/${priv}/`)}`]);
  assert.deepEqual(await gate(`/${priv}-v1/app.apk`), [302, `/admin/?next=${encodeURIComponent(`/${priv}-v1/`)}`]);
  assert.deepEqual(await gate(`/${priv}`), [302, `/admin/?next=${encodeURIComponent(`/${priv}/`)}`]);
  assert.deepEqual(await gate(`/${priv}/index.html`, s.cookie), [200, null], 'the admin opens private ones');
  assert.deepEqual(await gate('/robots.txt'), [200, null], 'not a prototype: Caddy decides');
  // An older record with no access field (or the old visible flag) is private.
  const m = JSON.parse(fs.readFileSync(path.join(SITE, 'data', pub, 'meta.json'), 'utf8'));
  delete m.access; m.visible = true;
  fs.writeFileSync(path.join(SITE, 'data', pub, 'meta.json'), JSON.stringify(m));
  assert.equal((await gate(`/${pub}/`))[0], 302);
});

test('the authenticator code matches RFC 6238', () => {
  // RFC 6238 test secret "12345678901234567890" at T = 59 s -> 94287082 (8 digits), 6 digits: 287082
  assert.equal(mod.totp('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', 1), '287082');
});

test('QR codes stay exactly as verified with the macOS QR reader (CIDetector)', async () => {
  // These codes were decoded back to their text by macOS Core Image on 2026-12-02, together with
  // 41 codes covering versions 1-10. A change to the encoder must be checked the same way again.
  const { createRequire } = await import('node:module');
  const { qrSvg, qr } = createRequire(import.meta.url)('./admin/qr.js');
  const { createHash } = await import('node:crypto');
  const golden = {
    'https://proto.example.com/a09718fdedde5b07/': 'f616189de636522495f0b6e457d0f5ad7db01c6455626ec9a266f71667c896b9',
    'https://proto.example.com/a09718fdedde5b07/app.apk': '11161f0eb222de10ab7f5c303074a4814c4ff8c797dc550ea9a1247226ee50a4',
    'Thử nghiệm': '3f24245f24a8b5b0e6d6f17f603b423fabd93c7460fd1a5bf7338cb5f35dd32b',
  };
  for (const [text, hash] of Object.entries(golden)) assert.equal(createHash('sha256').update(qrSvg(text)).digest('hex'), hash, text);
  assert.equal(qr('x'.repeat(213)).length, 57, 'version 10 holds 213 bytes');
  assert.throws(() => qr('x'.repeat(214)), /too long/);
});
