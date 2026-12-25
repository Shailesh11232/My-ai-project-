// The panels under the office. Everything from data.json is written as text, never as HTML.
import { toMin, clock12, istParts } from './clock.js';
import { slotStage } from './schedule.js';

/** el('p', {class:'x'}, 'text', child) */
export function el(tag, attrs = {}, ...kids) {
  const e = tag === 'svg' || el.svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== null && v !== undefined) e.setAttribute(k, v);
  e.append(...kids.filter(k => k !== null && k !== undefined));
  return e;
}
const S = (tag, attrs, ...kids) => { el.svg = true; const e = el(tag, attrs, ...kids); el.svg = false; return e; };
const num = n => typeof n === 'number' && Number.isFinite(n) ? n.toLocaleString('en-IN') : 'Data pending';
const link = u => /^https:\/\//.test(u || '') ? u : null;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const day = iso => { const [, m, d] = String(iso).slice(0, 10).split('-').map(Number); return m ? `${d} ${MON[m - 1]}` : ''; };
const istDay = t => { const ms = Date.parse(t); return Number.isNaN(ms) ? '' : day(istParts(ms).date); };

const stat = (v, label) => el('div', {}, el('b', {}, num(v)), el('span', {}, label));
const videoList = (items, when) => items?.length
  ? el('ul', { class: 'list' }, ...items.map(v => el('li', {}, el('a', { href: link(v.url), target: '_blank', rel: 'noopener' },
    el('em', {}, String(v.title ?? '')), el('b', {}, num(v.views)), el('small', {}, istDay(v[when])), el('small', {}, 'views')))))
  : el('p', { class: 'soft' }, 'Data pending');
const head = (name, url, text) => el('header', {}, el('h2', {}, name), el('a', { href: url, target: '_blank', rel: 'noopener' }, text));

export function renderChannels(d) {
  const ig = d.instagram || {}, yt = d.youtube || {}, goal = yt.subscriberGoal || 1000, subs = yt.subscribers, t = ig.topReel;
  const known = typeof subs === 'number';
  document.getElementById('ig').replaceChildren(
    head('Instagram', `https://www.instagram.com/${encodeURIComponent(d.company.instagram)}/`, '@' + d.company.instagram),
    el('div', { class: 'nums' }, stat(ig.followers, 'followers'), stat(ig.views30d, 'views, 30 din'), stat(ig.reels30d, 'reels, 30 din')),
    t ? el('a', { class: 'top', href: link(t.url), target: '_blank', rel: 'noopener' }, el('span', { class: 'soft' }, 'Sabse zyada dekhi gayi reel'), el('em', {}, String(t.title)),
      el('span', {}, `${num(t.views)} views, ${num(t.likes)} likes, ${istDay(t.postedAt)}`)) : null,
    el('h3', {}, 'Latest reels'), videoList(ig.latestReels, 'postedAt'));
  document.getElementById('yt').replaceChildren(
    head('YouTube', `https://www.youtube.com/@${encodeURIComponent(d.company.youtube)}`, '@' + d.company.youtube),
    el('div', { class: 'nums' }, stat(subs, 'subscribers'), stat(yt.views30d, 'views, 30 din'), stat(yt.videos, 'videos')),
    el('div', { class: 'goal' }, el('b', {}, known ? `${num(subs)} / ${num(goal)} subscribers` : 'Subscribers: data pending'),
      el('div', { class: 'meter', role: 'progressbar', 'aria-label': 'Monetisation subscribers', 'aria-valuemin': 0, 'aria-valuemax': goal, 'aria-valuenow': known ? subs : 0 }, el('i', { style: `width:${known ? Math.min(100, subs / goal * 100) : 0}%` })),
      el('p', { class: 'soft' }, `${known ? `Monetisation tak ${num(Math.max(0, goal - subs))} aur. ` : ''}Saath mein 4,000 watch hours (12 mahine) ya 1 crore Shorts views (90 din) bhi chahiye.`)),
    el('h3', {}, 'Latest videos'), videoList(yt.latestVideos, 'publishedAt'));
}

