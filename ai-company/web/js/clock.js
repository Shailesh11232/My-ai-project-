// India time (IST = UTC+5:30, no daylight saving) and the ?demo= override.
const DAY = 86400000, IST = 330 * 60000;
export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Epoch ms -> { date:'2026-12-25', dow:5, min:647.5 } in India time. `min` = minutes since midnight. */
export function istParts(ms) {
  const d = new Date(ms + IST);
  return {
    date: d.toISOString().slice(0, 10),
    dow: d.getUTCDay(),
    min: (((ms + IST) % DAY) + DAY) % DAY / 60000,
  };
}

/** Epoch ms of an India clock time (minutes) on the India day that contains `ms`. */
export const istAt = (ms, min) => Math.floor((ms + IST) / DAY) * DAY - IST + min * 60000;

export const toMin = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); };
export const hhmm = min => {
  const m = ((Math.floor(min) % 1440) + 1440) % 1440;
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
};
export const clock12 = min => {
  const m = ((Math.floor(min) % 1440) + 1440) % 1440, h = Math.floor(m / 60);
  return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

/**
 * Reads the demo override. All of these work:
 *   ?demo=10:50              today at 10:50 India time (the clock keeps running)
 *   ?demo=mon-10:05          next Monday at 10:05
 *   ?demo=2026-12-28T10:05   an exact day
 *   ?demo=time               time-lapse: a full day in two minutes
 *   #demo-1050, #demo-mon-1005   the same, for hosts that drop the query string
 * Returns null, { at: epochMs } or { lapse: true }.
 */
export function parseDemo(search, hash, now) {
  let v = new URLSearchParams(search || '').get('demo');
  const h = /^#demo-(.+)$/.exec(hash || '');
  if (!v && h) v = h[1].replace(/(\d{2}):?(\d{2})$/, '$1:$2');
  if (!v) return null;
  v = v.trim().toLowerCase();
  if (v === 'time') return { lapse: true };
  const m = /^(?:(\d{4}-\d{2}-\d{2})t|([a-z]{3})[a-z]*-)?(\d{1,2}):(\d{2})$/.exec(v);
  if (!m || +m[3] > 23 || +m[4] > 59) return null;
  const min = +m[3] * 60 + +m[4];
  if (m[1]) {
    const at = Date.parse(m[1] + 'T00:00:00Z');
    return Number.isNaN(at) ? null : { at: at - IST + min * 60000 };
  }
  let base = now;
  if (m[2]) {
    const want = DAYS.findIndex(d => d.toLowerCase() === m[2]);
    if (want < 0) return null;
    base += ((want - istParts(now).dow + 7) % 7) * DAY;
  }
  return { at: istAt(base, min) };
}

/** The office clock. Live by default; can be moved for a demo and put back. */
export class OfficeClock {
  constructor(search = '', hash = '') {
    this.live();
    const d = parseDemo(search, hash, Date.now());
    if (d?.lapse) { this.speed = 720; this.demo = true; }
    else if (d) this.set(d.at);
  }
  live() { this.real0 = this.base = Date.now(); this.speed = 1; this.demo = false; }
  set(ms) { this.real0 = Date.now(); this.base = ms; this.speed = 1; this.demo = true; }
  setMinutes(min) { this.set(istAt(this.now(), min)); }
  now() { return this.base + (Date.now() - this.real0) * this.speed; }
}
