import test from 'node:test';
import assert from 'node:assert/strict';
import { start } from '../server/local.mjs';

test('the website is closed without the passcode and safe with it', async () => {
  const s = await start({ port: 0, env: { OWNER_PASSCODE: 'lamba-passcode' }, file: ':memory:', beat: 0 });
  const post = (p, b, h = {}) => fetch(s.url + 'api' + p, { method: 'POST', headers: { 'content-type': 'application/json', ...h }, body: JSON.stringify(b) });
  try {
    for (const p of ['state', 'log', 'tasks/1']) assert.equal((await fetch(s.url + 'api/' + p)).status, 401);
    assert.equal((await post('/tasks', { title: 'x', dept: 'dev' })).status, 401); assert.equal((await post('/login', { passcode: 'galat' })).status, 401);
    const r = await post('/login', { passcode: 'lamba-passcode' }), set = r.headers.get('set-cookie'), cookie = set.split(';')[0]; assert.equal(r.status, 200); assert.match(set, /HttpOnly; SameSite=Strict/);
    assert.equal((await post('/tasks', { title: 'x', dept: 'dev' }, { cookie, origin: 'https://evil.example' })).status, 403);
    assert.equal((await fetch(s.url + 'api/run', { method: 'POST', headers: { cookie }, body: '{}' })).status, 403);
    const t = await (await post('/tasks', { title: '<img src=x onerror=alert(1)>', dept: 'dev' }, { cookie })).json(); assert.equal(t.status, 'assigned');
    const st = await (await fetch(s.url + 'api/state', { headers: { cookie } })).json(); assert.equal(st.tasks.length, 1); assert.deepEqual(st.connected, { ai: false, gmail: false });
    assert.equal((await (await post('/tasks/1/decide', { act: 'complete' }, { cookie })).json()).status, 'done');
    assert.equal((await post('/tasks', { title: '' }, { cookie })).status, 400);
    assert.equal((await fetch(s.url + 'api/state', { headers: { cookie: cookie.replace(/office=\d/, 'office=9') } })).status, 401, 'badli hui cookie');
    for (const p of ['../.env', '%2e%2e/config/company.json', 'core/api.mjs', 'data/office.sqlite']) assert.equal((await fetch(s.url + p)).status, 404, p);
    for (let i = 0; i < 9; i++) await post('/login', { passcode: 'galat' }); assert.equal((await post('/login', { passcode: 'lamba-passcode' })).status, 429);
  } finally { s.close(); }
});
