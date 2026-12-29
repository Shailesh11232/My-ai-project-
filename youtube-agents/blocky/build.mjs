// Builds an "In this town" short: voice lines -> timeline/captions -> soundtrack -> 3D render -> MP4.
// Usage: node build.mjs                    full render
//        node build.mjs --stills 3 10 22   stills at those seconds (work/still_*.jpg)
//        node build.mjs --shots            one still in the middle of every shot
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync, existsSync, mkdirSync, rmSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { makeSoundtrack } from "./audio.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const storyName = process.env.STORY || "gray_promises";
const { STORY } = await import(pathToFileURL(join(here, "stories", storyName + ".mjs")).href);
const work = join(here, "work", STORY.name);
mkdirSync(work, { recursive: true });
// shots.js + cues.js live in work/<name>/ so builds of different stories can run at the same time.
// STORY.shotsFile = "<other story>" reuses another story's choreography (e.g. a Short cut from a long video).
writeFileSync(join(work, "shots.js"), readFileSync(join(here, "stories", (STORY.shotsFile || storyName) + ".shots.js"), "utf8"));
// STORY.format = "landscape": 1920x1080 for long YouTube videos (default: vertical 1080x1920 Short)
const LAND = STORY.format === "landscape", WIN = LAND ? "1920,1080" : "1080,1920";
// Timing: the voice starts almost at once, short pauses between lines and a short end card keep viewers watching
// (analytics: people swipe away in the first seconds). A story can override with STORY.timing = { lead, gap, tail }.
const TIMING = { lead: 0.05, gap: 0.12, tail: 2.1, ...(STORY.timing || {}) }; // 2 s end card (freeze + FOLLOW)
const FPS = STORY.fps || 30, PITCH = 1.25, SAPI_SCALE = 16000 / 44100, LEAD = TIMING.lead, GAP = TIMING.gap, TAIL = TIMING.tail;
const run = (cmd, args) => {
  try { return execFileSync(cmd, args, { stdio: ["ignore", "pipe", "pipe"] }).toString(); }
  catch (e) {   // say which command failed and why, not a dump of the output bytes
    const why = (e.stderr?.toString() || e.stdout?.toString() || e.message || "").trim().split("\n").slice(-5).join("\n");
    console.error(`Command failed: ${cmd} ${args.slice(0, 3).join(" ")} ...\n${why}`);
    process.exit(1);
  }
};
const dur = (f) => Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]));

