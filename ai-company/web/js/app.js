// The website: login, five pages, and the loop that keeps them in step with the server.
import { el, $, num, inr, when, secs, toast } from './ui.js';
import { seat } from './team.js';
import * as scene from './scene.js';

const VIEWS = ['office', 'tasks', 'activity', 'reports', 'company'];
const STATUS = { new: 'Naya', assigned: 'Line mein', working: 'Kaam chal raha hai', review: 'Kuku check kar rahi hai', approval: 'Aapki approval', sending: 'Bhej raha hai', done: 'Poora', rejected: 'Band', failed: 'Fail' };
const WAIT = { ai: 'Gemini key judne ka intezaar', gmail: 'Gmail judne ka intezaar', person: 'Yeh agent bahar kaam karta hai, poora hone par mark karo' };
const TYPE = { ai: 'AI agent', rules: 'Rules wala agent (AI nahi)', pipeline: 'GitHub pipeline, status schedule se', manual: 'Claude Code session', owner: 'Owner' };
let S = null, demo = null, team = [], lastLog = 0, older = [], openTask = 0, timer = 0;

/* ---------- talking to the server ---------- */
async function api(path, body) {
  if (demo) return demo(path, body);
  const r = await fetch('api' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {});
  if (r.status === 404 && path === '/state' || !/json/.test(r.headers.get('content-type') || '')) throw Object.assign(new Error('Server nahi mila'), { gone: true });
  const d = await r.json(); if (!r.ok) throw Object.assign(new Error(d.error), { status: r.status }); return d;
}
const agent = id => team.find(a => a.id === id), dept = id => S.departments.find(d => d.id === id), project = id => S.company.projects.find(p => p.id === id)?.name || id;
const tag = id => el('span', { class: 'tag ' + id }, dept(id).name);

async function refresh() {
  clearTimeout(timer);
  try {
    const first = !S; S = await api('/state');
    if (first) { team = seat(S); $('coName').textContent = S.company.name; older = []; start(); }
    draw(first);
  } catch (e) {
    if (e.status === 401) return login();
    if (!S && (e.gone || e instanceof TypeError)) try { demo = await (await import('../demo/demo.mjs')).connect(); $('demo').hidden = false; return refresh(); } catch (x) { console.error(x); }
    if (!S) { $('boot').textContent = e.message; return; }
  }
  timer = setTimeout(refresh, document.hidden ? 60000 : demo ? 1500 : 6000);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && S) refresh(); });
function login() { S = null; $('boot').hidden = true; $('bar').hidden = true; for (const v of VIEWS) $('v-' + v).hidden = true; $('login').hidden = false; $('pass').focus(); }
$('login').addEventListener('submit', async e => {
  e.preventDefault(); $('loginMsg').textContent = '';
  try { await api('/login', { passcode: $('pass').value }); $('pass').value = ''; $('login').hidden = true; $('boot').hidden = false; refresh(); } catch (x) { $('loginMsg').textContent = x.message; }
});

function start() {
  $('boot').hidden = true; $('bar').hidden = false; route();
  $('who').replaceChildren(el('option', { value: '' }, 'Sabka'), ...team.map(a => el('option', { value: a.id }, a.name)));
  scene.start({ team, floors: [...S.departments].sort((a, b) => a.floor - b.floor).map(d => `${d.name} · ${d.hi}`), name: S.company.name, schedule: S.company.schedule, card });
}
function route() {
  if (!S) return;
  const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'office';
  for (const x of VIEWS) $('v-' + x).hidden = x !== v;
  for (const a of $('bar').querySelectorAll('a')) a.toggleAttribute('aria-current', a.hash === '#' + v);
  document.body.dataset.view = v; scrollTo(0, 0); scene.show(v === 'office');
}
addEventListener('hashchange', route);

