// Writes the default UI sounds into shell/assets/sounds as small mono WAVs.
// They are synthesized here, so they carry no license. Run again only to change them.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 44100;
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'shell', 'assets', 'sounds');

// A note: sine from f0 sliding to f1, with a fast attack and an exponential decay.
function tone(ms, f0, f1 = f0, decay = 8, gain = 0.5) {
  const n = Math.round((RATE * ms) / 1000), s = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, f = f0 + (f1 - f0) * t;
    phase += (2 * Math.PI * f) / RATE;
    s[i] = Math.sin(phase) * Math.min(1, i / (RATE * 0.002)) * Math.exp(-decay * t) * gain;
  }
  return s;
}

function noise(ms, gain, shape) {
  const n = Math.round((RATE * ms) / 1000), s = new Float32Array(n);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, cut = 0.05 + 0.25 * Math.sin(Math.PI * t); // brighter in the middle: a swish
    lp += cut * ((Math.random() * 2 - 1) - lp);
    s[i] = lp * shape(t) * gain;
  }
  return s;
}

// Mixes parts that start at the given ms offsets.
function mix(...parts) {
  const len = Math.max(...parts.map(([at, s]) => Math.round((RATE * at) / 1000) + s.length)), m = new Float32Array(len);
  for (const [at, s] of parts) { const o = Math.round((RATE * at) / 1000); s.forEach((v, i) => (m[o + i] += v)); }
  return m;
}

function wav(name, s) {
  const b = Buffer.alloc(44 + s.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + s.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(s.length * 2, 40);
  s.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  writeFileSync(join(out, name + '.wav'), b);
}

mkdirSync(out, { recursive: true });
wav('tap', mix([0, tone(28, 2400, 1800, 14, 0.35)], [0, noise(12, 0.25, t => 1 - t)]));
wav('pop', tone(90, 900, 380, 6, 0.55));
wav('toggle', mix([0, tone(22, 1600, 1500, 10, 0.3)], [45, tone(22, 2100, 2000, 10, 0.3)]));
wav('success', mix([0, tone(160, 1046.5, 1046.5, 5, 0.3)], [90, tone(160, 1318.5, 1318.5, 5, 0.3)], [180, tone(380, 1568, 1568, 4, 0.32)]));
wav('error', mix([0, tone(140, 330, 320, 3, 0.4)], [150, tone(220, 247, 240, 4, 0.4)]));
wav('whoosh', noise(260, 0.9, t => Math.sin(Math.PI * t) ** 2));
wav('reward', mix([0, tone(120, 1568, 1568, 6, 0.22)], [60, tone(120, 2093, 2093, 6, 0.22)], [120, tone(420, 2637, 2637, 5, 0.24)], [120, noise(300, 0.08, t => 1 - t)]));
console.log('wrote', out);