// ---- 1. voice per line (cached by text) ----
// STORY.voice = { engine: "edge", name: "hi-IN-SwaraNeural", rate: "+0%", pitch: "+0Hz" } uses neural TTS
// (any language edge-tts supports); otherwise the built-in Windows voice (English).
// A line may override it: { shot, text, voice: { name: "hi-IN-MadhurNeural", pitch: "+20Hz" } } (merged over STORY.voice),
// e.g. a different voice per character in dialogue.
// VOICE_RATE (video.voice_rate in channel.yaml, set by the Python agent) overrides every story's own speed
const RATE = process.env.VOICE_RATE ? { rate: process.env.VOICE_RATE } : {};
const lines = STORY.lines.map((ln, i) => {
  const VOICE0 = ln.voice ? { ...(STORY.voice || { engine: "edge" }), ...ln.voice } : STORY.voice || null;
  const VOICE = VOICE0?.engine === "edge" ? { ...VOICE0, ...RATE } : VOICE0, EDGE = VOICE?.engine === "edge";
  const rawWav = join(work, EDGE ? `l${i}_raw.mp3` : `l${i}_raw.wav`), wav = join(work, `l${i}.wav`), txtF = join(work, `l${i}.txt`);
  const key = (EDGE ? `${JSON.stringify(VOICE)}\n${ln.text}` : ln.text) + (ln.fx ? `\nfx:${ln.fx}` : "");
  // ln.fx = "radio": a radio / loudspeaker announcement (thin, band-limited voice); "villain": deep, booming echo
  const FX = ln.fx === "radio" ? "highpass=f=380,lowpass=f=3200,acrusher=bits=10:mix=0.25,volume=1.4,"
    : ln.fx === "villain" ? "aecho=0.8:0.55:45|95:0.35|0.22,bass=g=6:f=120," : "";
  if (!existsSync(wav) || !existsSync(txtF) || readFileSync(txtF, "utf8") !== key) {
    if (EDGE) {
      run(process.platform === "win32" ? "py" : "python3", [join(here, "voice_edge.py"), ln.text, rawWav, VOICE.name, VOICE.rate || "+0%", VOICE.pitch || "+0Hz"]);
      run("ffmpeg", ["-v", "error", "-y", "-i", rawWav, "-af", `aresample=48000,${FX}highpass=f=90,acompressor=threshold=0.12:ratio=3,loudnorm=I=-16`, "-ar", "48000", wav]);
    } else {
      run("powershell", ["-NoProfile", "-File", join(here, "voice.ps1"), "-Text", ln.text, "-Out", rawWav, "-Rate", "0"]);
      run("ffmpeg", ["-v", "error", "-y", "-i", rawWav, "-af", `asetrate=44100*${PITCH},aresample=48000,highpass=f=110,acompressor=threshold=0.12:ratio=3,loudnorm=I=-16`, "-ar", "48000", wav]);
    }
    writeFileSync(txtF, key);
  }
  const raw = JSON.parse(readFileSync(rawWav.replace(/\.(wav|mp3)$/, ".json"), "utf8").replace(/^\uFEFF/, ""));
  const ws = (Array.isArray(raw) ? raw : [raw]).sort((a, b) => a.t - b.t);
  const tokens = ln.text.split(/\s+/);
  const scale = EDGE ? 1 : SAPI_SCALE / PITCH;
  const words = ws.map((w, k) => ({ w: tokens.length === ws.length ? tokens[k] : w.w, t: w.t * scale }));
  if (tokens.length !== ws.length) console.warn(`line ${i}: ${tokens.length} tokens vs ${ws.length} word timings (captions lose punctuation)`);
  return { ...ln, i, wav, d: dur(wav), words };
});

// ---- 2. timeline ----
let t = LEAD;
for (const ln of lines) { t += ln.pause || 0; ln.start = t; t += ln.d + GAP; }   // ln.pause = extra silence before a line (drama)
const TOTAL = +(t - GAP + TAIL).toFixed(2);
const shots = lines.map((ln, k) => ({
  id: ln.shot, line: k, start: k === 0 ? 0 : ln.start - 0.25, end: k === lines.length - 1 ? TOTAL : lines[k + 1].start - 0.25,
  lineStart: ln.start, lineEnd: ln.start + ln.d,
  words: ln.words.map((w) => ({ w: w.w, t: +(ln.start + w.t).toFixed(3) })),
}));
// captions: chunks of <=3 words, break after punctuation. A line's `who` (speaker) is shown above its captions.
const chunks = [];
for (const s of shots) {
  let cur = [];
  const who = lines[s.line].who || null;
  const flush = (end) => { if (cur.length) chunks.push({ words: cur, start: cur[0].t, end, ...(who ? { who } : {}) }); cur = []; };
  s.words.forEach((w, k) => {
    cur.push(w);
    const next = s.words[k + 1];
    if (cur.length === 3 || /[,.!?।]$/.test(w.w) || !next) flush(next ? next.t : s.lineEnd + 0.35);
  });
}
const SND = STORY.sound(shots), { poofs = [], sparkles = [], hopefulAt = TOTAL } = SND;
const sparkleAt = sparkles[0] ?? null;
writeFileSync(join(work, "cues.js"), `window.CUES=${JSON.stringify({ total: TOTAL, shots, chunks, poofs, sparkleAt, endCard: STORY.endCard, landscape: LAND, cast: STORY.cast || null, visual: STORY.visual || null })};`);
// SFX cues from the words themselves (synthesized in audio.mjs, no copyrighted audio):
// whistle/drum/door/heartbeat/whoosh on matching lines + drum hit on hook + whoosh into the twist.
const SFX_WORDS = [[/सीटी|whistle/i, "whistle"], [/ढोल|नगाड़ा|drum/i, "drum"], [/दरवाज़ा|दरवाजा|door|gate/i, "door"],
  [/धड़कन|दिल|heartbeat|heart/i, "heartbeat"], [/हवा|तूफ़ान|तूफान|wind|storm/i, "whoosh"]];
