// The same company on Cloudflare's free plan: website + API + D1 database + a timer.
import company from '../config/company.json';
import departments from '../config/departments.json';
import agents from '../config/agents.json';
import { sqlStore } from '../core/store.mjs';
import { open } from './setup.mjs';

let ready;
const office = env => ready ??= open({
  cfg: { company, departments, agents }, store: sqlStore(env.DB), env,
  channel: async () => { if (!env.CHANNEL_DATA_URL) return null; const r = await fetch(env.CHANNEL_DATA_URL, { cf: { cacheTtl: 900 } }); return r.ok ? r.json() : null; },
}).catch(e => { ready = null; throw e; });

export default {
  async fetch(req, env) { return new URL(req.url).pathname.startsWith('/api/') ? (await office(env)).api(req) : env.ASSETS.fetch(req); },
  async scheduled(event, env, ctx) { ctx.waitUntil(office(env).then(o => o.company.tick())); },
};