/* ---------- pages ---------- */
function draw(first) {
  const wait = S.tasks.filter(t => t.status === 'approval'), n = wait.length;
  $('todo').hidden = !n; $('todo').textContent = n; $('apN').textContent = n;
  scene.update({ tasks: S.tasks, approvals: n, views: (S.channel?.daily || []).slice(-14).map(x => x.instagram || 0) });
  const fresh = S.log.filter(l => l.id > lastLog).reverse(); lastLog = Math.max(lastLog, ...S.log.map(l => l.id), 0);
  if (!first) scene.events(fresh, id => S.tasks.find(t => t.id === id));
  $('mine').replaceChildren(...(n ? wait.map(row) : [el('p', { class: 'soft' }, 'Sab clear. Naya draft aate hi yahan dikhega.')]));
  $('live').replaceChildren(...S.log.slice(0, 7).map(item)); board(); feed(); reports(); company();
}
const keep = (box, kids) => { const key = JSON.stringify(kids.map(k => k.outerHTML)); if (box.key === key) return; box.key = key; box.replaceChildren(...kids); };   // do not disturb focus when nothing changed
const row = t => el('button', { type: 'button', class: 'row', onclick: () => show(t.id) }, el('span', {}, el('b', {}, t.title), el('small', {}, `${t.code}, ${agent(t.agent)?.name || t.agent}`)), el('span', { class: 'cta' }, 'Dekho'));
const item = l => el('li', { class: l.type }, el('time', {}, when(l.at, S.now)), el('span', {}, l.task ? el('button', { type: 'button', class: 'ref', onclick: () => show(l.task) }, 'T-' + String(l.task).padStart(4, '0')) : null, l.task ? ' ' : null, l.text));

function board() {
  const groups = [['approval', 'Aapki approval', t => t.status === 'approval'], ['queue', 'Line mein', t => ['new', 'assigned'].includes(t.status)], ['work', 'Chal raha hai', t => ['working', 'review', 'sending'].includes(t.status)], ['done', 'Poora / band', t => ['done', 'rejected', 'failed'].includes(t.status)]];
  keep($('board'), groups.map(([id, name, f]) => { const all = S.tasks.filter(f), list = id === 'queue' ? all.reverse() : all;
    return el('section', { class: 'lane ' + id }, el('h2', {}, name, ' ', el('span', {}, String(list.length))), ...list.slice(0, 25).map(t => el('button', { type: 'button', class: 'tile', 'data-task': t.id },
      el('span', { class: 'top' }, tag(t.dept), el('small', {}, t.code)), el('b', {}, t.title), el('small', {}, `${agent(t.agent)?.name || t.agent}, ${project(t.project)}`),
      ['done', 'rejected', 'failed'].includes(t.status) ? el('small', { class: 'st ' + t.status }, `${STATUS[t.status]}, ${when(t.updatedAt, S.now)}`) : [el('span', { class: 'meter' }, el('i', { style: `width:${t.progress}%` })), el('small', { class: 'st' }, t.waiting ? WAIT[t.waiting] : `${STATUS[t.status]}, ${t.progress}%`)])),
      list.length ? null : el('p', { class: 'none' }, 'Khaali')); }));
}
$('board').addEventListener('click', e => { const b = e.target.closest('[data-task]'); if (b) show(+b.dataset.task); });
function feed() {
  const seen = new Set(S.log.map(l => l.id)), w = $('who').value, list = [...S.log, ...older.filter(l => !seen.has(l.id))].filter(l => !w || l.agent === w);
  $('feed').replaceChildren(...(list.length ? list.map(item) : [el('li', {}, el('span', { class: 'soft' }, 'Abhi kuch nahi.'))]));
}
$('who').addEventListener('change', () => S && feed());
$('older').addEventListener('click', async () => { const last = Math.min(...S.log.map(l => l.id), ...older.map(l => l.id)); const more = await api('/log?before=' + last).catch(e => (toast(e.message), [])); older.push(...more); $('older').hidden = more.length < 80; feed(); });

