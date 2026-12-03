// node --test scripts/test.mjs   (from the skill folder)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check, slugOf, HAPTICS, PRIMITIVES } from './build.mjs';

const SKILL = join(dirname(fileURLToPath(import.meta.url)), '..');
const demo = JSON.parse(readFileSync(join(SKILL, 'examples/demo/flow.json'), 'utf8'));
const files = (over = {}) => ({
  exists: () => true,
  size: rel => (rel.includes('home') ? [1170, 4200] : rel.includes('reward') ? [1170, 1260] : [1170, 2532]),
  json: () => ({ v: '5.7.0', fr: 30, w: 512, h: 512, layers: [] }),
  sounds: { tap: 'sounds/tap.wav', pop: 'sounds/pop.wav', error: 'sounds/error.wav', reward: 'sounds/reward.wav' },
  ...over,
});
const copy = () => structuredClone(demo);

test('the demo flow passes and sizes are in design units', () => {
  const r = check(copy(), files());
  assert.deepEqual(r.problems, []);
  assert.deepEqual(r.warnings, []);
  assert.deepEqual(r.sizes.home, [390, 1400]);
  assert.deepEqual(r.sizes.reward, [390, 420]);
});

test('broken links, haptics, sounds and overlays are problems', () => {
  const f = copy();
  f.screens.welcome.hotspots[0].to = 'nowhere';
  f.screens.home.hotspots[0].haptic = 'boom';
  f.screens.home.hotspots[1].sound = 'missing';
  f.screens.reward.enter.haptic = [['click', 2, 0]];
  f.screens.splash.after.transition = 'zoom';
  f.start = 'reward';
  const p = check(f, files()).problems.join('\n');
  for (const s of ['"nowhere"', 'unknown haptic "boom"', 'no sound "missing"', 'primitive', 'transition "zoom"', 'cannot be an overlay']) assert.match(p, new RegExp(s));
});

test('missing images and unreachable or blurry screens are reported', () => {
  const f = copy();
  f.screens.orphan = { image: 'screens/orphan.png' };
  const r = check(f, files({ exists: rel => rel !== 'screens/orphan.png' }));
  assert.match(r.problems.join('\n'), /orphan.png not found/);
  const blurry = check(copy(), files({ size: () => [390, 844] }));
  assert.match(blurry.warnings.join('\n'), /export at 3x/);
  const g = copy();
  g.screens.extra = { image: 'screens/welcome.png' };
  assert.match(check(g, files()).warnings.join('\n'), /extra: no hotspot or timer leads here/);
});

test('buzz and composed haptics are accepted', () => {
  const f = copy();
  f.screens.home.hotspots[1].haptic = 'buzz:40';
  f.screens.reward.enter.haptic = [['thud'], ['spin', 0.5, 100]];
  assert.deepEqual(check(f, files()).problems, []);
  f.screens.home.hotspots[1].haptic = 'buzz:0';
  assert.match(check(f, files()).problems.join('\n'), /unknown haptic "buzz:0"/);
});

test('a JSON file that is not a Lottie is a problem', () => {
  assert.match(check(copy(), files({ json: () => ({}) })).problems.join('\n'), /not a Lottie animation/);
});

test('haptic names match the Android player', () => {
  const java = readFileSync(join(SKILL, 'shell/src/com/hagent/built/MainActivity.java'), 'utf8');
  const names = map => [...java.matchAll(new RegExp(`${map}\\.put\\("([a-z_]+)"`, 'g'))].map(m => m[1]);
  assert.deepEqual([...new Set([...names('PREDEFINED'), ...names('VIEW_FEEDBACK'), ...names('PRIMITIVES')])].sort(), [...HAPTICS].sort());
  assert.deepEqual(names('PRIMITIVES').sort(), [...PRIMITIVES].sort());
});

test('slugs make valid package names', () => {
  assert.equal(slugOf('Hagent Demo'), 'hagentdemo');
  assert.equal(slugOf('3 Step Paywall!'), 'p3steppaywall');
  assert.equal(slugOf('Thử nghiệm Đăng ký'), 'thunghiemdangky');
  assert.match(slugOf('テスト'), /^p[0-9a-f]{6}$/);
  assert.notEqual(slugOf('テスト'), slugOf('試験'));
});