/** One bar per day. null = not known yet (drawn as nothing, listed as pending). */
export function chart(box, rows, key, color, name) {
  const draw = () => {
    const w = box.clientWidth; if (!w) return;
    const h = 210, L = 46, B = 26, T = 22, vals = rows.map(r => r[key]), mx = Math.max(1, ...vals.map(v => v || 0));
    const raw = mx / 3, p = 10 ** Math.floor(Math.log10(raw)), step = Math.max(1, [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k >= raw)), yMax = Math.ceil(mx / step) * step;
    const y = v => T + (h - T - B) * (1 - v / yMax), bw = (w - L) / rows.length, bar = Math.min(24, Math.max(2, bw - 2)), peak = vals.indexOf(Math.max(...vals.map(v => v ?? -1)));
    const tip = el('div', { class: 'tip', hidden: '' });
    const show = i => { const x = L + bw * (i + .5); tip.textContent = `${day(rows[i].date)}: ${vals[i] === null || vals[i] === undefined ? 'pending' : num(vals[i]) + ' views'}`; tip.hidden = false; tip.style.left = Math.max(70, Math.min(w - 70, x)) + 'px'; };
    const svg = S('svg', { viewBox: `0 0 ${w} ${h}`, role: 'group', 'aria-label': `${name} ke roz ke views. Table neeche hai.` });
    for (let v = 0; v <= yMax; v += step) svg.append(S('line', { x1: L, x2: w, y1: y(v), y2: y(v), stroke: 'var(--line)' }), S('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end' }, num(v)));
    rows.forEach((r, i) => {
      const v = vals[i] || 0, x = L + bw * i + (bw - bar) / 2, top = y(v), H = y(0) - top, R = Math.min(4, bar / 2, H);
      svg.append(S('rect', { class: 'hit', x: L + bw * i, y: T, width: bw, height: h - T - B, onpointerenter: () => show(i), onpointerdown: () => show(i), onpointerleave: () => { tip.hidden = true; } }));
      if (v) svg.append(S('path', { class: 'bar', 'pointer-events': 'none', fill: color, d: `M${x} ${y(0)}V${top + R}Q${x} ${top} ${x + R} ${top}H${x + bar - R}Q${x + bar} ${top} ${x + bar} ${top + R}V${y(0)}Z` }));
      if (i === peak && v) svg.append(S('text', { class: 'val', x: Math.min(w - 16, Math.max(L + 18, x + bar / 2)), y: top - 6, 'text-anchor': 'middle' }, num(v)));
      if (i % 7 === 1) svg.append(S('text', { x: Math.min(w, x + bar / 2 + 20), y: h - 6, 'text-anchor': 'end' }, day(r.date)));
    });
    box.replaceChildren(svg, tip,
      ...(vals.includes(null) ? [el('p', { class: 'soft' }, `${vals.filter(v => v === null).length} din ka data abhi pending hai.`)] : []),
      el('details', openTable.has(box) ? { open: '' } : {}, el('summary', { onclick: () => openTable.has(box) ? openTable.delete(box) : openTable.add(box) }, 'Table mein dekho'),
        el('div', { class: 'scroll' }, el('table', {}, el('tbody', {}, ...[...rows].reverse().map(r => el('tr', {}, el('th', { scope: 'row' }, day(r.date)), el('td', {}, num(r[key])))))))));
  };
  draw();
  watch.get(box)?.disconnect();
  let last = box.clientWidth;
  const ro = new ResizeObserver(() => { if (box.clientWidth !== last) { last = box.clientWidth; draw(); } });
  ro.observe(box); watch.set(box, ro);
}
const watch = new Map(), openTable = new Set();

