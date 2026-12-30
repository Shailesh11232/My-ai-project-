// The website's API. One owner, one passcode; nothing is readable without it.
import { hmac } from './util.mjs';
import { Refused, readable } from './company.mjs';

const json = (d, status = 200, headers = {}) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });
const DAY = 86400000;

export function createApi({ company, passcode, now = Date.now }) {
  const { store } = company;
  const secret = async () => { let s = await store.get('sessionSecret'); if (!s) { s = [...crypto.getRandomValues(new Uint8Array(32))].map(b => b.toString(16).padStart(2, '0')).join(''); await store.set('sessionSecret', s); } return s; };
  const sign = async exp => hmac(await secret(), `${exp}|${passcode}`);   // a new passcode logs everybody out
  const same = async (a, b) => { const s = await secret(); return await hmac(s, String(a)) === await hmac(s, String(b)); };
  const signedIn = async req => { const [exp, sig] = (req.headers.get('cookie')?.match(/(?:^|; )office=([^;]+)/)?.[1] || '').split('.'); return +exp > now() && !!sig && same(sig, await sign(exp)); };

  return async function handle(req) {
    const url = new URL(req.url), path = url.pathname.replace(/^\/api/, ''), post = req.method === 'POST';
    try {
      if (!passcode || passcode.length < 10) return json({ error: 'Server par OWNER_PASSCODE set nahi hai (kam se kam 10 akshar).' }, 503);
      const body = {};
      if (post) {   // other websites cannot press buttons here
        const origin = req.headers.get('origin');
        if (!/^application\/json/.test(req.headers.get('content-type') || '') || (origin && new URL(origin).host !== url.host)) return json({ error: 'Yeh request allowed nahi hai.' }, 403);
        const text = await req.text(); if (text.length > 20000) return json({ error: 'Bahut bada text.' }, 413);
        Object.assign(body, JSON.parse(text || '{}'));
      }
      const cookie = (v, age) => ({ 'set-cookie': `office=${v}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${url.protocol === 'https:' ? '; Secure' : ''}` });
      if (path === '/login' && post) {
        const t = await store.get('logins', { n: 0, until: 0 }), fresh = t.until > now() ? t : { n: 0, until: now() + 15 * 60000 };
        if (fresh.n >= 8) return json({ error: 'Bahut baar galat passcode. 15 minute baad try karo.' }, 429);
        await store.set('logins', { ...fresh, n: fresh.n + 1 });
        if (!await same(body.passcode || '', passcode)) { await company.log('login', 'Galat passcode se login ki koshish'); return json({ error: 'Passcode galat hai.' }, 401); }
        await store.set('logins', { n: 0, until: 0 }); await company.log('login', 'Owner ne login kiya', null, 'shailesh');
        const exp = now() + 14 * DAY; return json({ ok: true }, 200, cookie(`${exp}.${await sign(exp)}`, 14 * 86400));
      }
      if (!await signedIn(req)) return json({ error: 'login' }, 401);
      if (path === '/logout' && post) return json({ ok: true }, 200, cookie('', 0));
      if (path === '/state') return json(await company.state());
      if (path === '/log') return json(await store.listLog({ limit: 80, before: +url.searchParams.get('before') || 1e15 }));
      if (path === '/run' && post) return json(await company.tick());
      if (path === '/tasks' && post) return json(await company.create({ agent: body.agent, dept: body.dept, project: body.project, title: body.title, brief: body.brief, to: body.to }));
      const m = path.match(/^\/tasks\/(\d+)(\/decide)?$/);
      if (m && post && m[2]) { await company.decide(m[1], { act: body.act, note: body.note, seen: body.seen, edit: body.edit, via: 'site' }); return json(await full(m[1])); }
      if (m && !post) return json(await full(m[1]));
      return json({ error: 'Nahi mila' }, 404);
    } catch (e) {
      if (e instanceof Refused) return json({ error: e.message }, 400);
      if (e instanceof SyntaxError) return json({ error: 'Request samajh nahi aayi.' }, 400);
      console.error(e); return json({ error: 'Server mein gadbad hui.' }, 500);
    }
  };
  async function full(id) { const t = await company.detail(id); return { ...t, text: readable(t.makes, t.output) }; }
}
