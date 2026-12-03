// node build.mjs <flow-folder> [--install] [--publish]
// Checks <flow-folder>/flow.json, then builds <flow-folder>/build/<slug>.apk straight from the Android
// SDK build tools (aapt2, javac, d8, zipalign, apksigner): no Gradle, no project, a few seconds.
// Prints JSON. Exit 0: built (and installed with --install when a phone is connected). Exit 1: problems.
import { execFileSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SHELL = join(SKILL, 'shell');
export const TRANSITIONS = ['push', 'sheet', 'fade', 'none'];
// Keep in step with MainActivity.java (test.mjs checks it).
export const HAPTICS = ['tick', 'click', 'heavy', 'double', 'confirm', 'reject', 'long_press', 'keyboard', 'clock_tick',
  'gesture_start', 'gesture_end', 'toggle_on', 'toggle_off', 'rise', 'slow_rise', 'fall', 'thud', 'spin', 'low_tick'];
export const PRIMITIVES = ['click', 'tick', 'rise', 'slow_rise', 'fall', 'thud', 'spin', 'low_tick'];
const SOUND_EXT = ['.wav', '.ogg', '.mp3']; // lowercase only: aapt2 keeps only these uncompressed
const TARGET_SDK = 35; // pinned: newer targets change behaviour (predictive back on 36) without notice
const MARK = '.hagent-built'; // build/ is only ever wiped when this file says it is ours
const IMAGE_EXT = ['.png', '.jpg', '.jpeg', '.webp'];

const soundsIn = dir => existsSync(dir)
  ? Object.fromEntries(readdirSync(dir).filter(f => SOUND_EXT.includes(extname(f))).map(f => [basename(f, extname(f)), f]))
  : {};

export function slugOf(name) {
  const n = String(name), s = n.normalize('NFD').replace(/\p{M}/gu, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]/g, '');
  const slug = /^[a-z]/.test(s) ? s : 'p' + s;
  // Names with few Latin letters would collide; a short hash keeps each prototype its own app.
  return slug.length >= 4 ? slug : slug + createHash('sha1').update(n).digest('hex').slice(0, 6);
}

function hapticProblem(h) {
  if (typeof h === 'string') {
    if (HAPTICS.includes(h) || /^buzz:[1-9]\d{0,3}$/.test(h)) return null;
    return `unknown haptic "${h}" (use one of ${HAPTICS.join(', ')}, buzz:<ms>, or a list of primitives)`;
  }
  if (Array.isArray(h) && h.length && h.every(s => Array.isArray(s) && PRIMITIVES.includes(s[0])
    && (s[1] === undefined || (s[1] >= 0 && s[1] <= 1)) && (s[2] === undefined || (Number.isInteger(s[2]) && s[2] >= 0)))) return null;
  return `haptic ${JSON.stringify(h)} is not a list of [primitive, scale 0..1, delay ms] with primitives ${PRIMITIVES.join(', ')}`;
}