function reports() {
  const c = S.channel, u = S.usage, L = S.company.limits, last = S.tasks.find(t => t.makes === 'report' && t.status === 'done');
  const stat = (v, l) => el('div', {}, el('b', {}, v), el('span', {}, l));
  keep($('reports'), [
    el('article', { class: 'panel' }, el('h2', {}, 'Aaj ka kharcha'), el('div', { class: 'nums' }, stat(`${u.calls} / ${L.aiCallsPerDay}`, 'AI calls'), stat(num(u.in + u.out), 'tokens'), stat(inr(u.inr), `limit ${inr(L.aiBudgetInrPerDay)}`)), el('p', { class: 'soft' }, 'Gemini ke free tier par ₹0. Paid plan lo to config/company.json mein rate bharo, tab kharcha yahan dikhega.')),
    el('article', { class: 'panel' }, el('h2', {}, 'Agents, pichhle 7 din'), el('div', { class: 'scroll' }, el('table', {}, el('thead', {}, el('tr', {}, ['Agent', 'Poore', 'Fail', 'Pehli baar mein pass', 'Time', 'Tokens', 'Kharcha'].map(h => el('th', { scope: 'col' }, h)))),
      el('tbody', {}, S.agents.filter(a => a.type !== 'pipeline').map(a => { const m = S.metrics[a.id]; return el('tr', {}, el('th', { scope: 'row' }, a.name), el('td', {}, `${m.done} / ${m.total}`), el('td', {}, String(m.failed)), el('td', {}, m.firstPass === null ? '–' : m.firstPass + '%'), el('td', {}, a.type === 'ai' && m.tokens ? secs(m.avgMs) : '–'), el('td', {}, num(m.tokens)), el('td', {}, inr(m.inr))); })))),
      el('p', { class: 'soft' }, 'Kuku ke review ka kharcha us task mein jud jaata hai jise usne check kiya.')),
    el('article', { class: 'panel' }, el('h2', {}, 'Channel'), c ? el('div', { class: 'nums' }, stat(num(c.instagram?.followers), 'Instagram followers'), stat(num(c.instagram?.views30d), 'Instagram views, 30 din'), stat(num(c.youtube?.subscribers), `subscribers, goal ${num(c.youtube?.subscriberGoal || 1000)}`), stat(num(c.youtube?.views30d), 'YouTube views, 30 din')) : el('p', { class: 'soft' }, 'Data pending: videovault-dashboard/data/data.json abhi nahi mili.')),
    el('article', { class: 'panel' }, el('h2', {}, 'Kuku ki daily report'), last ? el('button', { type: 'button', class: 'row', 'data-task': last.id }, el('span', {}, el('b', {}, last.title), el('small', {}, when(last.doneAt, S.now))), el('span', { class: 'cta' }, 'Padho')) : el('p', { class: 'soft' }, `Pehli report ${S.company.routines.find(r => r.id === 'report')?.at || ''} baje banegi.`)),
  ]);
}
$('reports').addEventListener('click', e => { const b = e.target.closest('[data-task]'); if (b) show(+b.dataset.task); });
function company() {
  const list = a => el('ul', {}, a.map(x => el('li', {}, x))), C = S.company, on = (ok, name, how) => el('li', { class: ok && !demo ? 'ok' : 'off' }, el('b', {}, name), el('span', {}, demo ? 'Demo mein nakli hai, asli nahi juda' : ok ? 'Chal raha hai' : how));
  keep($('company'), [
    el('article', { class: 'panel' }, el('h2', {}, 'Connections'), el('ul', { class: 'conn' }, on(S.connected.ai, 'Gemini AI', 'Server par GEMINI_API_KEY daalo'), on(S.connected.gmail, 'Gmail', 'npm run gmail chalao (README)'), on(S.lastTick && S.now - S.lastTick < 25 * 60000, 'Office ka timer', 'Abhi tak nahi chala')),),
    el('article', { class: 'panel' }, el('h2', {}, 'Mission'), el('p', {}, C.mission), el('h3', {}, 'Company rules'), list(C.rules)),
    el('article', { class: 'panel' }, el('h2', {}, 'Projects'), el('ul', { class: 'conn' }, C.projects.map(p => el('li', { class: p.about ? 'ok' : 'off' }, el('b', {}, p.name), el('span', {}, p.about || 'Details baaki hain: config/company.json mein about, facts aur daam likho'))))),
    ...S.departments.map(d => el('article', { class: 'panel' }, el('h2', {}, d.name, ' ', el('small', {}, d.hi)), list(d.rules), ...S.agents.filter(a => a.dept === d.id).map(a => el('div', { class: 'who' }, el('b', {}, a.name), el('small', {}, `${TYPE[a.type]}. Permissions: ${a.tools.join(', ')}`), el('span', {}, a.job))))),
    el('article', { class: 'panel' }, el('h2', {}, 'Roz ka schedule'), el('ul', { class: 'conn' }, C.routines.map(r => el('li', { class: r.on ? 'ok' : 'off' }, el('b', {}, r.at), el('span', {}, `${r.title}, ${S.agents.find(a => a.id === r.agent)?.name}${r.on ? '' : ' (band)'}`))))),
    ...(demo ? [] : [el('button', { type: 'button', id: 'out' }, 'Logout')]),
  ]);
}
$('company').addEventListener('click', e => { if (e.target.id === 'out') api('/logout', {}).then(login, x => toast(x.message)); });