const sfx = [{ t: 0.08, kind: "drum" }];
lines.forEach((ln) => { for (const [re, kind] of SFX_WORDS) if (re.test(ln.text)) { sfx.push({ t: ln.start + 0.25, kind }); break; } });
if (lines.length > 4) sfx.push({ t: lines[Math.floor(lines.length * 0.7)].start - 0.15, kind: "whoosh" });
console.log(`timeline: ${TOTAL}s, ${shots.length} shots, ${chunks.length} caption chunks`);

// ---- 3. browser(s) ----
// GPU=0 forces CPU (SwiftShader); WORKERS=n runs n headless browsers in parallel.
// THREE_DIR = folder of the npm package three@0.160.0 (e.g. node_modules/three) loads three.js from disk instead of the CDN.
const THREE_Q = process.env.THREE_DIR ? "&three=" + encodeURIComponent(pathToFileURL(process.env.THREE_DIR).href.replace(/\/?$/, "/")) : "";
const GPU = process.env.GPU !== "0", WORKERS = Number(process.env.WORKERS || (GPU ? 3 : 6));
const BROWSERS = [process.env.CHROME || "", "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function launch() {
  // port 0: Chrome picks a free port and writes it to DevToolsActivePort (random ports could collide between
  // parallel workers or builds, and then two builds would drive the same page)
  const profile = mkdtempSync(join(tmpdir(), "town-")), portFile = join(profile, "DevToolsActivePort");
  const gl = GPU ? ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-webgl"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
  const proc = spawn(BROWSERS.find(existsSync), ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
    "--no-first-run", ...(process.platform === "win32" ? [] : ["--no-sandbox"]), ...gl, "--allow-file-access-from-files", `--window-size=${WIN}`, pathToFileURL(join(here, "scene.html")).href + "?run=" + encodeURIComponent(`work/${STORY.name}`) + THREE_Q], { stdio: "ignore" });
  let target;
  for (let i = 0; i < 60 && !target; i++) {
    await sleep(300);
    try { const port = readFileSync(portFile, "utf8").split("\n")[0].trim(); target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === "page"); } catch {}
  }
  if (!target) { console.error("browser did not start"); proc.kill(); process.exit(1); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0; const pending = new Map();
  ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
  const evalJS = (expression) => new Promise((res, rej) => { const i = ++id; pending.set(i, (m) => m.error || m.result.exceptionDetails ? rej(new Error(JSON.stringify(m.error || m.result.exceptionDetails))) : res(m.result.result.value)); ws.send(JSON.stringify({ id: i, method: "Runtime.evaluate", params: { expression, returnByValue: true, awaitPromise: true } })); });
  let ok = false;
  for (let i = 0; i < 150 && !(ok = await evalJS("window.ready === true").catch(() => false)); i++) await sleep(200);
  if (!ok) { console.error("scene failed to load:", await evalJS("window.loadError||''").catch((e) => e.message)); proc.kill(); process.exit(1); }
  return { evalJS, frame: async (tt) => Buffer.from((await evalJS(`renderFrame(${tt})`)).split(",")[1], "base64"), done: () => { ws.close(); proc.kill(); } };
}