// Checks the flow. `files` gives what exists: { exists(rel), size(rel) -> [w, h] px, json(rel), sounds: {name: path} }.
export function check(flow, files) {
  const problems = [], warnings = [], sizes = {};
  const P = m => problems.push(m), Wn = m => warnings.push(m);
  if (!flow || typeof flow !== 'object') return { problems: ['flow.json is not an object'], warnings, sizes };
  if (typeof flow.name !== 'string' || !flow.name.trim()) P('name: give the prototype a name (it becomes the app name)');
  if (!(flow.width > 0)) P('width: the design width of a screen frame in Figma, e.g. 390');
  if (flow.height !== undefined && !(flow.height > 0)) P('height: the design height of a screen frame, e.g. 844 (optional: by default the shortest full screen)');
  const screens = flow.screens && typeof flow.screens === 'object' ? flow.screens : {};
  const ids = Object.keys(screens);
  if (!ids.length) P('screens: none');
  if (!screens[flow.start]) P(`start: "${flow.start}" is not a screen`);
  if (flow.transition !== undefined && !TRANSITIONS.includes(flow.transition)) P(`transition: "${flow.transition}" is not one of ${TRANSITIONS.join(', ')}`);

  const target = (where, to) => { if (to !== 'back' && !screens[to]) P(`${where}: goes to "${to}", which is not a screen`); };
  const feel = (where, o) => {
    if (o.haptic !== undefined) { const m = hapticProblem(o.haptic); if (m) P(`${where}: ${m}`); }
    if (o.sound !== undefined && !files.sounds[o.sound]) P(`${where}: no sound "${o.sound}" (have ${Object.keys(files.sounds).join(', ')})`);
  };
  const rectOk = r => Array.isArray(r) && r.length === 4 && r.every(n => typeof n === 'number') && r[2] > 0 && r[3] > 0;
  const motion = (where, o) => {
    if (o.transition !== undefined && !TRANSITIONS.includes(o.transition)) P(`${where}: transition "${o.transition}" is not one of ${TRANSITIONS.join(', ')}`);
    if (o.duration !== undefined && !(o.duration >= 0 && o.duration <= 3000)) P(`${where}: duration must be 0 to 3000 ms`);
  };

  // Pixel scale of the exports, from the start screen: every image is shown at px / scale design units.
  let scale = 0;
  for (const id of ids) {
    const s = screens[id], at = `screens.${id}`;
    if (!s || typeof s !== 'object') { P(`${at}: not an object`); continue; }
    if (typeof s.image !== 'string' || !IMAGE_EXT.includes(extname(s.image).toLowerCase())) { P(`${at}.image: a PNG, JPG or WebP path inside the flow folder`); continue; }
    if (!files.exists(s.image)) { P(`${at}.image: ${s.image} not found`); continue; }
    sizes[id] = files.size(s.image);
  }
  if (sizes[flow.start] && flow.width > 0) scale = sizes[flow.start][0] / flow.width;
  if (scale && scale < 2) Wn(`screens are exported at ${scale.toFixed(2)}x; export at 3x so they are sharp on a phone`);

  for (const id of ids) {
    const s = screens[id], at = `screens.${id}`;
    if (!s || typeof s !== 'object') continue;
    if (s.overlay !== undefined) {
      if (!s.overlay || !['bottom', 'center'].includes(s.overlay.position)) P(`${at}.overlay.position: "bottom" or "center"`);
      if (id === flow.start) P(`${at}: the start screen cannot be an overlay`);
    }
    const size = sizes[id] && scale ? [sizes[id][0] / scale, sizes[id][1] / scale] : null;
    if (size && !s.overlay && Math.abs(size[0] - flow.width) > 1) Wn(`${at}: image is ${size[0].toFixed(0)} wide at ${scale.toFixed(2)}x, other screens are ${flow.width}; export every frame at the same scale`);
    (s.hotspots || []).forEach((h, i) => {
      const w = `${at}.hotspots[${i}]`;
      if (!rectOk(h.rect)) P(`${w}.rect: [x, y, width, height] in design units`);
      else if (size && (h.rect[0] < 0 || h.rect[1] < 0 || h.rect[0] + h.rect[2] > size[0] + 1 || h.rect[1] + h.rect[3] > size[1] + 1)) Wn(`${w}: rect is partly outside the ${size[0].toFixed(0)}×${size[1].toFixed(0)} screen`);
      if (h.to !== undefined) target(w, h.to);
      else if (h.haptic === undefined && h.sound === undefined) Wn(`${w}: does nothing (no to, haptic or sound)`);
      motion(w, h); feel(w, h);
    });
    if (s.after !== undefined) {
      if (!(s.after.ms >= 0)) P(`${at}.after.ms: delay in ms`);
      target(`${at}.after`, s.after.to); motion(`${at}.after`, s.after);
    }
    if (s.enter !== undefined) feel(`${at}.enter`, s.enter);
    (s.lottie || []).forEach((l, i) => {
      const w = `${at}.lottie[${i}]`;
      if (!rectOk(l.rect)) P(`${w}.rect: [x, y, width, height] in design units`);
      if (typeof l.src !== 'string' || !files.exists(l.src)) P(`${w}.src: ${l.src} not found`);
      else {
        let j;
        try { j = files.json(l.src); } catch (e) { P(`${w}.src: ${l.src} is not valid JSON (${e.message})`); }
        if (j && !(['fr', 'w', 'h'].every(k => typeof j[k] === 'number') && Array.isArray(j.layers))) P(`${w}.src: ${l.src} is not a Lottie animation (needs fr, w, h and layers)`);
      }
    });
  }

  // Screens nobody can reach are usually a missing hotspot.
  const seen = new Set(), queue = screens[flow.start] ? [flow.start] : [];
  while (queue.length) {
    const s = screens[queue.shift()];
    if (!s || typeof s !== 'object') continue;
    for (const to of [...(s.hotspots || []).map(h => h.to), s.after?.to]) if (screens[to] && !seen.has(to)) { seen.add(to); queue.push(to); }
  }
  seen.add(flow.start);
  for (const id of ids) if (!seen.has(id)) Wn(`screens.${id}: no hotspot or timer leads here`);

  if (scale) for (const id of Object.keys(sizes)) sizes[id] = [sizes[id][0] / scale, sizes[id][1] / scale];
  return { problems, warnings, sizes };
}

