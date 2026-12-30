// The real company engine running inside the browser with memory storage and canned answers. Sends and saves nothing.
import { memoryStore } from '../core/store.mjs';
import { createCompany, Refused, readable } from '../core/company.mjs';
import { STORY, MAIL } from './samples.mjs';

export async function connect() {
  const get = async p => (await fetch(new URL(p, import.meta.url))).json(), [company, departments, agents] = await Promise.all(['company', 'departments', 'agents'].map(n => get(`../config/${n}.json`)));
  const channel = await get('./channel.json').catch(() => null), store = memoryStore(); let shift = -5 * 3600e3, slow = 0, n = 0;
  company.routines = company.routines.map(r => ({ ...r, on: false })); const list = structuredClone(company.routines);
  const ai = { ask: async q => { await new Promise(r => setTimeout(r, slow)); const p = q.schema.properties; return { data: structuredClone(p.ok ? { ok: true, issues: [] } : p.lines ? STORY : MAIL), in: 1400, out: p.ok ? 60 : 700, model: 'demo' }; } };
  const gmail = { toOwner: async () => 'demo' + ++n, toClient: async () => 'demo', orders: async () => [], lastDay: async () => [{ from: 'Bijli Vibhag', subject: 'Electricity bill due 28 Dec', snippet: '' }, { from: 'Job Portal', subject: '3 new Java developer jobs', snippet: '' }, { from: 'Cloud Storage', subject: 'Your subscription renews soon', snippet: '' }, { from: 'Bank', subject: 'OTP', snippet: '' }] };
  const co = createCompany({ cfg: { company, departments, agents }, store, ai, gmail, channel: async () => channel, now: () => Date.now() + shift });
  const step = async (t, min) => { const { id } = await co.create(t); await co.tick(); shift += min * 60e3; return id; };
  await step({ agent: 'admin', project: 'office', title: 'Aaj ka Gmail summary', by: 'schedule' }, 45);
  const id = await step({ agent: 'script', project: 'videovault', title: 'Jhooth bolo to ud jaao', brief: 'Magical-rule kahani, maa aur Golu.' }, 40); await co.decide(id, { act: 'approve', seen: (await co.detail(id)).stamp });
  await step({ agent: 'sales', project: 'printparchi', title: 'PrintParchi: pehla outreach mail', brief: 'Ek local shop ke liye chhota sa mail.', to: 'shop@example.com' }, 60);
  await step({ agent: 'claude', project: 'office', title: 'Voice settings mein pitch aur pause jodna', brief: 'Script ke pitch, speed aur pause ko voiceover tak pahunchana.' }, 60);
  await step({ agent: 'script', project: 'videovault', title: 'Kal ke lunch slot ki kahani', brief: 'Naya magical rule, aakhri second mein twist.' }, 30);
  await step({ agent: 'kuku', dept: 'dev', project: 'office', title: 'Daily report' }, 0); shift = 0; slow = 9000;
  setTimeout(() => co.create({ agent: 'script', project: 'videovault', title: 'Shaam wali kahani', brief: 'Dosti par, comedy ke saath.' }), 7000);
  setInterval(() => co.tick(), 2500);
  const full = async id => { const t = await co.detail(id); return { ...t, text: readable(t.makes, t.output) }; };
  return async (path, body) => {
    try {
      const m = path.match(/^\/tasks\/(\d+)(\/decide)?$/);
      if (path === '/state') { const s = await co.state(); s.company.routines = list.map(r => ({ ...r, on: true })); return s; }
      if (path.startsWith('/log')) return store.listLog({ limit: 80, before: +path.split('=')[1] || 1e15 });
      if (path === '/run') return co.tick();
      if (path === '/tasks') return await co.create({ ...body, by: 'owner' });
      if (m) { if (m[2]) await co.decide(m[1], { ...body, via: 'site' }); return await full(m[1]); }
    } catch (e) { if (!(e instanceof Refused)) console.error(e); throw e; }
    throw new Error('Demo mein nahi hai');
  };
}
