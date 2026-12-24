// A fresh take, cut down to the word: silence off both ends, loudness brought close to the other clips, and its outline for the letters (as in scripts/clips.py and shape.py).
const RATE = 24000, HIGH = { tara: [150, 520], kabir: [75, 330] };
const rms = (x, a, b) => { let s = 0; for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / (b - a)); };
const pieces = (x, n) => Array.from({ length: Math.floor(x.length / n) }, (_, k) => rms(x, k * n, k * n + n));

// How high the voice is in one moment, 0 to 1 of the voice's range, or null where it has no tone.
function pitch(x, at, [lo, hi]) {
  const step = 3, sr = RATE / step, n = 320, from = Math.floor(sr / hi), to = Math.ceil(sr / lo), y = new Float64Array(n + to); let best = 0, lag = 0, own = 0, down = false;
  for (let i = 0; i < y.length; i++) y[i] = ((x[at + i * step] ?? 0) + (x[at + i * step + 1] ?? 0) + (x[at + i * step + 2] ?? 0)) / 3;
  for (let i = 0; i < n; i++) own += y[i] * y[i]; if (own < 1e-4) return null;
  for (let l = 1; l <= to; l++) { let s = 0, e = 0; for (let i = 0; i < n; i++) { s += y[i] * y[i + l]; e += y[i + l] * y[i + l]; } const c = s / Math.sqrt(own * e + 1e-9); down ||= c < .4; if (down && l >= from && c > best + .02) { best = c; lag = l; } }
  return best > .6 ? Math.min(1, Math.max(0, Math.log(sr / lag / lo) / Math.log(hi / lo))) : null;
}

export function take(wav, who, quiet = false) { // a whisper has no tone: its letters stay thin
  let p = 12; while (p + 8 < wav.length && wav.toString('latin1', p, p + 4) !== 'data') p += 8 + wav.readUInt32LE(p + 4);
  if (wav.readUInt32LE(24) !== RATE || p + 8 >= wav.length) return null;
  const n = Math.floor((wav.length - p - 8) / 2), all = Float64Array.from({ length: n }, (_, i) => wav.readInt16LE(p + 8 + i * 2) / 32768);
  const fine = pieces(all, 240), top = Math.max(...fine), on = fine.flatMap((r, i) => (r > top * .03 ? [i] : [])); if (!(top > .001)) return null;
  const x = all.slice(Math.max(0, on[0] * 240 - 480), Math.min(n, (on.at(-1) + 1) * 240 + 1920)), parts = pieces(x, 480), loudest = Math.max(...parts), heard = parts.filter((r) => r > loudest * .1);
  const db = 20 * Math.log10(Math.sqrt(heard.reduce((s, r) => s + r * r, 0) / heard.length)), gain = 10 ** ((-14 + (db + 13) * .4 - db) / 20), before = 1920, y = new Float64Array(before + x.length + 3600);
  x.forEach((v, i) => { y[before + i] = Math.tanh(v * gain / .95) * .95 * Math.min(1, (x.length - i) / 480); });
  const loud = pieces(y, 600).map((r) => Math.min(1, Math.max(0, (20 * Math.log10(r + 1e-6) + 38) / 30))), raw = loud.map((_, k) => pitch(y, k * 600, HIGH[who]));
  let last = raw.find((v) => v !== null) ?? .3;
  const high = raw.map((v) => (last = v ?? last)).map((_, k, a) => { const w = [-2, -1, 0, 1, 2].map((d) => a[Math.min(a.length - 1, Math.max(0, k + d))]); return w.reduce((s, v) => s + v, 0) / 5; });
  const out = Buffer.alloc(44 + y.length * 2); out.write('RIFF', 0); out.writeUInt32LE(36 + y.length * 2, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22); out.writeUInt32LE(RATE, 24); out.writeUInt32LE(RATE * 2, 28); out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(y.length * 2, 40);
  y.forEach((v, i) => out.writeInt16LE(Math.round(v * 32767), 44 + i * 2));
  const whole = (a, f = 99) => a.map((v) => Math.round(v * f));
  return { wav: out, seconds: x.length / RATE, shape: [whole(loud, quiet ? 45 : 99), whole(high)] };
}