// ---- Android toolchain ----

function sdk() {
  const root = [process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT, join(homedir(), 'Library/Android/sdk')].find(p => p && existsSync(p));
  if (!root) throw new Error('Android SDK not found: install Android Studio, or set ANDROID_HOME');
  const newest = (dir, re) => existsSync(dir)
    ? readdirSync(dir).filter(d => re.test(d)).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))[0] : null;
  const bt = newest(join(root, 'build-tools'), /^\d+\.\d+\.\d+$/);
  const platform = newest(join(root, 'platforms'), /^android-\d+$/);
  if (!bt) throw new Error('No Android build-tools in the SDK: install them from Android Studio > SDK Manager');
  if (!platform || !existsSync(join(root, 'platforms', platform, 'android.jar'))) throw new Error('No Android platform in the SDK: install one from Android Studio > SDK Manager');
  let systemJava = null;
  try { systemJava = execFileSync('/usr/libexec/java_home', { encoding: 'utf8', stdio: 'pipe' }).trim(); } catch {}
  const javaHome = [process.env.JAVA_HOME, '/Applications/Android Studio.app/Contents/jbr/Contents/Home',
    '/Applications/Android Studio Preview.app/Contents/jbr/Contents/Home', systemJava].find(p => p && existsSync(join(p, 'bin', 'javac')));
  if (!javaHome) throw new Error('No Java found: install Android Studio (it brings its own), or set JAVA_HOME');
  return {
    tool: n => join(root, 'build-tools', bt, n),
    jar: join(root, 'platforms', platform, 'android.jar'),
    api: Number(platform.split('-')[1]),
    adb: join(root, 'platform-tools', 'adb'),
    javac: join(javaHome, 'bin', 'javac'),
    env: { ...process.env, JAVA_HOME: javaHome, PATH: join(javaHome, 'bin') + ':' + process.env.PATH },
  };
}

function debugKeystore(env) {
  const ks = join(homedir(), '.android', 'debug.keystore'); // the standard Android debug key, as Android Studio makes it
  if (!existsSync(ks)) {
    mkdirSync(dirname(ks), { recursive: true });
    execFileSync(join(env.JAVA_HOME, 'bin', 'keytool'), ['-genkeypair', '-keystore', ks, '-storepass', 'android',
      '-alias', 'androiddebugkey', '-keypass', 'android', '-keyalg', 'RSA', '-validity', '10000', '-dname', 'CN=Android Debug,O=Android,C=US'], { env, stdio: 'pipe' });
  }
  return ks;
}

