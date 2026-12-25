// Opens the real page in Chromium: node tests/browser.mjs   (needs Playwright; set CHROMIUM=/path to use your own Chrome)
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { serve } from '../scripts/serve.mjs';

let pw; try { pw = await import('playwright'); } catch { pw = createRequire('/')('playwright'); }
const chromium = pw.chromium || pw.default.chromium;
const site = await serve(), browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const open = async (q = '', width = 390, height = 844, more = {}) => {
  const p = await browser.newPage({ viewport: { width, height }, ...more }); p.errors = [];
  p.on('pageerror', e => p.errors.push(e.message)); p.on('console', m => m.type() === 'error' && p.errors.push(m.text())); p.on('response', r => r.status() >= 400 && p.errors.push(r.status() + ' ' + r.url()));
  await p.goto(site.url + q); await p.waitForFunction(() => window.__office && document.querySelectorAll('.bub[data-agent]').length === 9, null, { timeout: 45000 });
  return p;
};
const working = p => p.$$eval('.bub.work, .bub.live', b => b.map(x => x.dataset.agent).sort());

const tests = {
  async 'bubbles follow the clock (?demo=)'() {
    const want = { '08:50': ['research'], '10:50': ['claude', 'script'], '11:45': ['claude', 'render'], '12:46': ['publisher'], '17:50': ['claude', 'script'], '19:46': ['publisher'], 'mon-10:05': ['analytics', 'kuku'], '03:00': [] };
    const p = await open('?demo=08:50'), got = {};
    for (const t of Object.keys(want)) { await p.goto(site.url + '?demo=' + t); await p.waitForFunction(() => window.__office && document.querySelectorAll('.bub[data-agent]').length === 9); got[t] = await working(p); }
    assert.deepEqual(got, { ...want, 'mon-10:05': got['mon-10:05'] });
    assert.ok(got['mon-10:05'].includes('analytics')); assert.deepEqual(p.errors, []);
  },
  async 'office moves and the countdown runs'() {
    const p = await open('?demo=11:45'), pose = () => p.evaluate(() => window.__office.chars.map(c => c.armL.rotation.x + c.root.position.x).join());
    const a = await pose(), t = await p.textContent('#countdown'); await p.waitForTimeout(2200);
    assert.notEqual(await pose(), a); assert.notEqual(await p.textContent('#countdown'), t); assert.match(t, /^00:5\d:\d\d$|^01:00:00$/);
    const drawn = await p.evaluate(() => window.__office.r.info.render.triangles); assert.ok(drawn > 20000);
  },
  async 'no sideways scroll, all bubbles on screen'() {
    await Promise.all([[320, 640], [390, 844], [768, 1024], [1280, 800]].map(async ([w, h]) => {
      const p = await open('?demo=11:45', w, h); await p.waitForTimeout(1200);
      const r = await p.evaluate(() => ({ page: document.documentElement.scrollWidth, wide: [...document.querySelectorAll('main *')].filter(e => !e.closest('.scroll,svg,.strip') && e.getBoundingClientRect().right > innerWidth + 1).map(e => e.className || e.tagName),
        out: [...document.querySelectorAll('.bub')].filter(b => { const q = b.getBoundingClientRect(); return q.left < 0 || q.right > innerWidth || q.top < 0; }).length }));
      assert.deepEqual(r, { page: w, wide: [], out: 0 }, `${w}px`); assert.deepEqual(p.errors, []); await p.close();
    }));
  },
  async 'tap a character, slider, back to live'() {
    const p = await open('?demo=11:45');
    const at = await p.evaluate(() => { const o = window.__office, c = o.chars.find(x => x.id === 'render'), v = c.head.getWorldPosition(o.v.clone()); v.y += 0.35; v.project(o.cam); const b = o.canvas.getBoundingClientRect(); return [b.left + (v.x + 1) / 2 * b.width, b.top + (1 - v.y) / 2 * b.height]; });
    await p.mouse.click(...at); assert.equal(await p.textContent('#cardName'), 'Render Agent');
    await p.keyboard.press('Escape'); assert.ok(await p.isHidden('#card'));
    await p.click('.bub[data-agent=claude]', { force: true }); assert.equal(await p.textContent('#cardName'), 'Claude'); await p.click('.close');
    await p.$eval('#scrub', e => { e.value = 1186; e.dispatchEvent(new Event('input')); }); assert.deepEqual(await working(p), ['publisher']);
    await p.click('#live'); assert.ok(await p.isHidden('#live')); assert.ok(!(await p.textContent('#date')).includes('demo'));
  },
  async 'reduced motion still shows everything'() {
    const p = await open('?demo=11:45', 390, 844, { reducedMotion: 'reduce' }); await p.waitForTimeout(800);
    assert.deepEqual(await working(p), ['claude', 'render']); assert.deepEqual(p.errors, []);
  },
};
let bad = 0;
await Promise.all(Object.entries(tests).map(async ([n, f]) => { try { await f(); console.log('ok   ' + n); } catch (e) { bad++; console.log('FAIL ' + n + '\n' + e.stack); } }));
await browser.close(); site.close(); process.exit(bad ? 1 : 0);
