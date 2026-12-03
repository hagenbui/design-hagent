'use strict';
// Admin page: every value from the server goes in with textContent or as an attribute, never as HTML.
const $ = s => document.querySelector(s);
let csrf = '';

async function api(method, path, body) {
  const res = await fetch('/admin/api' + path, {
    method, credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/login') { show('login'); throw new Error('Logged out: log in again'); }
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data;
}

function show(view) {
  $('#login').hidden = view !== 'login';
  $('#admin').hidden = view !== 'admin';
  if (view === 'login') $('#login [name=password]').focus();
}

const error = (where, msg) => { $(`${where} .error`).textContent = msg || ''; };
const size = n => (n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.ceil(n / 1e3) + ' KB');
const when = iso => new Date(iso).toLocaleString();

function row(p) {
  const li = $('#row').content.firstElementChild.cloneNode(true);
  const base = `/${p.id}/`;
  li.querySelector('.label').value = p.label || '';
  li.querySelector('.label').placeholder = p.name;
  li.querySelector('.name').textContent = p.label ? p.name : '';
  li.querySelector('.access').value = p.access;
  li.classList.toggle('public', p.access === 'public');
  li.querySelector('.open').href = base;
  li.querySelector('.apk').href = base + 'app.apk';
  const body = li.querySelector('tbody');
  for (const v of [...p.versions].reverse()) {
    const tr = document.createElement('tr');
    const live = v.n === p.live;
    const cells = [`v${v.n}${live ? ' · live' : ''}`, when(v.published), size(v.size)];
    for (const c of cells) { const td = document.createElement('td'); td.textContent = c; tr.append(td); }
    const td = document.createElement('td');
    const open = document.createElement('a');
    open.textContent = 'Open';
    open.href = `/${p.id}-v${v.n}/`;
    open.target = '_blank';
    open.rel = 'noopener';
    td.append(open);
    if (!live) {
      const make = document.createElement('button');
      make.textContent = 'Make live';
      make.onclick = () => change(() => api('PATCH', `/protos/${p.id}`, { live: v.n }));
      const del = document.createElement('button');
      del.textContent = 'Delete';
      del.className = 'danger';
      del.onclick = () => confirm(`Delete version ${v.n} of "${p.label || p.name}"? It moves to the server's trash.`)
        && change(() => api('DELETE', `/protos/${p.id}/v/${v.n}`));
      td.append(' ', make, ' ', del);
    }
    tr.append(td);
    if (live) tr.className = 'live';
    body.append(tr);
  }
  const share = li.querySelector('.share');
  share.onclick = () => openShare(p);
  li.querySelector('.label').onchange = e => change(() => api('PATCH', `/protos/${p.id}`, { label: e.target.value }));
  li.querySelector('.access').onchange = e => change(() => api('PATCH', `/protos/${p.id}`, { access: e.target.value }));
  li.querySelector('.delete').onclick = () => confirm(`Delete "${p.label || p.name}" and all its versions? Its links stop working. It moves to the server's trash.`)
    && change(() => api('DELETE', `/protos/${p.id}`));
  return li;
}

// After login, go back to the private prototype that sent you here (only a prototype path, never another site).
function goNext() {
  const next = new URLSearchParams(location.search).get('next');
  if (next && /^\/[0-9a-f]{16}(-v\d{1,6})?\/$/.test(next)) { location.replace(next); return true; }
  return false;
}

async function load() {
  const list = await api('GET', '/protos');
  $('#list').replaceChildren(...list.map(row));
  $('#empty').hidden = list.length > 0;
}

async function change(action) {
  error('#admin');
  try { await action(); } catch (e) { error('#admin', e.message); }
  try { await load(); } catch (e) { error('#admin', e.message); }
}

// ---- share sheet: QR code, link, copy, the device's share menu, QR download ----
const sheet = $('#share');
let sharing = null;
const shareUrl = () => location.origin + sharing.base + (sheet.querySelector('[name=kind]:checked').value === 'apk' ? 'app.apk' : '');

function drawShare() {
  const url = shareUrl(), apk = url.endsWith('app.apk'), m = qr(url), n = m.length + 8, NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'), bg = document.createElementNS(NS, 'rect'), dots = document.createElementNS(NS, 'path');
  svg.setAttribute('viewBox', `0 0 ${n} ${n}`);
  svg.setAttribute('shape-rendering', 'crispEdges');
  bg.setAttribute('width', n); bg.setAttribute('height', n); bg.setAttribute('fill', '#fff'); // dark on white, also in dark mode: scanners need it
  let d = '';
  m.forEach((row, y) => row.forEach((on, x) => { if (on) d += `M${x + 4} ${y + 4}h1v1h-1z`; }));
  dots.setAttribute('d', d); dots.setAttribute('fill', '#000');
  svg.append(bg, dots);
  const code = sheet.querySelector('.code');
  code.replaceChildren(svg);
  code.setAttribute('aria-label', `QR code for ${url}`);
  sheet.querySelector('.link').value = url;
  sheet.querySelector('.hint').textContent = apk
    ? 'Scan with an Android phone to download and install the app.'
    : 'Scan with any phone to open the flow in its browser.';
  sheet.querySelector('.copy').textContent = 'Copy';
}

function openShare(p) {
  sharing = { title: p.label || p.name, base: `/${p.id}/` };
  sheet.querySelector('.note').textContent = p.access === 'public'
    ? 'Public: anyone with the link can open it, no login.'
    : 'Private: only you can open it, after logging in here. Make it public to share it with others.';
  $('#share-title').textContent = `Share “${sharing.title}”`;
  sheet.querySelector('[value=web]').checked = true;
  sheet.querySelector('.native').hidden = !navigator.share;
  drawShare();
  sheet.showModal();
}

sheet.querySelectorAll('[name=kind]').forEach(r => { r.onchange = drawShare; });
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); }); // a click on the dim area closes it
sheet.querySelector('.link').onfocus = e => e.target.select();
sheet.querySelector('.copy').onclick = async e => {
  try { await navigator.clipboard.writeText(shareUrl()); } catch { sheet.querySelector('.link').select(); document.execCommand('copy'); }
  e.target.textContent = 'Copied';
  setTimeout(() => { e.target.textContent = 'Copy'; }, 1500);
};
sheet.querySelector('.native').onclick = () => navigator.share({ title: sharing.title, url: shareUrl() }).catch(() => {});
sheet.querySelector('.download').onclick = () => {
  const url = shareUrl(), m = qr(url), n = m.length + 8, scale = Math.floor(1024 / n), c = document.createElement('canvas');
  c.width = c.height = n * scale;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
  m.forEach((row, y) => row.forEach((on, x) => { if (on) g.fillRect((x + 4) * scale, (y + 4) * scale, scale, scale); }));
  const name = (sharing.title.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'prototype')
    + (url.endsWith('app.apk') ? '-android' : '') + '-qr.png';
  c.toBlob(blob => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
};

$('#login').onsubmit = async e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const button = e.target.querySelector('button');
  button.disabled = true;
  error('#login');
  try {
    ({ csrf } = await api('POST', '/login', { password: f.get('password'), code: f.get('code') }));
    e.target.reset();
    if (goNext()) return;
    show('admin');
    await load();
  } catch (err) {
    error('#login', err.message);
    e.target.code.value = '';
  } finally {
    button.disabled = false;
  }
};

$('#logout').onclick = async () => {
  try { await api('POST', '/logout'); } catch {}
  csrf = '';
  show('login');
};

(async () => {
  try {
    const me = await api('GET', '/me');
    if (!me.loggedIn) return show('login');
    csrf = me.csrf;
    if (goNext()) return;
    show('admin');
    await load();
  } catch (e) {
    show('login');
    error('#login', e.message);
  }
})();