const xml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function apk(flowDir, flow, sizes, sounds, t) {
  const out = join(flowDir, 'build'), slug = slugOf(flow.name), pkg = 'com.hagent.built.' + slug;
  if (existsSync(out) && !existsSync(join(out, MARK))) throw new Error(`${out} exists and was not made by this script: move it away first`);
  rmSync(out, { recursive: true, force: true });
  const assets = join(out, 'assets');
  cpSync(join(SHELL, 'assets'), assets, { recursive: true });
  const copy = rel => cpSync(join(flowDir, rel), join(assets, 'flow', rel));
  const anim = {};
  for (const [id, s] of Object.entries(flow.screens)) {
    copy(s.image);
    s.size = sizes[id];
    for (const l of s.lottie || []) anim[l.src] = JSON.parse(readFileSync(join(flowDir, l.src), 'utf8'));
  }
  for (const f of Object.values(sounds)) if (f.startsWith('flow/')) cpSync(join(flowDir, f.slice(5)), join(assets, f));
  writeFileSync(join(out, MARK), 'Made by hagent-built build.mjs; rebuilt from scratch on every build.\n');
  cpSync(join(SKILL, 'host/app/admin/qr.js'), join(assets, 'qr.js')); // one QR encoder, verified with a real reader
  const page = readFileSync(join(assets, 'player.html'), 'utf8').replace('<title>Prototype</title>', `<title>${xml(flow.name)}</title>`)
    .replace('<meta name="apple-mobile-web-app-title" content="Prototype">', `<meta name="apple-mobile-web-app-title" content="${xml(flow.name)}">`);
  // Add to Home Screen opens it like an app: fullscreen, portrait, its own name and icon. The icon is the
  // middle square of the first screen, where a splash usually has the logo.
  writeFileSync(join(assets, 'manifest.json'), JSON.stringify({ name: flow.name, short_name: flow.name.slice(0, 12), start_url: './', scope: './',
    display: 'fullscreen', orientation: 'portrait', background_color: '#000000', theme_color: '#000000',
    icons: [{ src: 'icon.png', sizes: '512x512', type: 'image/png', purpose: 'any' }] }));
  const first = join(flowDir, flow.screens[flow.start].image), px = Number(/pixelWidth: (\d+)/.exec(execFileSync('sips', ['-g', 'pixelWidth', first], { encoding: 'utf8' }))[1]);
  execFileSync('sips', ['-s', 'format', 'png', '--cropToHeightWidth', String(px), String(px), first, '--out', join(out, 'icon-square.png')], { stdio: 'pipe' });
  execFileSync('sips', ['-z', '512', '512', join(out, 'icon-square.png'), '--out', join(assets, 'icon.png')], { stdio: 'pipe' });
  rmSync(join(out, 'icon-square.png'));
  writeFileSync(join(assets, 'player.html'), page);
  writeFileSync(join(assets, 'index.html'), page); // the web link opens the player
  writeFileSync(join(assets, 'flow.js'),
    `window.FLOW=${JSON.stringify(flow)};\nwindow.ANIM=${JSON.stringify(anim)};\nwindow.SOUNDS=${JSON.stringify(sounds)};\n`);

  writeFileSync(join(out, 'AndroidManifest.xml'), `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="${pkg}">
  <uses-permission android:name="android.permission.VIBRATE"/>
  <application android:label="${xml(flow.name)}" android:enableOnBackInvokedCallback="true" android:theme="@android:style/Theme.Material.NoActionBar.Fullscreen">
    <activity android:name="com.hagent.built.MainActivity" android:exported="true" android:screenOrientation="portrait"
      android:configChanges="orientation|screenSize|smallestScreenSize|screenLayout|density|uiMode|keyboardHidden">
      <intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter>
    </activity>
  </application>
</manifest>
`);
  const run = (cmd, args) => execFileSync(cmd, args, { env: t.env, stdio: 'pipe', cwd: out });
  const unsigned = join(out, 'unsigned.apk'), aligned = join(out, 'aligned.apk'), final = join(out, slug + '.apk');
  // Sounds stay uncompressed: SoundPool reads them straight from the APK.
  run(t.tool('aapt2'), ['link', '-o', unsigned, '-I', t.jar, '--manifest', join(out, 'AndroidManifest.xml'), '-A', assets,
    '--min-sdk-version', '29', '--target-sdk-version', String(Math.min(TARGET_SDK, t.api)), '--version-code', '1', '--version-name', '1.0',
    '-0', 'wav', '-0', 'ogg', '-0', 'mp3']);
  const classes = join(out, 'classes'), dex = join(out, 'dex');
  mkdirSync(dex, { recursive: true });
  run(t.javac, ['--release', '17', '-nowarn', '-classpath', t.jar, '-d', classes, join(SHELL, 'src/com/hagent/built/MainActivity.java')]);
  const classFiles = readdirSync(join(classes, 'com/hagent/built')).map(f => join(classes, 'com/hagent/built', f));
  run(t.tool('d8'), ['--release', '--min-api', '29', '--lib', t.jar, '--output', dex, ...classFiles]);
  execFileSync('zip', ['-qj', unsigned, join(dex, 'classes.dex')], { stdio: 'pipe' });
  run(t.tool('zipalign'), ['-f', '-p', '4', unsigned, aligned]);
  run(t.tool('apksigner'), ['sign', '--ks', debugKeystore(t.env), '--ks-pass', 'pass:android', '--key-pass', 'pass:android', '--out', final, aligned]);
  for (const f of [unsigned, aligned, final + '.idsig']) rmSync(f, { force: true });
  rmSync(classes, { recursive: true, force: true });
  rmSync(dex, { recursive: true, force: true });
  return { apk: final, pkg, preview: join(assets, 'player.html') };
}