/* ---------- agent card in the office ---------- */
function card(id, close) {
  const a = agent(id), mine = S.tasks.filter(t => t.agent === id && !['done', 'rejected', 'failed'].includes(t.status)), logs = S.log.filter(l => l.agent === id).slice(0, 4), st = scene.statusOf(id), give = ['ai', 'rules', 'manual'].includes(a.type) && a.makes !== 'report';
  return [el('header', {}, el('span', { class: 'face', style: `background:${a.look.top}`, 'aria-hidden': 'true' }, a.name[0]), el('div', {}, el('h3', { id: 'cardName' }, a.name), el('p', { class: 'soft' }, `${a.role} · ${a.roleHi || ''}`))),
    el('button', { type: 'button', class: 'close', 'aria-label': 'Band karo', onclick: close }, '×'),
    el('p', { class: 'now' }, st.label), st.progress === null ? null : el('div', { class: 'meter' }, el('i', { style: `width:${st.progress}%` })),
    el('p', {}, a.job), el('p', { class: 'soft' }, TYPE[a.type]),
    ...(id === 'shailesh' ? S.tasks.filter(t => t.status === 'approval') : mine).slice(0, 4).map(row),
    logs.length ? el('ol', { class: 'feed' }, logs.map(item)) : null,
    give ? el('button', { type: 'button', class: 'go', onclick: () => form(id) }, 'Kaam do') : null].filter(Boolean);
}

/* ---------- one task ---------- */
function output(t) {
  const o = t.output; if (!o) return el('p', { class: 'soft' }, t.waiting ? WAIT[t.waiting] : 'Output abhi nahi bana.');
  if (t.makes === 'script') return el('div', { class: 'script' }, el('h3', {}, o.title), el('p', { class: 'soft' }, `Hook: ${o.hook}`),
    ...o.lines.map(l => el('div', { class: 'line' }, el('p', {}, el('b', {}, l.who + ': '), l.text), el('small', {}, `${l.emotion}, pitch ${l.pitch}, speed ${l.speed}${l.pauseMs ? `, phir ${l.pauseMs} ms pause` : ''}`))), el('p', {}, el('b', {}, 'Music: '), o.music), el('p', {}, el('b', {}, 'Caption: '), o.caption));
  if (t.makes === 'email' && t.status === 'approval') return el('div', { class: 'mail' }, el('label', { for: 'mSub' }, 'Subject'), el('input', { id: 'mSub', value: o.subject }), el('label', { for: 'mBody' }, 'Mail'), Object.assign(el('textarea', { id: 'mBody', rows: 11 }), { value: o.body }));
  return el('pre', {}, t.text);
}
async function show(id) {
  let t; try { t = await api('/tasks/' + id); } catch (e) { return toast(e.message); }
  openTask = id; const D = $('task'), a = agent(t.agent), msg = el('p', { class: 'err', role: 'alert' }), open = !['done', 'rejected', 'failed', 'sending'].includes(t.status);
  const act = async (act, more = {}) => { for (const b of D.querySelectorAll('.acts button')) b.disabled = true; try { const r = await api(`/tasks/${id}/decide`, { act, seen: t.stamp, note: D.querySelector('#note')?.value || '', ...more }); D.close(); toast(r.status === 'done' ? `${r.code} poora hua` : `${r.code}: ${STATUS[r.status]}`); refresh(); } catch (e) { msg.textContent = e.message; for (const b of D.querySelectorAll('.acts button')) b.disabled = false; if (act === 'approve' && t.makes === 'email') t = await api('/tasks/' + id).catch(() => t); } };
  const edit = () => t.makes === 'email' ? { edit: { subject: D.querySelector('#mSub').value, body: D.querySelector('#mBody').value } } : {};
  D.replaceChildren(...[el('header', {}, el('div', {}, el('p', { class: 'top' }, tag(t.dept), el('small', {}, `${t.code}, ${STATUS[t.status]}, ${t.progress}%`)), el('h2', { id: 'tTitle' }, t.title)), el('button', { type: 'button', class: 'close', 'aria-label': 'Band karo', onclick: () => D.close() }, '×')),
    el('p', { class: 'soft' }, `${a?.name || t.agent}, ${project(t.project)}${t.to ? `. Client: ${t.to}` : ''}`), t.brief ? el('p', {}, t.brief) : null,
    t.issues?.length ? el('div', { class: 'warn' }, el('b', {}, 'Kuku ko yeh kami lagi'), el('ul', {}, t.issues.map(x => el('li', {}, x)))) : null,
    t.holes?.length && t.status === 'approval' ? el('div', { class: 'warn' }, el('b', {}, 'Bhejne se pehle bharo: '), t.holes.join(', ')) : null,
    output(t),
    ...(t.status === 'approval' ? [el('label', { for: 'note' }, 'Badlav ya wajah (optional)'), el('input', { id: 'note', maxlength: 600 }), msg,
      el('div', { class: 'acts' }, el('button', { type: 'button', class: 'go', onclick: () => act('approve', edit()) }, t.to && S.connected.gmail ? 'Approve karke mail bhejo' : 'Approve'), el('button', { type: 'button', onclick: () => act('changes') }, 'Badlav karwao'), el('button', { type: 'button', onclick: () => act('reject') }, 'Reject')),
      t.to ? el('p', { class: 'soft' }, S.connected.gmail ? `Approve dabate hi yeh mail ${t.to} ko chala jaayega.` : 'Gmail juda nahi hai. Approve ke baad mail khud copy karke bhejo.') : null]
      : open ? [msg, el('div', { class: 'acts' }, t.waiting === 'person' ? el('button', { type: 'button', class: 'go', onclick: () => act('complete') }, 'Poora ho gaya') : null, el('button', { type: 'button', onclick: () => act('cancel') }, 'Task cancel karo'))] : []).filter(Boolean),
    el('h3', {}, 'History'), el('ol', { class: 'feed' }, t.log.map(l => el('li', { class: l.type }, el('time', {}, when(l.at, S.now)), el('span', {}, l.text)))),
    t.tokensIn ? el('p', { class: 'soft' }, `${num(t.tokensIn + t.tokensOut)} tokens, ${inr(t.inr)}, AI ka time ${secs(t.workMs)}`) : null].filter(Boolean));
  if (!D.open) D.showModal(); D.scrollTop = 0;
}

