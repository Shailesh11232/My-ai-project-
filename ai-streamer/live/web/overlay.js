// Bittu Live overlay: draws a blocky 3D-style character, plays his voice,
// moves his mouth with the sound and shows karaoke-style subtitles.
"use strict";

const params = new URLSearchParams(location.search);
const clear = params.get("clear") === "1";          // ?clear=1 -> see-through background
if (clear) document.body.classList.add("clear");

const cv = document.getElementById("c");
const ctx = cv.getContext("2d");
const subBox = document.querySelector("#sub .box");
const fromEl = document.getElementById("from");
const statusEl = document.getElementById("status");
const startEl = document.getElementById("start");

let W = 0, H = 0, DPR = 1;
function resize() {
  DPR = window.devicePixelRatio || 1;
  W = innerWidth; H = innerHeight;
  cv.width = W * DPR; cv.height = H * DPR;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
addEventListener("resize", resize);
resize();

let accent = "#ffd60a", bg = "#160f4a", charName = "Bittu";
fetch("/settings.json").then(r => r.json()).then(s => {
  accent = s.accent || accent; bg = s.background || bg; charName = s.name || charName;
  document.documentElement.style.setProperty("--accent", accent);
  document.documentElement.style.setProperty("--bg", bg);
  document.getElementById("title").textContent = s.channel || "";
  document.getElementById("handle").textContent = s.handle || "";
}).catch(() => {});

// ---------- state ----------
const st = {
  mode: "idle",          // idle | thinking | talking
  level: 0,              // mouth opening 0..1
  blinkAt: performance.now() + 2500,
  lookX: 0, lookTarget: 0, lookAt: 0,
  words: [], weights: [], total: 1, shownIdx: -1,
  talkStart: 0, talkSeconds: 0,
  hideTimer: null,
};

// ---------- audio ----------
const audio = new Audio();
audio.preload = "auto";
let actx = null, analyser = null, buf = null, currentId = null;

function setupAudio() {
  if (actx) return;
  try {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    const src = actx.createMediaElementSource(audio);
    analyser = actx.createAnalyser();
    analyser.fftSize = 1024;
    buf = new Float32Array(analyser.fftSize);
    src.connect(analyser);
    analyser.connect(actx.destination);
  } catch (e) { console.warn("audio analyser off", e); }
}
setupAudio();
function needClick() { return actx && actx.state === "suspended"; }
if (needClick()) startEl.classList.add("show");
startEl.addEventListener("click", () => {
  if (actx) actx.resume();
  startEl.classList.remove("show");
});

function finish(id) {
  if (!id || id !== currentId) return;
  currentId = null;
  fetch("/done/" + id, { method: "POST" }).catch(() => {});
}
audio.addEventListener("ended", () => finish(currentId));
audio.addEventListener("error", () => finish(currentId));

// ---------- subtitles ----------
function setText(text) {
  st.words = text.split(/\s+/).filter(Boolean);
  st.weights = st.words.map(w => Math.max(2, w.length));
  st.total = st.weights.reduce((a, b) => a + b, 0) || 1;
  st.shownIdx = -1;
  // chunks of up to 7 words, also cut after a full stop
  st.chunks = [];
  let cur = [];
  st.words.forEach((w, i) => {
    cur.push(i);
    if (cur.length >= 7 || /[।.!?]$/.test(w)) { st.chunks.push(cur); cur = []; }
  });
  if (cur.length) st.chunks.push(cur);
}

function wordAt(progress) {
  let target = progress * st.total, run = 0;
  for (let i = 0; i < st.weights.length; i++) {
    run += st.weights[i];
    if (run >= target) return i;
  }
  return st.words.length - 1;
}

function drawSub(idx) {
  if (idx === st.shownIdx) return;
  st.shownIdx = idx;
  const chunk = st.chunks.find(c => c.includes(idx)) || st.chunks[0] || [];
  subBox.innerHTML = chunk.map(i =>
    `<span class="w${i <= idx ? " on" : ""}">${escapeHtml(st.words[i])}</span>`).join(" ");
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function showFrom(from) {
  clearTimeout(st.hideTimer);
  if (!from) { fromEl.classList.remove("show"); return; }
  fromEl.innerHTML = `<b>${escapeHtml(from.name)}:</b> ${escapeHtml(from.text)}`;
  fromEl.classList.add("show");
}

// ---------- events from streamer.py ----------
function connect() {
  const es = new EventSource("/events");
  es.onopen = () => { statusEl.textContent = ""; };
  es.onerror = () => { statusEl.textContent = "waiting for streamer.py…"; };
  es.onmessage = (m) => {
    const ev = JSON.parse(m.data);
    if (ev.type === "thinking") {
      st.mode = "thinking";
      showFrom(ev.from);
    } else if (ev.type === "say") {
      st.mode = "talking";
      showFrom(ev.from);
      setText(ev.text);
      drawSub(0);
      st.talkStart = performance.now();
      st.talkSeconds = ev.seconds || 3;
      currentId = ev.id;
      if (ev.audio) {
        if (actx && actx.state === "suspended") actx.resume();
        audio.src = ev.audio;
        audio.play().catch(() => {
          if (needClick()) startEl.classList.add("show");
          // no sound allowed yet: still finish on time so the stream keeps going
          const id = ev.id;
          setTimeout(() => finish(id), st.talkSeconds * 1000);
        });
      }
    } else if (ev.type === "idle") {
      st.mode = "idle";
      st.hideTimer = setTimeout(() => {
        fromEl.classList.remove("show");
        subBox.innerHTML = "";
      }, 1200);
    }
  };
}
connect();

// ---------- drawing helpers ----------
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (c) => Math.max(0, Math.min(255, Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

// A box seen a little from the right and above: front, top and side faces.
function cube(x, y, w, h, d, color) {
  const dx = d * 0.45, dy = d * 0.35;
  ctx.fillStyle = shade(color, 0.22);                 // top
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w + dx, y - dy); ctx.lineTo(x + dx, y - dy);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade(color, -0.28);                // side
  ctx.beginPath();
  ctx.moveTo(x + w, y); ctx.lineTo(x + w + dx, y - dy); ctx.lineTo(x + w + dx, y + h - dy); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = color;                              // front
  ctx.fillRect(x, y, w, h);
}

function rect(x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }

// ---------- background ----------
const blocks = Array.from({ length: 14 }, (_, i) => ({
  x: Math.random(), y: Math.random(), s: 0.6 + Math.random() * 1.4,
  sp: 0.2 + Math.random() * 0.5, c: ["#ffd60a", "#ff7a1a", "#3ddc97", "#4cc9f0", "#f15bb5"][i % 5],
}));

function drawBackground(t) {
  if (clear) { ctx.clearRect(0, 0, W, H); return; }
  const g = ctx.createRadialGradient(W / 2, H * 0.45, 10, W / 2, H * 0.45, Math.max(W, H) * 0.75);
  g.addColorStop(0, shade(bg, 0.25)); g.addColorStop(1, bg);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // soft turning light rays
  ctx.save();
  ctx.translate(W / 2, H * 0.45);
  ctx.rotate(t * 0.00005);
  ctx.fillStyle = "rgba(255,255,255,0.035)";
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.max(W, H), -80); ctx.lineTo(Math.max(W, H), 80); ctx.fill();
  }
  ctx.restore();
  // floating little blocks
  const u = Math.min(W, H) / 100;
  blocks.forEach(b => {
    const y = ((b.y - t * 0.00002 * b.sp) % 1 + 1) % 1;
    ctx.globalAlpha = 0.35;
    cube(b.x * W, y * H, 3 * u * b.s, 3 * u * b.s, 3 * u * b.s, b.c);
    ctx.globalAlpha = 1;
  });
  // ground
  const gy = H * 0.68;
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.beginPath(); ctx.ellipse(W / 2, gy + 4, Math.min(W, H) * 0.2, Math.min(W, H) * 0.035, 0, 0, Math.PI * 2); ctx.fill();
}

// ---------- the character ----------
function drawBittu(t) {
  const s = Math.min(W * 0.62, H * 0.48) / 100;     // pixels per unit, character is ~100 units tall
  const talking = st.mode === "talking";
  const bob = Math.sin(t / (talking ? 180 : 600)) * (talking ? 1.4 : 0.8);
  const tilt = talking ? Math.sin(t / 420) * 0.04 : Math.sin(t / 1500) * 0.015;
  const swing = talking ? Math.sin(t / 260) * 0.25 : Math.sin(t / 900) * 0.05;

  ctx.save();
  ctx.translate(W / 2, H * 0.68);
  ctx.scale(s, s);

  // legs
  cube(-13, -22, 12, 22, 12, "#2f5bd3");
  cube(1, -22, 12, 22, 12, "#2f5bd3");
  rect(-13, -4, 12, 4, "#3b2a20"); rect(1, -4, 12, 4, "#3b2a20");          // shoes

  ctx.translate(0, bob);
  // arms (behind/next to the body), swinging from the shoulder
  [[-24, -1], [16, 1]].forEach(([ax, dir]) => {
    ctx.save();
    ctx.translate(ax + 4, -50);
    ctx.rotate(swing * dir);
    cube(-4, 0, 8, 26, 10, "#ff7a1a");
    rect(-4, 22, 8, 6, "#f4bf8f");                                       // hand
    ctx.restore();
  });
  // body (shirt) with a small star badge
  cube(-16, -52, 32, 32, 15, "#ff7a1a");
  ctx.fillStyle = accent;
  star(0, -38, 6, 2.6);

  // head
  ctx.save();
  ctx.translate(0, -54);
  ctx.rotate(tilt);
  const hx = -19, hy = -38, hw = 38, hh = 36;
  cube(hx, hy, hw, hh, 20, "#f4bf8f");
  // hair
  cube(hx - 1, hy - 7, hw + 2, 9, 22, "#2b1a12");
  rect(hx - 1, hy + 2, 12, 5, "#2b1a12"); rect(hx + 16, hy + 2, 8, 3, "#2b1a12");
  rect(hx - 1, hy + 2, 3, 14, "#2b1a12");
  // eyes
  const now = performance.now();
  if (now > st.blinkAt + 140) st.blinkAt = now + 2200 + Math.random() * 3000;
  const blinking = now > st.blinkAt;
  if (now > st.lookAt) { st.lookTarget = (Math.random() - 0.5) * 2.4; st.lookAt = now + 1500 + Math.random() * 2500; }
  st.lookX += (st.lookTarget - st.lookX) * 0.08;
  const eyeY = hy + 13, eyeH = blinking ? 1.2 : 8;
  [[hx + 7], [hx + 23]].forEach(([ex]) => {
    rect(ex, eyeY + (8 - eyeH) / 2, 8, eyeH, "#ffffff");
    if (!blinking) rect(ex + 2 + st.lookX, eyeY + 2, 4, 5, "#1b1440");
    rect(ex - 1, eyeY - 4 - (talking ? st.level * 1.5 : 0), 10, 2, "#2b1a12");   // eyebrows
  });
  // cheeks
  ctx.fillStyle = "rgba(255,105,120,0.35)";
  ctx.fillRect(hx + 4, hy + 24, 6, 3); ctx.fillRect(hx + 28, hy + 24, 6, 3);
  // mouth: opens with the voice
  const open = 1.5 + st.level * 9;
  const mw = 10 + st.level * 3;
  rect(-mw / 2, hy + 25, mw, open, "#5a1020");
  if (open > 4) rect(-mw / 2 + 2, hy + 25 + open - 2.5, mw - 4, 2.5, "#ff6f8a");   // tongue
  if (!talking && st.level < 0.05) rect(-5, hy + 25, 10, 1.5, "#5a1020");          // little smile line
  // thinking dots
  if (st.mode === "thinking") {
    for (let i = 0; i < 3; i++) {
      const up = Math.max(0, Math.sin(t / 200 - i * 0.9)) * 3;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(hx + hw + 8 + i * 7, hy - 6 - up, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
  ctx.restore();

  // name tag under the feet
  const u = Math.min(W, H) / 100;
  ctx.font = `800 ${3.4 * u}px "Baloo 2", system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.fillStyle = accent;
  ctx.fillText(charName, W / 2, H * 0.68 + 6 * u);
}

function star(cx, cy, r, r2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r2 : r;
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath(); ctx.fill();
}

// ---------- main loop ----------
function frame(t) {
  // how loud is Bittu right now?
  let target = 0;
  if (st.mode === "talking") {
    let elapsed, duration;
    if (analyser && currentId && !audio.paused) {
      analyser.getFloatTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
      target = Math.min(1, Math.sqrt(sum / buf.length) * 6);
    } else {
      // no audio to measure: a natural-looking talking rhythm
      target = 0.35 + 0.35 * Math.sin(t / 70) * Math.sin(t / 190);
    }
    if (!audio.paused && isFinite(audio.duration) && audio.duration > 0) {
      elapsed = audio.currentTime; duration = audio.duration;
    } else {
      elapsed = (performance.now() - st.talkStart) / 1000; duration = st.talkSeconds;
    }
    drawSub(wordAt(Math.min(1, elapsed / Math.max(0.5, duration))));
  }
  st.level += (target - st.level) * (target > st.level ? 0.6 : 0.25);

  drawBackground(t);
  drawBittu(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
