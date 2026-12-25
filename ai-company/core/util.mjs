// Small shared helpers. Works in Node, Cloudflare Workers and the browser.
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const ist = ms => { const d = new Date(ms + 330 * 60000); return { date: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes(), day: DAYS[d.getUTCDay()], time: d.toISOString().slice(11, 16) }; };
export const toMin = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
export const code = id => 'T-' + String(id).padStart(4, '0');
export const words = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
export const clip = (s, n) => { s = String(s ?? ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
export const hmac = async (key, s) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), new TextEncoder().encode(s)));
export const b64 = s => { let o = ''; for (const c of new TextEncoder().encode(s)) o += String.fromCharCode(c); return btoa(o); };
export const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
/** Hide anything that looks like a key before it reaches a log. */
export const redact = s => clip(String(s).replace(/(AIza|GOCSPX-|ya29\.|1\/\/)[\w.-]+/g, '$1***').replace(/((?:key|token|secret|authorization)["'=: ]+)[^\s"'&]+/gi, '$1***'), 300);
