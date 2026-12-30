// One-time Gmail login: npm run gmail. Saves the refresh token to .env on this laptop and shows it nowhere else.
import { createServer } from 'node:http';
import { randomBytes, createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const file = fileURLToPath(new URL('../.env', import.meta.url)); if (existsSync(file)) process.loadEnvFile(file);
const { GMAIL_CLIENT_ID: id, GMAIL_CLIENT_SECRET: secret, OWNER_EMAIL: email } = process.env;
if (!id || !secret || !email) { console.error('.env mein GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET aur OWNER_EMAIL pehle bharo (README dekho).'); process.exit(1); }
const state = randomBytes(16).toString('hex'), verifier = randomBytes(32).toString('base64url');
const server = createServer(async (req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1'), say = t => res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }).end(t);
  if (!u.searchParams.has('state')) return res.writeHead(404).end();
  if (u.searchParams.get('state') !== state || !u.searchParams.get('code')) { say('Login nahi hua. Terminal dekho.'); console.error('Login nahi hua:', u.searchParams.get('error') || 'state galat'); process.exit(1); }
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ client_id: id, client_secret: secret, code: u.searchParams.get('code'), code_verifier: verifier, grant_type: 'authorization_code', redirect_uri: redirect }) }), d = await r.json();
  if (!d.refresh_token) { say('Token nahi mila. Terminal dekho.'); console.error('Google ne token nahi diya:', d.error || r.status); process.exit(1); }
  const me = await (await fetch('https://gmail.googleapis.com/gmail/v1/users/me/profile', { headers: { authorization: 'Bearer ' + d.access_token } })).json();
  if (me.emailAddress?.toLowerCase() !== email.toLowerCase()) { say('Yeh alag Gmail account hai. Terminal dekho.'); console.error('Login wala account OWNER_EMAIL se alag hai. Token save nahi kiya.'); process.exit(1); }
  const old = existsSync(file) ? readFileSync(file, 'utf8') : '', line = `GMAIL_REFRESH_TOKEN=${d.refresh_token}`;
  writeFileSync(file, /^GMAIL_REFRESH_TOKEN=.*$/m.test(old) ? old.replace(/^GMAIL_REFRESH_TOKEN=.*$/m, () => line) : `${old.trimEnd()}\n${line}\n`, { mode: 0o600 });
  say('Gmail jud gaya. Yeh tab band karo aur npm start chalao.'); console.log('Gmail jud gaya, token .env mein save hai.'); setTimeout(() => process.exit(0), 300);
});
let redirect;
server.listen(0, '127.0.0.1', () => {
  redirect = `http://127.0.0.1:${server.address().port}`;
  console.log('Yeh link browser mein kholo aur apne Gmail se login karo:\n\nhttps://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: id, redirect_uri: redirect, response_type: 'code', access_type: 'offline', prompt: 'consent', login_hint: email, state,
    scope: 'https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/gmail.readonly', code_challenge_method: 'S256', code_challenge: createHash('sha256').update(verifier).digest('base64url') }));
});
