// Run the company on a laptop: npm start. Data goes to data/office.sqlite.
import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { sqlStore } from '../core/store.mjs';
import { open } from './setup.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, ''), WEB = join(ROOT, 'web');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
export const readConfig = () => Object.fromEntries(['company', 'departments', 'agents'].map(n => [n, JSON.parse(readFileSync(join(ROOT, 'config', n + '.json'), 'utf8'))]));
/** node:sqlite with the same few methods as Cloudflare D1. */
export const d1 = db => ({ prepare: sql => { const s = db.prepare(sql), make = a => ({ bind: (...b) => make(b), run: async () => { const r = s.run(...a); return { meta: { changes: Number(r.changes), last_row_id: r.lastInsertRowid } }; }, first: async () => s.get(...a) ?? null, all: async () => ({ results: s.all(...a) }) }); return make([]); } });

export async function start({ port = 8080, env = process.env, file = join(ROOT, 'data', 'office.sqlite'), beat = 60000, demoFiles = false } = {}) {
  if (file !== ':memory:') mkdirSync(join(file, '..'), { recursive: true });
  const db = new DatabaseSync(file), store = sqlStore(d1(db));
  env = { ...env }; const made = !env.OWNER_PASSCODE; if (made) env.OWNER_PASSCODE = randomBytes(9).toString('base64url');
  const channel = async () => { const f = join(ROOT, '..', 'videovault-dashboard', 'data', 'data.json'); return existsSync(f) ? JSON.parse(await readFile(f, 'utf8')) : null; };
  const { company, api } = await open({ cfg: readConfig(), store, env, channel });
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host}`);
      if (url.pathname.startsWith('/api/')) {
        const chunks = []; let size = 0; for await (const c of req) { size += c.length; if (size > 50000) return res.writeHead(413).end(); chunks.push(c); }
        const r = await api(new Request(url, { method: req.method, headers: Object.entries(req.headers).flatMap(([k, v]) => v === undefined ? [] : [[k, String(v)]]), body: chunks.length ? Buffer.concat(chunks) : undefined }));
        return res.writeHead(r.status, Object.fromEntries(r.headers)).end(await r.text());
      }
      let path = decodeURIComponent(url.pathname); if (path.endsWith('/')) path += 'index.html';
      const base = demoFiles && /^\/(core|config|demo)\//.test(path) ? ROOT : WEB, f = normalize(join(base, path));
      if (!f.startsWith(base + sep) || f.includes(sep + '.')) throw 0;
      const file = await readFile(f);
      res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(file);
    } catch { if (!res.headersSent) res.writeHead(404).end('Nahi mila'); }
  });
  await new Promise((ok, bad) => server.on('error', bad).listen(port, '127.0.0.1', ok));
  const timer = beat && setInterval(() => company.tick().catch(e => console.error(e.message)), beat);
  return { url: `http://localhost:${server.address().port}/`, passcode: made ? env.OWNER_PASSCODE : null, company, close: () => { clearInterval(timer); server.closeAllConnections(); server.close(); db.close(); } };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const env = join(ROOT, '.env'); if (existsSync(env)) process.loadEnvFile(env);
  start({ port: +process.env.PORT || 8080 }).then(s => {
    console.log(`Office khula hai: ${s.url}`);
    if (s.passcode) console.log(`Is baar ka passcode: ${s.passcode}   (apna rakhne ke liye .env mein OWNER_PASSCODE likho)`);
    s.company.tick();
  }, e => { console.error(e.message); process.exit(1); });
}
