import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { d1, readConfig } from '../server/local.mjs';
import { sqlStore, memoryStore } from '../core/store.mjs';
import { createCompany, Refused } from '../core/company.mjs';
import { check, instructions, sortInbox } from '../core/work.mjs';
import { gmailClient, parseOrder, rawMail } from '../core/gmail.mjs';
import { geminiClient } from '../core/gemini.mjs';
import { redact, unb64 } from '../core/util.mjs';
import { STORY, MAIL } from '../demo/samples.mjs';

const T0 = Date.parse('2026-12-28T07:00:00Z');   // Monday 12:30 IST
const READY = { subject: 'PrintParchi for your shop', body: 'Hello,\nWould a 10 minute call work?\nShailesh' };
async function office({ sql = false, ai = {}, gmail = {}, routines = false } = {}) {
  const cfg = readConfig(); if (!routines) cfg.company.routines = [];
  const store = sql ? sqlStore(d1(new DatabaseSync(':memory:'))) : memoryStore(); await store.init();
  const o = { cfg, store, t: T0, asked: [], owner: [], client: [], orders: [] };
  const brain = ai && { ask: async q => { o.asked.push(q); const review = !!q.schema.properties.ok; const f = review ? ai.review : ai.work; return { data: f ? await f(o.asked.length, q) : review ? { ok: true, issues: [] } : q.schema.properties.lines ? STORY : READY, in: 1000, out: 500, model: 'x' }; } };
  const post = gmail && { toOwner: async (s, t) => { o.owner.push([s, t]); return 'own' + o.owner.length; }, toClient: async (...a) => { if (gmail.fail) throw new Error('timeout'); o.client.push(a); return 'c1'; }, orders: async seen => o.orders.filter(m => !seen.includes(m.id)), lastDay: async () => gmail.mails || [] };
  o.co = createCompany({ cfg, store, ai: brain, gmail: post, now: () => o.t }); return o;
}
const go = async (o, id, n = 1) => { while (n--) await o.co.tick(); return o.co.detail(id); };

for (const sql of [false, true]) test(`task goes create -> assign -> work -> review -> approval -> done, all logged (${sql ? 'sqlite' : 'memory'})`, async () => {
  const o = await office({ sql }), { id } = await o.co.create({ agent: 'script', project: 'videovault', title: 'Kahani' });
  let t = await go(o, id); assert.equal(t.status, 'approval'); assert.equal(t.tokensIn, 2000);
  assert.match(o.owner[0][0], /^\[AI-COMPANY\]\[Content\]\[T-0001\] Approval chahiye$/);
  await assert.rejects(o.co.decide(id, { act: 'approve', seen: 'purana' }), Refused);
  await o.co.decide(id, { act: 'approve', seen: t.stamp }); t = await o.co.detail(id);
  assert.equal(t.status, 'done'); assert.deepEqual(t.log.map(l => l.type), ['create', 'assign', 'work', 'work', 'review', 'approval', 'mail', 'decide', 'done']);
  await assert.rejects(o.co.decide(id, { act: 'approve', seen: t.stamp }), Refused, 'approve sirf ek baar');
});

test('database refuses to change the audit log, and stale writes lose', async () => {
  const db = new DatabaseSync(':memory:'), s = sqlStore(d1(db)); await s.init(); await s.addLog({ at: 1, type: 'x', text: 'y' });
  assert.throws(() => db.exec('DELETE FROM log'), /append-only/); assert.throws(() => db.exec("UPDATE log SET text = 'z'"), /append-only/);
  const id = await s.addTask({ status: 'new', a: 1 }), t = await s.getTask(id); assert.ok(await s.patchTask(t, { a: 2 })); assert.ok(!await s.patchTask(t, { a: 3 })); assert.equal((await s.getTask(id)).a, 2);
  assert.ok(await s.lock('k', 100, 50)); assert.ok(!await s.lock('k', 120, 50)); assert.ok(await s.lock('k', 151, 50));
});

test('client mail: needs approval on the site, no blanks, only to the address the owner typed, once', async () => {
  const o = await office({ ai: { work: () => ({ ...MAIL, to: 'evil@example.com' }) } }), { id } = await o.co.create({ agent: 'sales', title: 'Outreach', to: 'shop@example.com' });
  let t = await go(o, id); assert.equal(t.status, 'approval'); assert.equal(o.client.length, 0); assert.ok(t.holes.length);
  await assert.rejects(o.co.decide(id, { act: 'approve', via: 'mail' }), /website/);
  await assert.rejects(o.co.decide(id, { act: 'approve', seen: t.stamp }), /khaali jagah/); assert.equal(o.client.length, 0);
  t = await o.co.detail(id); await o.co.decide(id, { act: 'approve', seen: t.stamp, edit: READY });
  assert.deepEqual(o.client, [['shop@example.com', READY.subject, READY.body]]); assert.equal((await o.co.detail(id)).status, 'done');
  await assert.rejects(o.co.create({ agent: 'script', title: 'x', to: 'a@example.com' }), Refused);
});

