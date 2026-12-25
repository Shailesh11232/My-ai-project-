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
/** Fast-forward the scene without drawing it. */
const skip = (p, sec) => p.evaluate(n => { const o = window.__office, draw = o.r.render; o.r.render = () => {}; for (let i = 0; i < n * 20; i++) o.frame(0.05); o.r.render = draw; o.dirty = true; }, sec);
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
    const p = await open('?demo=11:45'); await skip(p, 6);
    const at = await p.evaluate(() => { const o = window.__office, c = o.chars.find(x => x.id === 'render').root.position, b = o.canvas.getBoundingClientRect(), q = o.toScreen(c.x, c.y + 1.4, c.z); return [b.left + q.x, b.top + q.y]; });
    await p.mouse.click(...at); assert.equal(await p.textContent('#cardName'), 'Render Agent');
    await p.keyboard.press('Escape'); assert.ok(await p.isHidden('#card'));
    await p.$eval('.bub[data-agent=claude]', b => b.click()); assert.equal(await p.textContent('#cardName'), 'Claude'); await p.click('.close');
    await p.$eval('#scrub', e => { e.value = 1186; e.dispatchEvent(new Event('input')); }); assert.deepEqual(await working(p), ['publisher']);
    await p.click('#live'); assert.ok(await p.isHidden('#live')); assert.ok(!(await p.textContent('#date')).includes('demo'));
  },
  async 'drag turns the office, buttons fly to a floor, tour, publish button, pause'() {
    const p = await open('?demo=11:45'); await skip(p, 6);
    const cam = () => p.evaluate(() => { const c = window.__office.rig.cur; return { yaw: c.yaw, y: c.y, u: window.__office.rig.u.yaw }; });
    await p.mouse.move(60, 620); await p.mouse.down(); await p.mouse.move(160, 620, { steps: 4 }); await p.mouse.up();
    assert.ok((await cam()).u < -0.3, 'drag turns the view'); assert.ok(await p.isHidden('#hint'));
    await p.click('[data-look="3"]'); await skip(p, 5); assert.ok(Math.abs((await cam()).y - (1.5 + 3 * 3.7 + 1.45)) < 0.3, 'camera is at the top floor');
    await p.click('#tour'); assert.equal(await p.getAttribute('#tour', 'aria-pressed'), 'true'); await skip(p, 4); assert.ok((await cam()).y < 5); await p.click('#tour');
    await p.click('[data-look="0"]'); await skip(p, 5);
    await p.evaluate(() => { const o = window.__office, q = o.button.position, s = o.toScreen(q.x, q.y, q.z), b = o.canvas.getBoundingClientRect(); o.tap(b.left + s.x, b.top + s.y); });
    assert.ok(await p.evaluate(() => window.__office.confetti.life > 0)); assert.match(await p.textContent('.bub[data-agent=publisher]'), /Party/);
    await p.click('#motion'); const pose = () => p.evaluate(() => window.__office.time), a = await pose(); await p.waitForTimeout(500); assert.equal(await pose(), a);
    await p.click('#full'); assert.equal(await p.$eval('#hero', h => Math.round(h.getBoundingClientRect().height)), 844); await p.click('#full'); assert.deepEqual(p.errors, []);
  },
  async 'twenty minutes of office life: nobody gets stuck, everyone stays indoors'() {
    const p = await open('?demo=13:35');
    const r = await p.evaluate(() => {
      const o = window.__office, draw = o.r.render, bad = new Set(), rides = new Set(), stuck = new Map(); let chats = 0, longest = 0; o.r.render = () => {};
      for (let i = 0; i < 24000; i++) {
        o.frame(0.05);
        for (const c of o.chars) {
          const q = c.root.position; if (![q.x, q.y, q.z, c.f].every(Number.isFinite) || Math.abs(c.pos.x) > 7.2 || Math.abs(c.pos.z) > 3.4 || c.f < 0 || c.f > 3) bad.add(c.id);
          if (!c.riding && !Number.isInteger(c.f)) bad.add(c.id + ' between floors');
          if (c.riding) rides.add(c.id); if (c.act.kind === 'chat' && !c.steps.length) chats++;
          const n = c.steps.length && c.state !== 'work' ? (stuck.get(c) || 0) + 1 : 0; stuck.set(c, n); longest = Math.max(longest, n / 20);
        }
      }
      o.r.render = draw; return { bad: [...bad], rides: rides.size, chats, longest };
    });
    assert.deepEqual(r.bad, []); assert.ok(r.rides >= 4, `${r.rides} people used the lift`); assert.ok(r.chats > 500); assert.ok(r.longest < 90, `a walk took ${r.longest}s`);
  },
  async 'reduced motion: everything shows, play button starts it'() {
    const p = await open('?demo=11:45', 390, 844, { reducedMotion: 'reduce' }); await p.waitForTimeout(500);
    assert.deepEqual(await working(p), ['claude', 'render']);
    const time = () => p.evaluate(() => window.__office.time); assert.equal(await time(), 0);
    await p.click('#motion'); await p.waitForTimeout(700); assert.ok(await time() > 0); assert.deepEqual(p.errors, []);
  },
};
let bad = 0;
const only = process.argv[2];   // node tests/browser.mjs drag   runs just the matching tests
await Promise.all(Object.entries(tests).filter(([n]) => !only || n.includes(only)).map(async ([n, f]) => { try { await f(); console.log('ok   ' + n); } catch (e) { bad++; console.log('FAIL ' + n + '\n' + e.stack); } }));
await browser.close(); site.close(); process.exit(bad ? 1 : 0);
