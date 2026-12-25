// The real website against the real local server (with pretend Gemini and Gmail): node tests/browser.mjs [name]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { start, readConfig } from '../server/local.mjs';
import { STORY } from '../demo/samples.mjs';

let pw; try { pw = await import('playwright'); } catch { pw = createRequire('/')('playwright'); }
const PASS = 'test-passcode-1', real = globalThis.fetch, mails = [];
globalThis.fetch = async (u, o) => {   // stand-ins for Google
  u = String(u); if (u.includes('oauth2')) return Response.json({ access_token: 't', expires_in: 3600 });
  if (u.includes('messages/send')) { mails.push(Buffer.from(JSON.parse(o.body).raw, 'base64url').toString()); return Response.json({ id: 'm' + mails.length }); }
  if (u.includes('gmail.googleapis')) return Response.json({ messages: [] });
  if (u.includes('generativelanguage')) { const p = JSON.parse(o.body).generationConfig.responseSchema.properties; return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(p.ok ? { ok: true, issues: [] } : p.lines ? STORY : { subject: 'Hello {{NAME}}', body: 'Hello {{NAME}},\nWould a 10 minute call work?' }) }] } }], usageMetadata: { promptTokenCount: 100, candidatesTokenCount: 50 } }); }
  return real(u, o);
};
const browser = await (pw.chromium || pw.default.chromium).launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const env = { OWNER_PASSCODE: PASS, GEMINI_API_KEY: 'k', GMAIL_CLIENT_ID: 'i', GMAIL_CLIENT_SECRET: 's', GMAIL_REFRESH_TOKEN: 'r', OWNER_EMAIL: 'owner@example.com' };
async function open({ w = 390, h = 844, hash = '#tasks', more = {}, signIn = true, e = env } = {}) {
  const s = await start({ port: 0, env: e, file: ':memory:', beat: 0 }), p = await browser.newPage({ viewport: { width: w, height: h }, ...more }); p.errors = []; p.s = s;
  p.on('pageerror', x => p.errors.push(x.message)); p.on('console', m => m.type() === 'error' && !/401/.test(m.text()) && p.errors.push(m.text()));
  await p.goto(s.url + hash); await p.waitForSelector('#login:not([hidden])');
  if (signIn) { await p.fill('#pass', PASS); await p.click('#login .go'); await p.waitForSelector('#bar:not([hidden])'); } return p;
}
const task = async (p, who, title, to) => { await p.click('#add'); await p.selectOption('#fWho', who); await p.fill('#fTitleIn', title); if (to) await p.fill('#fTo', to); await p.click('#form .go'); await p.waitForSelector(`.lane.approval .tile:has-text("${title}")`, { timeout: 20000 }); };