function install(t, built) {
  const rows = execFileSync(t.adb, ['devices'], { encoding: 'utf8' }).split('\n').slice(1).map(l => l.trim().split(/\s+/)).filter(p => p[0]);
  const devices = rows.filter(p => p[1] === 'device').map(p => p[0]).sort((a, b) => a.startsWith('emulator-') - b.startsWith('emulator-')); // phones first
  if (!devices.length) return { installed: false, note: rows.some(p => p[1] === 'unauthorized')
    ? 'The phone is connected but not allowed yet: unlock it and accept the "Allow USB debugging" prompt, then run again'
    : 'No phone connected: plug one in with USB debugging on (or pair it over Wi-Fi), then run again with --install' };
  const serial = process.env.ANDROID_SERIAL && devices.includes(process.env.ANDROID_SERIAL) ? process.env.ANDROID_SERIAL : devices[0];
  const adb = args => execFileSync(t.adb, ['-s', serial, ...args], { encoding: 'utf8', stdio: 'pipe' });
  try { adb(['install', '-r', built.apk]); } catch (e) {
    if (/UPDATE_INCOMPATIBLE/.test(String(e.stderr))) throw new Error(`The phone has this prototype from another Mac (other signature). Remove it first: adb uninstall ${built.pkg}`);
    throw e;
  }
  adb(['shell', 'am', 'start', '-S', '-n', `${built.pkg}/com.hagent.built.MainActivity`]);
  const model = adb(['shell', 'getprop', 'ro.product.model']).trim(), api = adb(['shell', 'getprop', 'ro.build.version.sdk']).trim();
  return { installed: true, device: `${model} (Android API ${api})`, others: devices.length > 1 ? devices.filter(d => d !== serial) : undefined };
}