/** The day as a strip: generation, publish marks and a red "now" hand. */
export function renderStrip(schedule) {
  const pc = m => (m / 1440 * 100) + '%', box = document.getElementById('strip'), kids = [];
  const r = toMin(schedule.research);
  kids.push(el('div', { class: 'job', style: `left:${pc(r)};width:${pc(58)}` }), el('span', { style: `right:${100 - (r + 58) / 14.4}%;top:68px` }, `Research ${clock12(r)}`));
  schedule.slots.forEach(s => {
    const g = toMin(s.generate), p = toMin(s.publish);
    kids.push(el('div', { class: 'job gen', style: `left:${pc(g)};width:${pc(p - g)}` }), el('div', { class: 'pub', style: `left:${pc(p)}` }),
      el('span', { style: `right:${100 - (p + 50) / 14.4}%;top:8px` }, `Publish ${clock12(p)}`), g > 900 ? el('span', { style: `right:${100 - p / 14.4}%;top:68px` }, `Video banana ${clock12(g)}`) : null);
  });
  box.replaceChildren(...kids.filter(Boolean), el('div', { class: 'hand', id: 'hand' }));
}

const STEPS = [['script', 'Script'], ['voice', 'Voice'], ['render', 'Render'], ['check', 'Check'], ['upload', 'Upload']];
export function renderSlots(d, now, demo) {
  const today = (d.runs || []).find(r => r.date === now.date);
  document.getElementById('slots').replaceChildren(...d.schedule.slots.map((s, i) => {
    const st = slotStage(s, now.min), at = STEPS.findIndex(x => x[0] === st.stage), done = today?.[`slot${i}`];
    const real = demo ? 'Demo time chal raha hai.' : done ? `Asli run aaj ${clock12(toMin(done))} par poora hua.` : st.stage === 'waiting' ? `Shuru hoga ${clock12(toMin(s.generate))} par.` : 'Asli run ka record abhi nahi aaya.';
    return el('article', { class: 'panel' }, el('header', {}, el('h3', {}, `Slot ${i + 1}: ${s.title}`), el('b', {}, clock12(toMin(s.publish)))), el('p', { class: 'soft' }, s.titleHi || ''),
      el('ol', { class: 'steps' }, ...STEPS.map(([, n], k) => el('li', { class: st.stage === 'live' || k < at ? 'done' : k === at ? 'on' : '' }, n))), el('p', {}, real));
  }));
}

export function renderRuns(d) {
  const cell = (time, slot, date) => {
    if (!time) return el('td', { class: 'soft' }, 'nahi chala');
    const t = toMin(time), due = toMin(slot.publish);
    if (date < (d.schedule.since || '')) return el('td', {}, clock12(t));   // these targets did not exist yet
    const next = t < toMin(slot.generate) - 60, late = (next ? t + 1440 : t) - due;   // small hours = next day
    return el('td', {}, clock12(t), el('small', { class: late > 15 ? 'late' : 'ok' }, late > 15 ? `${late >= 60 ? Math.floor(late / 60) + 'h ' : ''}${late % 60}m late` : 'time par'));
  };
  const box = document.getElementById('runs'), rows = [...(d.runs || [])].reverse();
  box.replaceChildren(el('h3', {}, 'Asli runs, kab poore hue'),
    rows.length ? el('table', {}, el('thead', {}, el('tr', {}, el('th', {}, 'Din'), ...d.schedule.slots.map((s, i) => el('th', {}, `Slot ${i + 1} (target ${clock12(toMin(s.publish))})`)))),
      el('tbody', {}, ...rows.map(r => el('tr', {}, el('th', { scope: 'row' }, day(r.date)), ...d.schedule.slots.map((s, i) => r.date === rows[0].date && !r[`slot${i}`] ? el('td', { class: 'soft' }, 'baaki') : cell(r[`slot${i}`], s, r.date)))))) : el('p', { class: 'soft' }, 'Data pending'));
}
