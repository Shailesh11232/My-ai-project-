// Code-composed soundtrack: emotional piano (sad -> hopeful), soft strings pad,
// plus SFX: "poof" for each gray moment and sparkle chimes at the ending.
import { writeFileSync } from "node:fs";
const SR = 48000;
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

// sections = [{ at: 0, mood: "tense" }, { at: 40, mood: "sad" }, { at: 200, mood: "hope" }] (moods: tense, sad, calm, hope);
// without sections the score is sad until hopefulAt, then hopeful. Doomsday SFX: sirens / rumbles = [{ t, d }],
// booms / whooshes = [t], ticks = [{ from, to, every }] (clock ticking).
export function makeSoundtrack(path, total, { hopefulAt, poofs = [], sparkles = [], bar: barLen = 3.2, sections = null,
  sirens = [], rumbles = [], booms = [], whooshes = [], ticks = [], sfx = [] }) {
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
  const SECS = sections ? [...sections].sort((a, b) => a.at - b.at) : [{ at: 0, mood: "sad" }, { at: hopefulAt, mood: "hope" }];
  const moodAt = (t) => { let m = SECS[0].mood; for (const s of SECS) if (t >= s.at) m = s.mood; return m; };
  const tenseCh = [[50, 53, 57], [46, 50, 53], [50, 53, 57], [49, 52, 57]];   // Dm Bb Dm A
  // tense: pulsing low pluck on every eighth note + a high, lonely piano note
  const pluck = (m, t0, vel) => { const f = hz(m), st = Math.floor(t0 * SR), len = Math.floor(0.45 * SR); let lp = 0;
    for (let j = 0; j < len; j++) { const t = j / SR, saw = ((f * t) % 1) * 2 - 1; lp += 0.06 * (saw - lp); const v = lp * Math.exp(-t * 7) * Math.min(1, t * 300) * 0.5 * vel; add(st + j, v, v); } };
  for (let t = 0.3, k = 0; t < total - 1; t += bar, k++) {
    const mood = moodAt(t);
    if (mood === "tense") {
      const ch = tenseCh[k % 4];
      for (let i = 0; i < 8; i++) pluck(ch[0] - 24 + (i % 4 === 3 ? 12 : 0), t + i * bar / 8, i % 2 ? 0.7 : 1);
      if (k % 2 === 0) piano(ch[2] + 12, t + bar * 0.5, 0.35, 0.3);
      continue;
    }
    const h = mood === "hope", calm = mood === "calm", ch = (h ? hope : sad)[k % 4];
    if (calm) { piano(ch[0] - 12, t, 0.6, -0.2); [0, 1, 2, 1].forEach((ai, i) => piano(ch[ai], t + i * bar / 4, 0.3, 0.1)); continue; }
    piano(ch[0] - 12, t, 0.9, -0.2);
    const arp = [0, 1, 2, 1, h ? 3 % ch.length : 2, 1, 2, 1];
    arp.forEach((ai, i) => piano(ch[ai % ch.length] + (h && i >= 4 ? 12 : 0), t + i * (bar / 8), 0.42 + (i === 0 ? 0.2 : 0), i % 2 ? 0.25 : -0.1));
    // sparse melody on top
    const mel = h ? [ch[2] + 12, ch[1] + 12, ch[0] + 24] : [ch[1] + 12, ch[0] + 12];
    mel.forEach((m, i) => piano(m, t + 0.05 + i * (bar / mel.length), h ? 0.55 : 0.4, 0.15));
  }
  // strings pad (detuned saw-ish, slow swell), louder in hopeful part
  const padNotes = (t) => { const k = ((Math.floor((t - 0.3) / bar) % 4) + 4) % 4, m = moodAt(t); return m === "tense" ? tenseCh[k].map((n) => n - 12) : (m === "hope" ? hope : sad)[k]; };
  let lp = 0, lp2 = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR, ch = padNotes(t); let s = 0;
    for (const m of ch) { const f = hz(m); for (const d of [0.997, 1.003]) s += ((f * d * t) % 1) * 2 - 1; }
    lp += 0.02 * (s - lp); lp2 += 0.02 * (lp - lp2);
    const g = 0.012 * Math.min(1, t / 4) * ({ hope: 1.8, tense: 1.5, calm: 0.8 }[moodAt(t)] || 1);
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
  const gain = 0.9 / peak;
  // ---- doomsday SFX, added after the music is levelled so a loud boom doesn't make the music quieter ----
  const sx = (i, l, r) => { if (i >= 0 && i < N) { L[i] += l / gain; R[i] += r / gain; } };   // levels are relative to full scale
  let ns = 7; const noise = () => ((ns = (ns * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
  for (const s of sirens) {   // two-tone wail, like a town siren
    const t0 = s.t ?? s, d = s.d ?? 6, st = Math.floor(t0 * SR); let ph = 0;
    for (let j = 0; j < d * SR; j++) { const t = j / SR, f = 760 + 340 * Math.sin(2 * Math.PI * t / 2.6 - Math.PI / 2); ph += f / SR;
      const env = Math.min(1, t / 0.8) * Math.min(1, (d - t) / 1.2), v = 0.16 * env * (Math.sin(2 * Math.PI * ph) + 0.3 * Math.sin(4 * Math.PI * ph));
      sx(st + j, v * 0.8, v); }
  }
  for (const s of rumbles) {   // low earth rumble
    const t0 = s.t ?? s, d = s.d ?? 4, st = Math.floor(t0 * SR); let b = 0, b2 = 0;
    for (let j = 0; j < d * SR; j++) { const t = j / SR; b += 0.004 * (noise() - b); b2 += 0.01 * (b - b2);
      const env = Math.min(1, t / 0.6) * Math.min(1, (d - t) / 1.0), v = env * (b2 * 9 + 0.12 * Math.sin(2 * Math.PI * 38 * t) * (0.6 + 0.4 * Math.sin(t * 7)));
      sx(st + j, v, v); }
  }
  for (const t0 of booms) {   // big impact
    const st = Math.floor(t0 * SR); let a = 0;
    for (let j = 0; j < 3.5 * SR; j++) { const t = j / SR; a += (0.05 + 0.4 * Math.exp(-t * 3)) * (noise() - a);
      const v = 0.9 * a * Math.exp(-t * 1.6) * Math.min(1, t * 200) + 0.7 * Math.sin(2 * Math.PI * (30 + 60 * Math.exp(-t * 4)) * t) * Math.exp(-t * 1.2);
      sx(st + j, v, v); }
  }
  for (const t0 of whooshes) {   // rising rush of air (meteor passing)
    const d = 2.6, st = Math.floor((t0 - d * 0.8) * SR); let a = 0;
    for (let j = 0; j < d * SR; j++) { const t = j / SR, k = t / d; a += (0.02 + 0.5 * k * k) * (noise() - a);
      const v = 0.5 * a * Math.sin(Math.PI * Math.min(1, k * 1.15)) ** 2; sx(st + j, v * (1 - k * 0.6), v * (0.4 + k * 0.6)); }
  }
  for (const { from, to, every = 1 } of ticks) for (let t0 = from; t0 < to; t0 += every) {   // clock tick-tock
    const st = Math.floor(t0 * SR), f = Math.round((t0 - from) / every) % 2 ? 2400 : 3100;
    for (let j = 0; j < 0.05 * SR; j++) { const t = j / SR, v = 0.22 * Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 120); sx(st + j, v, v); }
  }

  // story SFX (all synthesized here, no samples): whistle / drum / door / heartbeat / whoosh
  for (const { t: t0, kind } of sfx) {
    const st = Math.floor(t0 * SR);
    if (kind === "whistle") { let ph = 0; for (let j = 0; j < 0.55 * SR; j++) { const t = j / SR;
      const f = 2100 + 500 * Math.sin(2 * Math.PI * 9 * t) + 300 * Math.min(1, t * 6); ph += f / SR;
      const v = 0.14 * Math.sin(2 * Math.PI * ph) * Math.min(1, t * 30) * Math.exp(-t * 2.2); sx(st + j, v, v); } }
    else if (kind === "drum") { for (let j = 0; j < 0.8 * SR; j++) { const t = j / SR;
      const v = 0.55 * Math.sin(2 * Math.PI * (120 - 55 * Math.min(1, t * 5)) * t) * Math.exp(-t * 7)
        + 0.18 * noise() * Math.exp(-t * 22); sx(st + j, v, v); } }
    else if (kind === "door") { let a = 0; for (let j = 0; j < 1.0 * SR; j++) { const t = j / SR;
      a += 0.02 * (noise() - a);
      const creak = t < 0.55 ? 0.07 * Math.sin(2 * Math.PI * (320 + 260 * t) * t) * Math.sin(Math.PI * t / 0.55) : 0;
      const slam = t >= 0.55 ? 0.6 * Math.sin(2 * Math.PI * 65 * (t - 0.55)) * Math.exp(-(t - 0.55) * 11) + 2.2 * a * Math.exp(-(t - 0.55) * 14) : 0;
      sx(st + j, creak + slam, creak + slam); } }
    else if (kind === "heartbeat") { for (const off of [0, 0.32, 0.95, 1.27]) { const s0 = st + Math.floor(off * SR);
      for (let j = 0; j < 0.22 * SR; j++) { const t = j / SR;
        const v = 0.5 * Math.sin(2 * Math.PI * 58 * t) * Math.exp(-t * 16); sx(s0 + j, v, v); } } }
    else if (kind === "whoosh") { let a = 0; const d = 1.1;
      for (let j = 0; j < d * SR; j++) { const t = j / SR, k = t / d; a += (0.02 + 0.45 * k * k) * (noise() - a);
        const v = 0.42 * a * Math.sin(Math.PI * k) ** 2; sx(st + j, v * (1 - k * 0.5), v * (0.5 + k * 0.5)); } }
  }

  // story SFX (all synthesized here, no samples): whistle / drum / door / heartbeat / whoosh
  for (const { t: t0, kind } of sfx) {
    const st = Math.floor(t0 * SR);
    if (kind === "whistle") { let ph = 0; for (let j = 0; j < 0.55 * SR; j++) { const t = j / SR;
      const f = 2100 + 500 * Math.sin(2 * Math.PI * 9 * t) + 300 * Math.min(1, t * 6); ph += f / SR;
      const v = 0.14 * Math.sin(2 * Math.PI * ph) * Math.min(1, t * 30) * Math.exp(-t * 2.2); sx(st + j, v, v); } }
    else if (kind === "drum") { for (let j = 0; j < 0.8 * SR; j++) { const t = j / SR;
      const v = 0.55 * Math.sin(2 * Math.PI * (120 - 55 * Math.min(1, t * 5)) * t) * Math.exp(-t * 7)
        + 0.18 * noise() * Math.exp(-t * 22); sx(st + j, v, v); } }
    else if (kind === "door") { let a = 0; for (let j = 0; j < 1.0 * SR; j++) { const t = j / SR;
      a += 0.02 * (noise() - a);
      const creak = t < 0.55 ? 0.07 * Math.sin(2 * Math.PI * (320 + 260 * t) * t) * Math.sin(Math.PI * t / 0.55) : 0;
      const slam = t >= 0.55 ? 0.6 * Math.sin(2 * Math.PI * 65 * (t - 0.55)) * Math.exp(-(t - 0.55) * 11) + 2.2 * a * Math.exp(-(t - 0.55) * 14) : 0;
      sx(st + j, creak + slam, creak + slam); } }
    else if (kind === "heartbeat") { for (const off of [0, 0.32, 0.95, 1.27]) { const s0 = st + Math.floor(off * SR);
      for (let j = 0; j < 0.22 * SR; j++) { const t = j / SR;
        const v = 0.5 * Math.sin(2 * Math.PI * 58 * t) * Math.exp(-t * 16); sx(s0 + j, v, v); } } }
    else if (kind === "whoosh") { let a = 0; const d = 1.1;
      for (let j = 0; j < d * SR; j++) { const t = j / SR, k = t / d; a += (0.02 + 0.45 * k * k) * (noise() - a);
        const v = 0.42 * a * Math.sin(Math.PI * k) ** 2; sx(st + j, v * (1 - k * 0.5), v * (0.5 + k * 0.5)); } }
  }
  const buf = Buffer.alloc(44 + N * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) { const t = i / SR, f = Math.min(1, t / 0.5) * Math.min(1, (total - t) / 2.5);
    buf.writeInt16LE(Math.round(Math.tanh(L[i] * gain) * f * 32000), 44 + i * 4); buf.writeInt16LE(Math.round(Math.tanh(R[i] * gain) * f * 32000), 46 + i * 4); }
  writeFileSync(path, buf);
}
