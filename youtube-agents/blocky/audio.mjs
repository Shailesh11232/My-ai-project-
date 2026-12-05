// Code-composed soundtrack: emotional piano (sad -> hopeful), soft strings pad,
// plus SFX: "poof" for each gray moment and sparkle chimes at the ending.
import { writeFileSync } from "node:fs";
const SR = 48000;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

export function makeSoundtrack(path, total, { hopefulAt, poofs = [], sparkles = [], bar: barLen = 3.2 }) {
  const N = Math.ceil(total * SR), L = new Float32Array(N), R = new Float32Array(N);
  let seed = 99; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
  const add = (i, l, r) => { if (i >= 0 && i < N) { L[i] += l; R[i] += r; } };

  const piano = (m, t0, vel = 1, pan = 0) => {
    const f = hz(m), st = Math.floor(t0 * SR), len = Math.floor(3.5 * SR);
    for (let j = 0; j < len; j++) {
      const t = j / SR; let s = 0;
      for (let h = 1; h <= 7; h++) s += Math.sin(2 * Math.PI * f * h * 1.0006 ** h * t) * Math.exp(-t * (0.9 + h * 0.55)) / h ** 1.6;
      s *= Math.min(1, t * 400) * 0.16 * vel;
      add(st + j, s * (1 - pan), s * (1 + pan));
    }
  };
  // progressions (MIDI chords) — Am F C G (sad), then F G C Am -> F G C (hopeful, brighter voicing)
  const sad = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
  const hope = [[53, 57, 60, 64], [55, 59, 62, 67], [48, 55, 60, 64], [57, 60, 64, 69]];
  const bar = barLen;   // seconds per chord: smaller = faster, more energy
  for (let t = 0.3, k = 0; t < total - 1; t += bar, k++) {
    const h = t >= hopefulAt, ch = (h ? hope : sad)[k % 4];
    piano(ch[0] - 12, t, 0.9, -0.2);
    const arp = [0, 1, 2, 1, h ? 3 % ch.length : 2, 1, 2, 1];
    arp.forEach((ai, i) => piano(ch[ai % ch.length] + (h && i >= 4 ? 12 : 0), t + i * (bar / 8), 0.42 + (i === 0 ? 0.2 : 0), i % 2 ? 0.25 : -0.1));
    // sparse melody on top
    const mel = h ? [ch[2] + 12, ch[1] + 12, ch[0] + 24] : [ch[1] + 12, ch[0] + 12];
    mel.forEach((m, i) => piano(m, t + 0.05 + i * (bar / mel.length), h ? 0.55 : 0.4, 0.15));
  }
  // strings pad (detuned saw-ish, slow swell), louder in hopeful part
  const padNotes = (t) => { const k = Math.floor((t - 0.3) / bar), h = t >= hopefulAt; return ((h ? hope : sad)[((k % 4) + 4) % 4]); };
  let lp = 0, lp2 = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR, ch = padNotes(t); let s = 0;
    for (const m of ch) { const f = hz(m); for (const d of [0.997, 1.003]) s += ((f * d * t) % 1) * 2 - 1; }
    lp += 0.02 * (s - lp); lp2 += 0.02 * (lp - lp2);
    const g = 0.012 * Math.min(1, t / 4) * (t >= hopefulAt ? 1.8 : 1);
    add(i, lp2 * g, lp2 * g);
  }
  // poof: soft noise burst + low thump
  for (const t0 of poofs) {
    const st = Math.floor(t0 * SR); let a = 0;
    for (let j = 0; j < 0.7 * SR; j++) { const t = j / SR, n = rnd(); a += (0.08 + 0.3 * Math.exp(-t * 6)) * (n - a);
      const v = a * 0.9 * Math.exp(-t * 5) * Math.min(1, t * 80) + 0.4 * Math.sin(2 * Math.PI * (90 - 40 * t) * t) * Math.exp(-t * 9); add(st + j, v, v); }
  }
  // sparkle chimes rising
  for (const sparkleAt of sparkles) [84, 88, 91, 96, 100, 103].forEach((m, i) => {
    const st = Math.floor((sparkleAt + i * 0.13) * SR), f = hz(m);
    for (let j = 0; j < 2.5 * SR; j++) { const t = j / SR, v = 0.12 * (Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(2 * Math.PI * f * 2.7 * t)) * Math.exp(-t * 2.4); add(st + j, v * (i % 2 ? 0.6 : 1.2), v * (i % 2 ? 1.2 : 0.6)); }
  });

  // reverb
  const reverb = (x, off) => {
    const out = new Float32Array(N);
    for (const d0 of [1557, 1617, 1491, 1422]) { const d = d0 * 2 + off, buf = new Float32Array(d); let idx = 0, l = 0;
      for (let i = 0; i < N; i++) { const y = buf[idx]; l = y * 0.6 + l * 0.4; buf[idx] = x[i] + l * 0.84; out[i] += y * 0.25; idx = (idx + 1) % d; } }
    for (const d0 of [556, 441]) { const d = d0 * 2 + off, buf = new Float32Array(d); let idx = 0;
      for (let i = 0; i < N; i++) { const b = buf[idx], y = -out[i] + b; buf[idx] = out[i] + b * 0.5; out[i] = y; idx = (idx + 1) % d; } }
    return out;
  };
  const rl = reverb(L, 0), rr = reverb(R, 23); let peak = 1e-9;
  for (let i = 0; i < N; i++) { L[i] = L[i] * 0.7 + rl[i] * 0.45; R[i] = R[i] * 0.7 + rr[i] * 0.45; peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
  const buf = Buffer.alloc(44 + N * 4), gain = 0.9 / peak;
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) { const t = i / SR, f = Math.min(1, t / 0.5) * Math.min(1, (total - t) / 2.5);
    buf.writeInt16LE(Math.round(Math.tanh(L[i] * gain) * f * 32000), 44 + i * 4); buf.writeInt16LE(Math.round(Math.tanh(R[i] * gain) * f * 32000), 46 + i * 4); }
  writeFileSync(path, buf);
}
