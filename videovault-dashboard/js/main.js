import { OfficeClock, istParts, clock12, hhmm, DAYS } from './clock.js';
import { dayPlan, statusOf, nextPublish } from './schedule.js';
import { TEAM } from './team.js';
import { el, day, renderChannels, chart, renderStrip, renderSlots, renderRuns } from './panels.js';

const $ = id => document.getElementById(id);
const clock = new OfficeClock(location.search, location.hash);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;   // starts paused; the play button turns motion on
let still = calm;
let data = null, office = null, open = null, opener = null, status = new Map(), jobs = [], jobsDay = -1, lastMin = -1, snap = true;

/* ---------- data ---------- */
async function load() {
  try {
    const r = await fetch('data/data.json', { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    const d = await r.json();
    if (JSON.stringify(d) === JSON.stringify(data)) return;
    data = d; jobsDay = -1; lastMin = -1;
    renderChannels(d); renderStrip(d.schedule); renderRuns(d);
    chart($('chartIg'), d.daily || [], 'instagram', 'var(--ig)', 'Instagram');
    chart($('chartYt'), d.daily || [], 'youtube', 'var(--yt)', 'YouTube');
    office?.setViews((d.daily || []).slice(-14).map(x => x.instagram || 0));
    const u = istParts(Date.parse(d.updatedAt));
    $('updated').textContent = `Numbers ${day(u.date)}, ${clock12(u.min)} IST tak ke hain. Source: ${d.source || 'data.json'}.`;
    tick();
  } catch (e) {
    console.error(e);
    if (!data) $('updated').textContent = 'data/data.json load nahi hui. Page ko local server se kholo aur JSON check karo.';
  }
}

/* ---------- bubbles ---------- */
const bubbles = new Map(TEAM.map(t => {
  const b = el('button', { type: 'button', class: 'bub', onclick: () => show(t.id, b) });
  $('bubbles').append(b);
  return [t.id, { b, key: '', w: 0, h: 0 }];
}));
const short = t => t.name.split(' ')[0] === 'Research' || t.name.includes('Agent') ? t.name.replace(' Agent', '') : t.name.replace(/ \(.*| Writer/, '');
function paintBubble(t, s) {
  const o = bubbles.get(t.id), key = s.state + s.label + s.progress + (o.say || '');
  if (o.key === key) return;
  o.key = key; o.b.className = 'bub ' + s.state; o.b.dataset.agent = t.id;
  if (o.say) { o.b.classList.add('say'); o.b.textContent = o.say; }
  else if (s.state === 'work') o.b.replaceChildren(el('i', {}, s.label), el('u', {}, s.hi), el('div', { class: 'bar', style: `--p:${s.progress}%` }, s.progress + '%'));
  else if (s.state === 'live') o.b.replaceChildren(el('i', {}, s.label + '!'), el('u', {}, s.hi));
  else o.b.textContent = s.state === 'sleep' ? `${short(t)} zzz` : short(t);
  o.b.setAttribute('aria-label', `${t.name}: ${s.label}${s.progress === null ? '' : `, ${s.progress}%`}`);
  o.w = o.b.offsetWidth; o.h = o.b.offsetHeight;
}
/** Someone speaks: their bubble shows the line for a moment. */
function say(id, text) {
  const o = bubbles.get(id), t = TEAM.find(x => x.id === id);
  clearTimeout(o.timer); o.say = text; paintBubble(t, status.get(id));
  o.timer = setTimeout(() => { o.say = ''; paintBubble(t, status.get(id)); if (office) office.dirty = true; }, 3000);
  if (office) office.dirty = true;
}
function placeBubbles(points) {
  const W = $('hero').clientWidth, done = [];
  points.sort((a, b) => b.y - a.y || a.x - b.x);
  for (const p of points) {
    const o = bubbles.get(p.id); o.b.style.visibility = p.off ? 'hidden' : ''; if (p.off) continue;
    const x = Math.max(5, Math.min(W - o.w - 5, p.x - o.w / 2));
    let y = p.y - o.h - 4;
    for (let again = 1; again;) {   // slide up until it touches nobody
      again = 0;
      for (const q of done) if (x < q.x + q.w + 3 && x + o.w + 3 > q.x && y < q.y + q.h + 6 && y + o.h + 6 > q.y) { y = q.y - o.h - 7; again = 1; }
    }
    done.push({ x, y, w: o.w, h: o.h });
    o.y = o.y === undefined || Math.abs(o.y - y) > 60 || still ? y : o.y + (y - o.y) * 0.18;
    o.b.style.transform = `translate(${x.toFixed(1)}px,${o.y.toFixed(1)}px)`;
  }
}

/* ---------- status card + team list ---------- */
const face = t => el('span', { class: 'face', style: `background:${t.look.top}`, 'aria-hidden': 'true' }, t.name[0]);
function show(id, from) {
  tour(false); open = id; opener = from || null; paintCard(); $('card').querySelector('.close').focus({ preventScroll: true });
  if (office) { layout(); look(id); office.greet(id); }
}
function hide() { open = null; $('card').hidden = true; opener?.focus({ preventScroll: true }); if (office) { layout(); look('all'); } }
function paintCard() {
  const t = TEAM.find(x => x.id === open), s = status.get(open);
  if (!t || !s) return;
  const min = istParts(clock.now()).min, had = $('card').contains(document.activeElement);
  $('card').replaceChildren(
    el('header', {}, face(t), el('div', {}, el('h3', { id: 'cardName' }, t.name), el('p', { class: 'soft' }, `${t.role} · ${t.roleHi}`))),
    el('button', { type: 'button', class: 'close', 'aria-label': 'Band karo', onclick: hide }, '×'),
    el('p', { class: 'now' }, `${s.label} · ${s.hi}`),
    ...(s.progress === null ? [] : [el('div', { class: 'meter' }, el('i', { style: `width:${s.progress}%` })), el('p', { class: 'soft' }, `${s.progress}%, ${clock12(s.job.to)} tak`)]),
    el('p', {}, t.does),
    el('ol', {}, ...jobs.filter(j => j.who === t.id).map(j => el('li', { class: j === s.job ? 'on' : j.to <= min ? 'past' : '' }, el('span', {}, clock12(j.from)), el('span', {}, j.label)))));
  $('card').hidden = false;
  if (had) $('card').querySelector('.close').focus({ preventScroll: true });
}
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (open) hide(); else if ($('hero').classList.contains('full')) full(false); });
const rows = new Map(TEAM.map(t => {
  const st = el('small', { class: 'st' }), b = el('button', { type: 'button', onclick: () => { $('hero').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); show(t.id, b); } },
    face(t), el('span', {}, el('b', {}, t.name), el('small', {}, `${t.role} · ${t.roleHi}`), st));
  $('team').append(el('li', {}, b));
  return [t.id, st];
}));