/* ---------- new task ---------- */
function form(id = '') {
  const D = $('form'), can = S.agents.filter(a => ['ai', 'rules', 'manual'].includes(a.type) && a.makes !== 'report'), msg = el('p', { class: 'err', role: 'alert' });
  const who = el('select', { id: 'fWho' }, can.map(a => el('option', { value: a.id, selected: a.id === id }, `${a.name}, ${dept(a.dept).name}`))), pro = el('select', { id: 'fPro' }), to = el('div', { class: 'mail' }, el('label', { for: 'fTo' }, 'Client ka email (optional)'), el('input', { id: 'fTo', type: 'email' }));
  const sync = () => { const a = can.find(x => x.id === who.value); pro.replaceChildren(...S.company.projects.map(p => el('option', { value: p.id, selected: p.dept === a.dept }, p.name))); to.hidden = a.makes !== 'email'; }; who.addEventListener('change', sync); sync();
  const f = el('form', { onsubmit: async e => { e.preventDefault(); const b = f.querySelector('.go'); b.disabled = true; try { const t = await api('/tasks', { agent: who.value, dept: can.find(a => a.id === who.value).dept, project: pro.value, title: f.querySelector('#fTitleIn').value, brief: f.querySelector('#fBrief').value, to: to.hidden ? '' : f.querySelector('#fTo').value }); D.close(); toast('Task ban gaya. Kuku ne agent ko de diya.'); refresh(); if (!demo) api('/run', {}).then(refresh, () => {}); location.hash = '#tasks'; return t; } catch (x) { msg.textContent = x.message; b.disabled = false; } } },
    el('header', {}, el('h2', { id: 'fTitle' }, 'Naya task'), el('button', { type: 'button', class: 'close', 'aria-label': 'Band karo', onclick: () => D.close() }, '×')),
    el('label', { for: 'fWho' }, 'Kaun karega'), who, el('label', { for: 'fPro' }, 'Project'), pro, el('label', { for: 'fTitleIn' }, 'Kaam ka naam'), el('input', { id: 'fTitleIn', required: true, maxlength: 140 }),
    el('label', { for: 'fBrief' }, 'Details: kya chahiye, kiske liye, kaunse facts sach hain'), el('textarea', { id: 'fBrief', rows: 5, maxlength: 3000 }), to, msg, el('button', { class: 'go' }, 'Task do'));
  D.replaceChildren(f); D.showModal();
}
$('add').addEventListener('click', () => form());
$('run').addEventListener('click', async e => { const b = e.currentTarget; b.disabled = true; toast('Agents kaam par lag gaye…'); try { const r = await api('/run', {}); toast(r.busy ? 'Kaam pehle se chal raha hai.' : r.done ? `${r.done} kadam aage badhe.` : 'Abhi karne ko kuch nahi hai.'); } catch (x) { toast(x.message); } b.disabled = false; refresh(); });
for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });
window.__app = { get state() { return S; }, refresh, show };
refresh();
