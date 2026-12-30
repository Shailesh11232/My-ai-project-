// Gmail API with OAuth. Two doors for sending: the owner's own address, or one client after approval (see company.mjs).
import { b64, unb64 } from './util.mjs';

const oneLine = s => String(s).replace(/[\r\n]+/g, ' ').trim();
const mime = s => /^[\x20-\x7e]*$/.test(s) ? s : (s.match(/[\s\S]{1,11}/gu) || []).map(p => `=?UTF-8?B?${b64(p)}?=`).join('\r\n ');
export const isEmail = s => /^[^\s@<>,;:"()]+@[^\s@<>,;:"()]+\.[^\s@<>,;:"()]{2,}$/.test(s || '');
export function rawMail({ to, subject, text, agent = true }) {
  if (!isEmail(to)) throw new Error('Email address galat hai');
  return b64([`To: ${to}`, `Subject: ${mime(oneLine(subject))}`, ...(agent ? ['X-AI-Company: agent'] : []), 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', b64(text).replace(/.{76}/g, '$&\r\n')].join('\r\n')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function gmailClient({ clientId, clientSecret, refreshToken, ownerEmail, fetch: f = globalThis.fetch, now = Date.now }) {
  if (!clientId || !clientSecret || !refreshToken || !isEmail(ownerEmail)) return null;
  let tok = null, until = 0;
  const token = async () => {
    if (tok && now() < until) return tok;
    const r = await f('https://oauth2.googleapis.com/token', { method: 'POST', signal: AbortSignal.timeout(20000), body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken, grant_type: 'refresh_token' }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error === 'invalid_grant' ? 'Gmail login expire ho gaya, npm run gmail dobara chalao' : `Gmail login: ${r.status} ${d.error || ''}`);
    tok = d.access_token; until = now() + ((d.expires_in || 3600) - 120) * 1000; return tok;
  };
  const api = async (path, body) => {
    const r = await f('https://gmail.googleapis.com/gmail/v1/users/me/' + path, { method: body ? 'POST' : 'GET', signal: AbortSignal.timeout(20000), headers: { authorization: 'Bearer ' + await token(), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body && JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`Gmail ${r.status}: ${d.error?.message || ''}`);
    return d;
  };
  const list = async (q, max) => (await api(`messages?maxResults=${max}&q=${encodeURIComponent(q)}`)).messages || [];
  const head = (m, n) => m.payload?.headers?.find(h => h.name.toLowerCase() === n)?.value || '';
  const plain = p => !p ? '' : p.mimeType === 'text/plain' && p.body?.data ? unb64(p.body.data) : (p.parts || []).map(plain).find(Boolean) || '';
  return {
    ownerEmail,
    async toOwner(subject, text) { return (await api('messages/send', { raw: rawMail({ to: ownerEmail, subject, text }) })).id; },
    async toClient(to, subject, text) { return (await api('messages/send', { raw: rawMail({ to, subject, text, agent: false }) })).id; },
    /** Orders the owner mailed to themselves. The SENT label is set by Google only on mail written from this very account, so a forged "From" cannot give orders. */
    async orders(seen) {
      const out = [];
      for (const { id } of await list(`in:sent to:${ownerEmail} subject:"AI-COMPANY" newer_than:2d`, 25)) {
        if (seen.includes(id)) continue;
        const m = await api(`messages/${id}?format=full`), to = head(m, 'to').match(/[^\s<>,"]+@[^\s<>,"]+/g) || [];
        const mine = m.labelIds?.includes('SENT') && !head(m, 'x-ai-company') && to.length === 1 && to[0].toLowerCase() === ownerEmail.toLowerCase();
        out.push({ id, mine, subject: head(m, 'subject'), text: mine ? plain(m.payload) : '' });
      }
      return out;
    },
    /** Sender, subject and Google's short snippet of the last day. Never the full mail. */
    async lastDay() {
      const ids = await list('in:inbox newer_than:1d -subject:"AI-COMPANY"', 40), out = [];
      for (let i = 0; i < ids.length; i += 8) out.push(...await Promise.all(ids.slice(i, i + 8).map(async ({ id }) => { const m = await api(`messages/${id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject`); return { from: head(m, 'from'), subject: head(m, 'subject'), snippet: m.snippet || '' }; })));
      return out;
    },
  };
}

/** "[AI-COMPANY][Sales][T-0012] ..." + first line APPROVE / REJECT why / CHANGES what, or "[AI-COMPANY][Sales] NEW title". */
export function parseOrder({ subject, text }) {
  const first = String(text).split(/\r?\n/).map(l => l.trim()).find(Boolean) || '', id = subject.match(/\[AI-COMPANY\]\s*\[[^\]]+\]\s*\[T-(\d+)\]/i), fresh = subject.match(/^\s*\[AI-COMPANY\]\s*\[([^\]]+)\]\s*NEW:?\s+(.+)$/i);
  if (fresh) return { act: 'new', dept: fresh[1].trim().toLowerCase(), title: fresh[2].trim(), brief: String(text).trim() };
  const c = first.match(/^(approve|reject|changes)\b[:\s-]*(.*)$/i);
  return id && c ? { act: c[1].toLowerCase(), id: +id[1], note: c[2] } : null;
}