// Uploads the web player and the APK to the user's own prototype host (skills/hagent-built/host) as the next
// version of this flow; the admin service on the server makes it live. The flow keeps the same random link on
// every publish. Server details live outside the repo, in ~/.config/hagent-built/publish.json:
// { "ssh": "<ssh host alias>", "dir": "<host folder>/site", "url": "https://<public address>" }
function publish(flowDir, flow, built) {
  const cfgPath = join(homedir(), '.config/hagent-built/publish.json');
  if (!existsSync(cfgPath)) throw new Error(`--publish needs ${cfgPath} with {"ssh", "dir", "url"}`);
  const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
  for (const k of ['ssh', 'dir', 'url']) if (typeof cfg[k] !== 'string' || !cfg[k]) throw new Error(`${cfgPath}: "${k}" is missing`);
  const idFile = join(flowDir, '.hagent-built-publish');
  let id = existsSync(idFile) ? readFileSync(idFile, 'utf8').trim() : '';
  if (!/^[0-9a-f]{16}$/.test(id)) { id = randomBytes(8).toString('hex'); writeFileSync(idFile, id + '\n'); }
  const upload = `${cfg.dir.replace(/\/+$/, '')}/data/${id}/_upload`, ssh = ['-o', 'BatchMode=yes', '-o', 'ConnectTimeout=15'];
  execFileSync('ssh', [...ssh, cfg.ssh, 'mkdir', '-p', upload], { stdio: 'pipe' });
  cpSync(built.apk, join(dirname(built.preview), 'app.apk'));
  try {
    execFileSync('rsync', ['-rt', '--delete', '-e', `ssh ${ssh.join(' ')}`, dirname(built.preview) + '/', `${cfg.ssh}:${upload}/`], { stdio: 'pipe' });
    // Only the owner (uid 1000, as the containers run) may read a design: macOS rsync ignores --chmod.
    execFileSync('ssh', [...ssh, cfg.ssh, 'chmod', '-R', 'go=', upload], { stdio: 'pipe' });
  } finally {
    rmSync(join(dirname(built.preview), 'app.apk'), { force: true });
  }
  const out = execFileSync('ssh', [...ssh, cfg.ssh, 'docker', 'exec', '-i', 'proto-admin', 'node', '/app/server.mjs', 'publish'],
    { input: JSON.stringify({ id, name: flow.name }), encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
  const { version, access } = JSON.parse(out.trim().split('\n').pop());
  const url = `${cfg.url.replace(/\/+$/, '')}/${id}/`;
  return { published: url, apk_url: url + 'app.apk', version, version_url: `${cfg.url.replace(/\/+$/, '')}/${id}-v${version}/`, access,
    note: access === 'public' ? 'Public: anyone with the link can open it.'
      : 'Private: only the admin can open it, after logging in at /admin/. Make it public in the admin page to share it.' };
}

function main() {
  const args = process.argv.slice(2), flowDir = args.find(a => !a.startsWith('--'));
  if (!flowDir) { console.error('usage: node build.mjs <flow-folder> [--install] [--publish]'); process.exit(2); }
  const dir = resolve(flowDir);
  let flow;
  try { flow = JSON.parse(readFileSync(join(dir, 'flow.json'), 'utf8')); } catch (e) { console.error(`flow.json: ${e.message}`); process.exit(1); }
  const sounds = { ...Object.fromEntries(Object.entries(soundsIn(join(SHELL, 'assets/sounds'))).map(([k, f]) => [k, 'sounds/' + f])),
    ...Object.fromEntries(Object.entries(soundsIn(join(dir, 'sounds'))).map(([k, f]) => [k, 'flow/sounds/' + f])) };
  const inside = rel => typeof rel === 'string' && !rel.startsWith('/') && !rel.split(/[\\/]/).includes('..');
  const files = {
    exists: rel => inside(rel) && existsSync(join(dir, rel)),
    size: rel => {
      const o = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', join(dir, rel)], { encoding: 'utf8' });
      const w = /pixelWidth: (\d+)/.exec(o), h = /pixelHeight: (\d+)/.exec(o);
      if (!w || !h) throw new Error(`${rel} is not an image sips can read`);
      return [Number(w[1]), Number(h[1])];
    },
    json: rel => JSON.parse(readFileSync(join(dir, rel), 'utf8')),
    sounds,
  };
  let checked;
  try { checked = check(flow, files); } catch (e) { checked = { problems: [`flow.json could not be checked: ${e.message} (look for a null or a wrong type)`], warnings: [] }; }
  const { problems, warnings, sizes } = checked;
  const result = { flow: dir, problems, warnings };
  if (problems.length) { console.log(JSON.stringify(result, null, 2)); process.exit(1); }
  try {
    const t = sdk(), started = Date.now();
    Object.assign(result, apk(dir, flow, sizes, sounds, t), { seconds: (Date.now() - started) / 1000 });
    if (args.includes('--install')) Object.assign(result, install(t, result));
    if (args.includes('--publish')) Object.assign(result, publish(dir, flow, result));
  } catch (e) {
    result.problems.push(String(e.stderr || e.message).trim().split('\n').slice(-8).join('\n'));
    console.log(JSON.stringify(result, null, 2));
    process.exit(1);
  }
  console.log(JSON.stringify(result, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