const tests = {
  async 'login: wrong passcode stays out, right one gets in'() {
    const p = await open({ signIn: false }); await p.fill('#pass', 'galat'); await p.click('#login .go'); await p.waitForFunction(() => /galat/.test(document.querySelector('#loginMsg').textContent)); assert.ok(await p.isHidden('#bar'));
    await p.fill('#pass', PASS); await p.click('#login .go'); await p.waitForSelector('#board .lane'); assert.equal(await p.locator('.lane').count(), 4); assert.deepEqual(p.errors, []);
  },
  async 'story: new task -> agent -> review -> approve -> done'() {
    const p = await open(); await task(p, 'script', 'Kahani ek'); assert.equal(await p.textContent('#todo'), '1');
    await p.click('.lane.approval .tile'); await p.waitForSelector('#task[open]'); assert.equal(await p.locator('#task .line').count(), STORY.lines.length); await p.click('#task .acts .go'); await p.waitForSelector('.lane.done .tile'); assert.ok(await p.isHidden('#todo'));
    await p.click('.lane.done .tile'); await p.waitForSelector('#task[open]'); const h = await p.textContent('#task .feed:last-of-type'); for (const x of ['bana', 'Kuku ne pass', 'approve']) assert.ok(h.includes(x), `${x} nahi mila: ${h}`); assert.deepEqual(p.errors, []);
  },
  async 'client mail: blanks block it, owner fills them, then exactly one mail leaves'() {
    const p = await open({ w: 1280, h: 800 }), out = () => mails.filter(m => /^To: shop@/m.test(m)); await task(p, 'sales', 'Outreach', 'shop@example.com'); assert.equal(out().length, 0);
    await p.click('.lane.approval .tile'); await p.waitForSelector('#task[open]'); await p.click('#task .acts .go'); await p.waitForFunction(() => /khaali jagah/.test(document.querySelector('#task .err').textContent)); assert.equal(out().length, 0);
    await p.fill('#mSub', 'Hello Ravi'); await p.fill('#mBody', 'Hello Ravi,\nWould a 10 minute call work?'); await p.click('#task .acts .go'); await p.waitForSelector('.lane.done .tile'); assert.equal(out().length, 1); assert.match(out()[0], /Subject: Hello Ravi/); assert.deepEqual(p.errors.filter(x => !/400/.test(x)), []);
  },
  async 'text from outside never runs as code'() {
    const p = await open(); await p.evaluate(async () => { await fetch('api/tasks', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ agent: 'claude', dept: 'dev', title: '<img src=x onerror="window.bad=1">', brief: '<script>window.bad=1</script>' }) }); await __app.refresh(); });
    await p.click('.tile'); await p.waitForSelector('#task[open]'); await p.waitForTimeout(300); assert.equal(await p.evaluate(() => window.bad), undefined); await p.click('#task .acts .go'); await p.waitForSelector('.lane.done .tile'); assert.deepEqual(p.errors, []);
  },
  async 'office: everybody has a desk, card opens, people hand work over, no sideways scroll'() {
    const p = await open({ hash: '#office' }); await p.waitForFunction(() => window.__office?.size, null, { timeout: 45000 }); const n = readConfig().agents.length + 1;
    assert.equal(await p.locator('.bub[data-agent]').count(), n);
    const r = await p.evaluate(() => { const o = __office, draw = o.r.render, bad = new Set(); let far = 0; o.r.render = () => {}; o.visit('script', 'kuku'); for (let i = 0; i < 9000; i++) { o.frame(0.05); if (i < 1500 && o.chars.find(c => c.id === 'script').f === 1) far = 1; for (const c of o.chars) if (![c.f, c.pos.x, c.pos.z].every(Number.isFinite) || Math.abs(c.pos.x) > 7.2 || Math.abs(c.pos.z) > 3.4 || (!c.riding && !Number.isInteger(c.f))) bad.add(c.id); } o.r.render = draw; o.dirty = true; return { bad: [...bad], far }; });
    assert.deepEqual(r, { bad: [], far: 1 });
    await p.$eval('.bub[data-agent=sales]', b => b.click()); assert.equal(await p.textContent('#cardName'), 'Sales Agent'); await p.click('#card .go'); assert.equal(await p.inputValue('#fWho'), 'sales'); assert.deepEqual(p.errors, []);
  },
  async 'every page fits 320, 390, 768 and 1280 px'() {
    const p = await open(); await task(p, 'script', 'Bahut-lamba-naam-'.repeat(6));
    for (const w of [320, 390, 768, 1280]) { await p.setViewportSize({ width: w, height: 800 }); for (const v of ['office', 'tasks', 'activity', 'reports', 'company']) { await p.evaluate(v => { location.hash = v; }, v); await p.waitForTimeout(120); assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), w, `${v} ${w}: ` + await p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth + 0.5).map(e => e.tagName + '.' + e.className).slice(0, 6).join())); } }
    assert.deepEqual(p.errors, []);
  },
  async 'without keys the site still works and says what is missing'() {
    const p = await open({ e: { OWNER_PASSCODE: PASS }, hash: '#company' }); assert.equal(await p.locator('#company .conn').first().locator('.off').count() >= 2, true); await p.evaluate(() => { location.hash = 'tasks'; });
    await p.click('#add'); await p.fill('#fTitleIn', 'Kahani'); await p.selectOption('#fWho', 'script'); await p.click('#form .go'); await p.waitForSelector('.lane.queue .tile:has-text("Gemini key")'); assert.deepEqual(p.errors, []);
  },
};
let bad = 0; const only = process.argv[2];
await Promise.all(Object.entries(tests).filter(([n]) => !only || n.includes(only)).map(async ([n, f]) => { try { await f(); console.log('ok   ' + n); } catch (e) { bad++; console.log('FAIL ' + n + '\n' + e.stack); } }));
await browser.close(); process.exit(bad ? 1 : 0);
