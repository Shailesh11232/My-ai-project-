// The 3D office on the page: bubbles, agent card, camera buttons, and people reacting to real events.
import { istParts, clock12, DAYS } from './clock.js';
import { dayPlan, statusOf as planned } from './schedule.js';
import { el, $ } from './ui.js';

let o3 = null, team = [], opts = null, still = matchMedia('(prefers-reduced-motion: reduce)').matches, open = null, opener = null, visible = true, tasks = [], approvals = 0, lastKey = '', snap = true, views = [];
const status = new Map(), bub = new Map(), demoMin = location.hash.match(/^#at-(\d\d)(\d\d)$/);
const nowIst = () => { const p = istParts(Date.now()); return demoMin ? { ...p, min: +demoMin[1] * 60 + +demoMin[2] } : p; };
export const statusOf = id => status.get(id);

/** Real tasks for our agents; the published schedule for the GitHub pipeline ones. */
function work(a, jobs, min) {
  const of = s => tasks.find(t => t.agent === a.id && s.includes(t.status)), say = (t, state, label = t.title) => ({ state, label, progress: t.progress });
  if (a.id === 'shailesh') return approvals ? { state: 'wait', label: `${approvals} approval baaki`, progress: null } : { state: 'break', label: 'Sab clear', progress: null };
  if (a.type === 'pipeline') { const s = planned(a.id, jobs, min); return { state: s.state, label: s.label, hi: s.hi, progress: s.state === 'live' ? null : s.progress }; }
  const busy = of(['working', 'sending']); if (busy) return say(busy, 'work');
  const check = a.id === 'kuku' && tasks.find(t => t.status === 'review'); if (check) return say(check, 'work', `Check: ${check.title}`);
  const hand = a.type === 'manual' && of(['assigned']); if (hand) return say(hand, 'work');
  const wait = of(['approval']); if (wait) return say(wait, 'wait', 'Approval ka intezaar');
  const line = of(['assigned']); if (line) return say(line, 'wait', line.waiting ? 'Connection ka intezaar' : 'Agla kaam taiyaar');
  const s = planned('-', jobs, min); return { state: s.state, label: s.state === 'sleep' ? 'Off duty' : 'Khaali hai, kaam do', progress: null };
}
const short = a => a.name.replace(/ \(.*| (Agent|Writer)$/, '');
function paint(a) {
  const b = bub.get(a.id), s = status.get(a.id), key = s.state + s.label + s.progress + (b.say || ''); if (b.key === key) return;
  b.key = key; b.e.className = `bub ${s.state}${b.say ? ' say' : ''}`; b.e.dataset.agent = a.id;
  if (b.say) b.e.textContent = b.say; else if (s.progress !== null && ['work', 'wait'].includes(s.state)) b.e.replaceChildren(el('i', {}, s.label), el('u', {}, short(a)), el('div', { class: 'pbar', style: `--p:${s.progress}%` }, s.progress + '%'));
  else b.e.textContent = s.state === 'live' ? s.label + '!' : s.state === 'wait' ? s.label : s.state === 'sleep' ? `${short(a)} zzz` : short(a);
  b.e.setAttribute('aria-label', `${a.name}: ${s.label}${s.progress === null ? '' : `, ${s.progress}%`}`); b.w = b.e.offsetWidth; b.h = b.e.offsetHeight;
}
const measure = () => { for (const b of bub.values()) { b.w = b.e.offsetWidth; b.h = b.e.offsetHeight; } };   // sizes read as 0 while the page is hidden
function say(id, text) {
  const b = bub.get(id), a = team.find(x => x.id === id); if (!b) return;
  clearTimeout(b.timer); b.say = text; paint(a); b.timer = setTimeout(() => { b.say = ''; paint(a); if (o3) o3.dirty = true; }, 3400); if (o3) o3.dirty = true;
}
function place(points) {
  const W = $('hero').clientWidth, done = []; points.sort((a, b) => b.y - a.y || a.x - b.x);
  for (const p of points) {
    const o = bub.get(p.id); o.e.style.visibility = p.off ? 'hidden' : ''; if (p.off) continue;
    const x = Math.max(5, Math.min(W - o.w - 5, p.x - o.w / 2)); let y = p.y - o.h - 4;
    for (let again = 1; again;) { again = 0; for (const q of done) if (x < q.x + q.w + 3 && x + o.w + 3 > q.x && y < q.y + q.h + 6 && y + o.h + 6 > q.y) { y = q.y - o.h - 7; again = 1; } }
    done.push({ x, y, w: o.w, h: o.h }); o.y = o.y === undefined || Math.abs(o.y - y) > 60 || still ? y : o.y + (y - o.y) * 0.18; o.e.style.transform = `translate(${x.toFixed(1)}px,${o.y.toFixed(1)}px)`;
  }
}

/* ---------- state from the server ---------- */
export function update(s) { tasks = s.tasks; approvals = s.approvals; views = s.views; think(); if (o3) { o3.setApprovals(approvals); if (o3.viewKey !== views.join()) { o3.viewKey = views.join(); o3.setViews(views); } } }
function think() {
  if (!opts) return;
  const n = nowIst(), jobs = dayPlan(opts.schedule, n.dow); $('clock').textContent = clock12(n.min); $('date').textContent = `${DAYS[n.dow]}, India time`;
  for (const a of team) { status.set(a.id, work(a, jobs, n.min)); paint(a); }
  if (o3) { const key = [...status].map(([k, v]) => k + v.state).join(); o3.setLight(n.min); if (key !== lastKey || snap) { o3.setStatus(new Map([...status].map(([k, v]) => [k, { state: v.state === 'wait' ? 'break' : v.state }])), 'NEXT ' + (opts.schedule.slots.map(x => x.publish).find(p => +p.slice(0, 2) * 60 + +p.slice(3) > n.min) || opts.schedule.slots[0].publish), snap); lastKey = key; snap = false; } document.documentElement.style.setProperty('--sea', o3.seaHex); }
  if (open) paintCard();
}
/** New lines in the audit log make people move and talk. */
export function events(log, task) {
  for (const l of log.slice(-4)) {
    const t = task(l.task);
    if (l.type === 'create') say('kuku', 'Naya kaam aaya!'); else if (l.type === 'work' && /Kuku ke paas/.test(l.text)) { say(l.agent, 'Kuku, zara check karo!'); o3?.visit(l.agent, 'kuku'); }
    else if (l.type === 'review' && t) { say('kuku', /pass/.test(l.text) ? 'Mast, pass!' : 'Yeh theek karo.'); o3?.visit('kuku', t.agent); } else if (l.type === 'approval') say('kuku', 'Boss, approval chahiye!');
    else if (l.type === 'done' || (l.type === 'mail' && /Client/.test(l.text))) { say(l.agent === 'shailesh' ? 'shailesh' : l.agent, 'Ho gaya!'); if (!still) o3?.party(); } else if (l.type === 'error') say(l.agent || 'kuku', 'Oh! Kuch gadbad hai.');
  }
}

/* ---------- card + camera ---------- */
function paintCard() { const had = $('card').contains(document.activeElement); const kids = opts.card(open, hide); $('card').replaceChildren(...kids); $('card').hidden = false; if (had) $('card').querySelector('.close').focus({ preventScroll: true }); }
function pick(id, from) { tour(false); open = id; opener = from || null; paintCard(); $('card').scrollTop = 0; $('card').querySelector('.close').focus({ preventScroll: true }); if (o3) { layout(); look(id); o3.greet(id); } }
function hide() { open = null; $('card').hidden = true; opener?.focus({ preventScroll: true }); if (o3) { layout(); look('all'); } }
const floorBtns = [...document.querySelectorAll('#tools [data-look]')];
function look(w) { o3.look(w); $('hero').classList.toggle('near', w !== 'all'); const f = typeof w === 'string' && w !== 'all' ? null : String(w); for (const b of floorBtns) b.setAttribute('aria-pressed', b.dataset.look === f); }
function goTo(w) { if (open) { open = null; $('card').hidden = true; layout(); } look(w); }
for (const b of floorBtns) b.addEventListener('click', () => { if (o3) { tour(false); goTo(b.dataset.look === 'all' ? 'all' : +b.dataset.look); } });
let tourTimer = 0, stop = 0;
function tour(on) {
  if (!on && !tourTimer) return; clearInterval(tourTimer); tourTimer = 0; $('tour').setAttribute('aria-pressed', on); if (!on || !o3) return;
  const busy = team.filter(a => ['work', 'live'].includes(status.get(a.id).state)).map(a => a.id), stops = [0, 1, 2, 3, ...(busy.length ? busy : ['kuku', 'script']), 'all'];
  const next = () => { const s = stops[stop++ % stops.length]; goTo(s); if (typeof s === 'string' && s !== 'all') o3.greet(s); }; stop = 0; next(); tourTimer = setInterval(next, 6000);
}
$('tour').addEventListener('click', () => { if (!tourTimer && still) motion(true); const on = !tourTimer; tour(on); if (!on && o3) goTo('all'); });
function motion(on) { still = !on; o3?.setStill(still); $('motion').setAttribute('aria-label', on ? 'Animation roko' : 'Animation chalao'); $('motion').classList.toggle('paused', !on); }
$('motion').addEventListener('click', () => { if (!still) tour(false); motion(still); });
function full(on) { $('hero').classList.toggle('full', on); document.documentElement.classList.toggle('lock', on); $('full').setAttribute('aria-pressed', on); $('full').setAttribute('aria-label', on ? 'Page par wapas' : 'Poori screen'); if (o3) o3.rig.free = on; }
$('full').addEventListener('click', () => full(!$('hero').classList.contains('full'))); motion(!still);
addEventListener('keydown', e => { if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return; if (open) hide(); else full(false); });
export function show(on) { visible = on; if (!on) { tour(false); full(false); } else if (o3) { measure(); layout(); o3.dirty = true; } }

function layout() {
  const w = $('hero').clientWidth, h = $('hero').clientHeight; if (!w) return;
  const wide = w >= 960, c = open ? $('card') : null, L = Math.max(330, w * 0.27);
  o3.resize(w, h, wide ? { left: L, right: w - 24, top: 34, bottom: h - 90 } : { left: 8, right: w - 8, top: $('lead').offsetHeight + 34, bottom: h - 96 }, wide ? { left: L, right: w - (c ? 400 : 24), top: 70, bottom: h - 90 } : { left: 8, right: w - 8, top: 70, bottom: h - (c && w < 700 ? c.offsetHeight + 24 : 90) });
}
export async function start(o) {
  opts = o; team = o.team;
  if (!bub.size) for (const a of team) { const e = el('button', { type: 'button', class: 'bub', onclick: () => pick(a.id, e) }); $('bubbles').append(e); bub.set(a.id, { e, w: 0, h: 0 }); }
  think(); if (o3) return;
  try { const { Office } = await import('./office.js'); o3 = new Office($('scene'), { still, team, floors: o.floors, name: o.name, onPick: id => pick(id), onSay: say, onFloor: f => { tour(false); goTo(f); }, onUser: () => { tour(false); $('hint').hidden = true; } }); }
  catch (e) { console.error(e); $('hint').textContent = 'Is device par 3D nahi chala. Tasks aur Activity pages poore kaam karte hain.'; $('bubbles').hidden = true; $('tools').hidden = true; return; }
  o3.setStill(still); layout(); look('all'); new ResizeObserver(layout).observe($('hero')); o3.setApprovals(approvals); o3.setViews(views); snap = true; think(); setInterval(think, 15000);
  document.fonts?.ready.then(() => { measure(); layout(); });
  let seen = true, prev = performance.now(); new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe($('hero'));
  const loop = t => { requestAnimationFrame(loop); const dt = Math.min(0.1, (t - prev) / 1000); prev = t; if (visible && seen && o3.size && !document.hidden && (!still || o3.dirty)) place(o3.frame(dt)); }; requestAnimationFrame(loop);
  window.__office = o3;
}