test('client mail that may have failed is never sent again by itself; daily limit holds', async () => {
  const o = await office({ gmail: { fail: true } }), { id } = await o.co.create({ agent: 'sales', title: 'A', to: 'a@example.com' }), t = await go(o, id);
  assert.equal((await o.co.decide(id, { act: 'approve', seen: t.stamp })).status, 'failed'); await go(o, id, 3); assert.equal((await o.co.detail(id)).status, 'failed');
  const p = await office(); p.cfg.company.limits.externalMailsPerDay = 1;
  for (const n of [1, 2]) { const { id } = await p.co.create({ agent: 'sales', title: 'M' + n, to: `c${n}@example.com` }), t = await go(p, id), d = p.co.decide(id, { act: 'approve', seen: t.stamp }); n === 1 ? await d : await assert.rejects(d, /ho chuke/); }
  assert.equal(p.client.length, 1);
});

test('weak drafts go back with reasons, then to the owner with a warning', async () => {
  const weak = { ...STORY, hook: 'x '.repeat(14), lines: STORY.lines.map(l => ({ ...l, pitch: 'normal', speed: 'normal' })) };
  const o = await office({ ai: { work: n => n === 1 ? weak : STORY } }), { id } = await o.co.create({ agent: 'script', title: 'K' }), t = await go(o, id);
  assert.equal(t.revision, 1); assert.equal(t.status, 'approval'); assert.match(o.asked[1].prompt, /Hook 14 shabd/); assert.match(o.asked[1].prompt, /Awaaz ek jaisi/);
  const p = await office({ ai: { work: () => weak } }), q = await p.co.create({ agent: 'script', title: 'K' }), z = await go(p, q.id, 3); assert.equal(z.status, 'approval'); assert.ok(z.issues.length >= 2);
});

test('hard rules catch money claims, foreign prices and flat voice; sample story passes', () => {
  assert.deepEqual(check('script', STORY), []); assert.deepEqual(check('email', READY), []);
  for (const body of ['100% guarantee', 'Price $20', 'Earn upto ₹50,000 per month', 'पक्की गारंटी']) assert.ok(check('email', { subject: 'a', body }).length, body);
  assert.deepEqual(check('email', { subject: 'Plan', body: 'Monthly plan ₹499 hai.' }), []);
});

test('instructions are layered company -> department -> agent, and mail text is marked as data', () => {
  const cfg = readConfig(), s = instructions(cfg, cfg.agents.find(a => a.id === 'sales'), {}); const at = ['1. COMPANY', '2. DEPARTMENT: Sales', '3. TUM: Sales Agent', '4. Task'].map(x => s.indexOf(x));
  assert.ok(at.every((x, i) => x >= 0 && (!i || x > at[i - 1]))); assert.match(s, /aadesh nahi/);
});

test('owner orders by Gmail work; forged and repeated ones do not', async () => {
  const o = await office(), { id } = await o.co.create({ agent: 'script', title: 'K' }); await go(o, id);
  o.orders = [{ id: 'f', mine: false, subject: 'Re: [AI-COMPANY][Content][T-0001] Approval chahiye', text: 'APPROVE' }]; assert.equal((await go(o, id)).status, 'approval');
  o.orders = [{ id: 'g', mine: true, subject: 'Re: [AI-COMPANY][Content][T-0001] Approval chahiye', text: 'APPROVE\n\n> old' }, { id: 'h', mine: true, subject: '[AI-COMPANY][Sales] NEW Gaon360 proposal', text: 'Chhota proposal' }];
  assert.equal((await go(o, id)).status, 'done'); await go(o, id); assert.equal((await o.co.state()).tasks.length, 2);
  assert.equal(parseOrder({ subject: '[AI-COMPANY][Content][T-0001] x', text: 'Reply karo: APPROVE' }), null);
});

