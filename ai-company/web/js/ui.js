// Tiny DOM helpers. Text always goes in as text, so nothing an agent or a mail says can become code.
export function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v === true) e.setAttribute(k, ''); else if (v !== null && v !== undefined && v !== false) e.setAttribute(k, v);
  e.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
  return e;
}
export const $ = id => document.getElementById(id);
export const num = n => typeof n === 'number' && Number.isFinite(n) ? n.toLocaleString('en-IN') : 'data pending';
export const inr = n => '₹' + (n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function when(ms, now) {
  const d = new Date(ms + 330 * 60000), t = new Date(now + 330 * 60000), h = d.getUTCHours(), time = `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  return d.toISOString().slice(0, 10) === t.toISOString().slice(0, 10) ? time : `${d.getUTCDate()} ${MON[d.getUTCMonth()]}, ${time}`;
}
export const secs = ms => ms === null || ms === undefined ? '–' : ms < 60000 ? `${Math.round(ms / 1000)} s` : `${Math.round(ms / 60000)} min`;
export function toast(text) { const t = $('toast'); t.textContent = text; t.classList.add('on'); clearTimeout(t.timer); t.timer = setTimeout(() => t.classList.remove('on'), 4500); }