const args = process.argv.slice(2);
if (args[0] === "--stills" || args[0] === "--shots" || args[0] === "--bench" || args[0] === "--eval") {
  const B = await launch();
  if (args[0] === "--eval") { await B.frame(Number(args[1])); console.log(await B.evalJS(args[2])); B.done(); process.exit(0); }
  if (args[0] === "--bench") {
    console.log("GPU:", await B.evalJS("(()=>{const g=document.createElement('canvas').getContext('webgl2');const e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'?'})()"));
    await B.frame(1); const t1 = Date.now(); for (let i = 0; i < 20; i++) await B.frame(5 + i / FPS);
    console.log("per frame:", ((Date.now() - t1) / 20).toFixed(0), "ms"); B.done(); process.exit(0);
  }
  // --shots: work/<name>/shot_NN_<id>.jpg (old shot_* files removed first); --stills: work/<name>/still_<t>.jpg
  const SH = args[0] === "--shots";
  if (SH) for (const f of readdirSync(work)) if (/^shot_\d+_.*\.jpg$/.test(f)) rmSync(join(work, f));
  const times = SH ? shots.map((s) => +(((s.start + s.end) / 2).toFixed(2))) : args.slice(1).map(Number);
  for (const [k, tt] of times.entries()) {
    const f = SH ? `shot_${String(k).padStart(2, "0")}_${shots[k].id}.jpg` : `still_${tt}.jpg`;
    writeFileSync(join(work, f), await B.frame(tt)); console.log("still", tt, "->", join(work, f));
  }
  B.done(); process.exit(0);
}

// ---- 4. audio mix ----
const music = join(work, "music.wav");
makeSoundtrack(music, TOTAL, { ...SND, hopefulAt, poofs, sparkles, sfx, bar: STORY.music?.bar ?? 2.5, sections: STORY.music?.sections || SND.sections });
const vin = lines.flatMap((ln) => ["-i", ln.wav]);
const vf = lines.map((ln, k) => `[${k + 1}]adelay=${Math.round(ln.start * 1000)}|${Math.round(ln.start * 1000)}[v${k}]`).join(";");
const mix = join(work, "mix.wav");
run("ffmpeg", ["-v", "error", "-y", "-i", music, ...vin, "-filter_complex",
  `${vf};${lines.map((_, k) => `[v${k}]`).join("")}amix=inputs=${lines.length}:normalize=0,apad,asplit=2[vo][vsc];[0]volume=0.30[m0];[m0][vsc]sidechaincompress=threshold=0.02:ratio=8:attack=5:release=250[m];[m][vo]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11`, // music ducks under voice
  "-ar", "48000", mix]);

// ---- 5. render: WORKERS browsers write numbered JPEGs, then ffmpeg encodes ----
const outFile = join(here, STORY.out), framesDir = join(work, "frames");
rmSync(framesDir, { recursive: true, force: true }); mkdirSync(framesDir, { recursive: true });
const N = Math.round(FPS * TOTAL), t0 = Date.now();
let next = 0, doneCount = 0;
await Promise.all(Array.from({ length: WORKERS }, async () => {
  const B = await launch();
  while (next < N) {
    const i = next++;
    writeFileSync(join(framesDir, `${String(i).padStart(5, "0")}.jpg`), await B.frame(i / FPS));
    if (++doneCount % 150 === 0) console.log(`frame ${doneCount}/${N} (${((Date.now() - t0) / 60000).toFixed(1)} min)`);
  }
  B.done();
}));
console.log(`frames done in ${((Date.now() - t0) / 60000).toFixed(1)} min, encoding...`);
run("ffmpeg", ["-v", "error", "-y", "-framerate", `${FPS}`, "-i", join(framesDir, "%05d.jpg"), "-i", mix,
  "-vf", "eq=saturation=1.07:contrast=1.03", // cinematic colour grade (cheap, encode-time only)
  "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", outFile]);
rmSync(framesDir, { recursive: true, force: true });
console.log("Done:", outFile, TOTAL + "s", `total ${((Date.now() - t0) / 60000).toFixed(1)} min`);