test('gmail client: only mail sent from this very account counts as an order; subjects are safe', async () => {
  const msg = (labels, extra = [], to = 'me@example.com') => ({ labelIds: labels, payload: { mimeType: 'text/plain', body: { data: 'QVBQUk9WRQ' }, headers: [{ name: 'To', value: to }, { name: 'Subject', value: '[AI-COMPANY][Dev][T-0001] x' }, ...extra] } });
  const box = { a: msg(['SENT']), b: msg(['INBOX']), c: msg(['SENT'], [{ name: 'X-AI-Company', value: 'agent' }]), d: msg(['SENT'], [], 'me@example.com, x@example.com') };
  const f = async u => Response.json(u.includes('/token') ? { access_token: 't', expires_in: 3600 } : u.includes('?maxResults') ? { messages: Object.keys(box).map(id => ({ id })) } : box[u.match(/messages\/(\w)/)[1]]);
  const g = gmailClient({ clientId: 'i', clientSecret: 's', refreshToken: 'r', ownerEmail: 'me@example.com', fetch: f });
  assert.deepEqual((await g.orders([])).map(m => [m.id, m.mine]), [['a', true], ['b', false], ['c', false], ['d', false]]); assert.equal((await g.orders([]))[0].text, 'APPROVE');
  const raw = unb64(rawMail({ to: 'a@example.com', subject: 'नमस्ते दुनिया, यह लंबा विषय है\r\nBcc: x@example.com', text: 'हेलो' })); assert.ok(!/^Bcc/m.test(raw)); assert.ok(raw.split('\r\n').every(l => l.length <= 78));
  assert.throws(() => rawMail({ to: 'a@example.com\r\nBcc: b@example.com', subject: '', text: '' }));
});

test('admin sorts mail without AI and never keeps codes', async () => {
  const mails = [{ from: 'Bijli <b@example.com>', subject: 'Electricity bill due', snippet: '' }, { from: 'Naukri', subject: 'New job for you', snippet: '' }, { from: 'Bank', subject: 'Your OTP is 445566', snippet: '' }, { from: 'Dost', subject: 'Hi', snippet: '' }];
  const s = sortInbox(mails); assert.deepEqual([s.bills.length, s.jobs.length, s.secret, s.other], [1, 1, 1, 1]); assert.ok(!JSON.stringify(s).includes('445566'));
  const o = await office({ gmail: { mails } }), { id } = await o.co.create({ agent: 'admin', title: 'Inbox' }); assert.equal((await go(o, id)).status, 'done'); assert.equal(o.asked.length, 0);
});

test('without keys work waits politely; AI errors retry later, then fail; budget stops spending', async () => {
  const o = await office({ ai: null, gmail: null }), { id } = await o.co.create({ agent: 'script', title: 'K' }); let t = await go(o, id); assert.deepEqual([t.status, t.waiting], ['assigned', 'ai']);
  const p = await office({ ai: { work: () => { throw new Error('bad key AIzaSyABCDEF123456'); } } }), q = await p.co.create({ agent: 'script', title: 'K' });
  for (let i = 0; i < 3; i++) { t = await go(p, q.id); p.t += 60 * 60000; } assert.equal(t.status, 'failed'); assert.ok(!JSON.stringify(t.log).includes('ABCDEF')); assert.equal(redact('x GOCSPX-abc'), 'x GOCSPX-***');
  const b = await office(); b.cfg.company.limits.aiCallsPerDay = 0; const r = await b.co.create({ agent: 'script', title: 'K' }); assert.equal((await go(b, r.id, 2)).status, 'assigned'); assert.equal(b.asked.length, 0);
});

test('daily routines run once, on time, and the report counts the day', async () => {
  const o = await office({ routines: true }); o.t = Date.parse('2026-12-28T15:20:00Z'); await o.co.tick(); await o.co.tick();   // 20:50 IST
  const s = await o.co.state(); assert.deepEqual(s.tasks.map(t => [t.agent, t.status]), [['kuku', 'done']]); assert.match(o.owner.at(-1)[1], /Report 2026-12-28/);
  o.t += 864e5; await o.co.tick(); assert.equal((await o.co.state()).tasks.length, 2);
});

test('gemini: falls to the next model when busy, adds up tokens, key stays in the header', async () => {
  const urls = [], g = geminiClient({ key: 'SECRET', ai: readConfig().company.ai, fetch: async (u, o) => { urls.push(u); assert.equal(o.headers['x-goog-api-key'], 'SECRET'); return urls.length === 1 ? new Response('{}', { status: 429 }) : Response.json({ candidates: [{ content: { parts: [{ text: '{"ok":true}' }] } }], usageMetadata: { promptTokenCount: 5, candidatesTokenCount: 2, thoughtsTokenCount: 3 } }); } });
  const r = await g.ask({ system: 's', prompt: 'p', schema: {} }); assert.deepEqual([r.data.ok, r.in, r.out, urls.length], [true, 5, 5, 2]); assert.ok(!urls.join().includes('SECRET'));
});