/* ---------- the clock drives everything ---------- */
function tick() {
  const now = istParts(clock.now());
  $('clock').textContent = clock12(now.min);
  $('date').textContent = `${DAYS[now.dow]}, ${day(now.date)} · IST${clock.demo ? ' (demo)' : ''}`;
  $('live').hidden = !clock.demo;
  if (!data) return;
  const n = nextPublish(data.schedule, now.min);
  if (n) {
    const s = Math.max(0, Math.ceil(n.inMin * 60)), z = x => String(x).padStart(2, '0');
    $('countdown').textContent = `${z(Math.floor(s / 3600))}:${z(Math.floor(s / 60) % 60)}:${z(s % 60)}`;
    $('nextWhat').textContent = `Next publish ${n.tomorrow ? 'kal ' : ''}${clock12(n.p)}`;
  }
  const min = Math.floor(now.min);
  if (min === lastMin && now.dow === jobsDay) return;
  lastMin = min;
  if (now.dow !== jobsDay) { jobs = dayPlan(data.schedule, now.dow); jobsDay = now.dow; }
  for (const t of TEAM) {
    const s = statusOf(t.id, jobs, now.min);
    status.set(t.id, s); paintBubble(t, s);
    rows.get(t.id).textContent = `${s.label}${s.progress === null || s.state === 'live' ? '' : ` ${s.progress}%`}${s.job || !s.next ? '' : `, agla kaam ${clock12(s.next.from)}`}`;
  }
  $('hand').style.left = now.min / 14.4 + '%';
  if (document.activeElement !== $('scrub')) $('scrub').value = min;
  $('scrub').setAttribute('aria-valuetext', clock12(min));
  renderSlots(data, now, clock.demo);
  if (office) { office.setLight(now.min); office.setStatus(status, n ? 'NEXT ' + hhmm(n.p) : '', snap); snap = false; document.documentElement.style.setProperty('--sea', office.seaHex); }
  if (open) paintCard();
}
$('scrub').addEventListener('input', e => { clock.setMinutes(+e.target.value); snap = true; lastMin = -1; tick(); });
$('live').addEventListener('click', () => { clock.live(); snap = true; lastMin = -1; $('scrub').blur(); tick(); });
addEventListener('hashchange', () => { if (/^#demo-/.test(location.hash)) { Object.assign(clock, new OfficeClock('', location.hash)); snap = true; lastMin = -1; tick(); } });

/* ---------- camera buttons ---------- */
const floorBtns = [...document.querySelectorAll('#tools [data-look]')];
function look(what) {
  office.look(what);
  $('hero').classList.toggle('near', what !== 'all');
  const f = typeof what === 'string' && what !== 'all' ? null : String(what);
  for (const b of floorBtns) b.setAttribute('aria-pressed', b.dataset.look === f);
}
function goTo(what) { if (open) { open = null; $('card').hidden = true; layout(); } look(what); }
for (const b of floorBtns) b.addEventListener('click', () => { if (!office) return; tour(false); goTo(b.dataset.look === 'all' ? 'all' : +b.dataset.look); });
let tourTimer = 0, stop = 0;
function tour(on) {
  if (!on && !tourTimer) return;
  clearInterval(tourTimer); tourTimer = 0; $('tour').setAttribute('aria-pressed', on);
  if (!on || !office) return;
  const busy = TEAM.filter(t => ['work', 'live'].includes(status.get(t.id)?.state)).map(t => t.id), stops = [0, 1, 2, 3, ...(busy.length ? busy : ['kuku', 'claude']), 'all'];
  const next = () => { const s = stops[stop++ % stops.length]; goTo(s); if (typeof s === 'string' && s !== 'all') office.greet(s); };
  stop = 0; next(); tourTimer = setInterval(next, 6000);
}
$('tour').addEventListener('click', () => { if (!tourTimer && still) motion(true); const on = !tourTimer; tour(on); if (!on && office) goTo('all'); });
function motion(on) { still = !on; office?.setStill(still); $('motion').setAttribute('aria-label', on ? 'Animation roko' : 'Animation chalao'); $('motion').classList.toggle('paused', !on); }
$('motion').addEventListener('click', () => { if (!still) tour(false); motion(still); });
function full(on) { $('hero').classList.toggle('full', on); document.documentElement.classList.toggle('lock', on); $('full').setAttribute('aria-pressed', on); $('full').setAttribute('aria-label', on ? 'Page par wapas' : 'Poori screen'); if (office) office.rig.free = on; if (on) scrollTo(0, 0); }
$('full').addEventListener('click', () => full(!$('hero').classList.contains('full')));
motion(!still);

/* ---------- 3D ---------- */
function layout() {
  const w = $('hero').clientWidth, h = $('hero').clientHeight, wide = w >= 960, card = open ? $('card') : null, L = Math.max(380, w * 0.31);
  office.resize(w, h, wide ? { left: L, right: w - 24, top: 34, bottom: h - 90 } : { left: 8, right: w - 8, top: $('lead').offsetHeight + 34, bottom: h - 96 },
    wide ? { left: L, right: w - (card ? 400 : 24), top: 70, bottom: h - 90 } : { left: 8, right: w - 8, top: 70, bottom: h - (card && w < 700 ? card.offsetHeight + 24 : 90) });
}
async function start3d() {
  try {
    const { Office } = await import('./office.js');
    office = new Office($('scene'), { still, onPick: id => show(id), onSay: say, onFloor: f => { tour(false); goTo(f); }, onUser: () => { tour(false); $('hint').hidden = true; } });
  } catch (e) {
    console.error(e);
    $('loading').textContent = 'Is phone par 3D office nahi chal raha. Team ka kaam neeche list mein hai.'; $('bubbles').hidden = true;
    return;
  }
  $('loading').remove();
  office.setStill(still); layout(); look('all'); new ResizeObserver(layout).observe($('hero'));
  document.fonts?.ready.then(() => { for (const o of bubbles.values()) { o.w = o.b.offsetWidth; o.h = o.b.offsetHeight; } layout(); });
  if (data) office.setViews((data.daily || []).slice(-14).map(x => x.instagram || 0));
  lastMin = -1; snap = true; tick();
  let seen = true, prev = performance.now();
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe($('hero'));
  const loop = t => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.1, (t - prev) / 1000); prev = t;
    if (clock.speed > 1) tick();
    if (seen && !document.hidden && status.size && (!still || office.dirty)) placeBubbles(office.frame(dt));
  };
  requestAnimationFrame(loop);
  window.__office = office;   // handy in the console and used by tests/browser.mjs
}

tick(); setInterval(tick, 1000);
load(); setInterval(load, 5 * 60000);
start3d();
