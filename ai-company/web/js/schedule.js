// Turns the clock + the "schedule" block of data.json into who is doing what. No DOM and no 3D here, so it is easy to test.
import { toMin, DAYS } from './clock.js';

/** Every job of a day, in minutes since midnight. dow: 0 = Sunday. */
export function dayPlan(schedule, dow) {
  const jobs = [];
  const add = (who, from, to, label, hi, kind = 'work') => { if (to > from) jobs.push({ who, from, to, label, hi, kind }); };
  const research = toMin(schedule.research);
  const slots = schedule.slots.map((s, i) => ({ ...s, i, g: toMin(s.generate), p: toMin(s.publish) }));

  add('research', research, research + 58, 'Trends research', 'नए आइडिया ढूँढना');
  if (slots[0]) add('kuku', research + 58, slots[0].g, 'Picking 2 stories', 'आज की 2 कहानियाँ चुनना');

  for (const s of slots) {
    const at = f => s.g + (s.p - s.g) * f, n = `Slot ${s.i + 1}`;
    add('script', at(0), at(0.2), `${n}: writing script`, 'स्क्रिप्ट लिखना');
    add('voice', at(0.2), at(0.34), `${n}: Hindi voiceover`, 'आवाज़ रिकॉर्ड करना');
    add('render', at(0.34), at(0.84), `${n}: rendering video`, 'वीडियो रेंडर करना');
    add('claude', at(0), at(0.9), `${n}: watching pipeline`, 'पाइपलाइन पर नज़र');
    add('kuku', at(0.84), at(0.93), `${n}: quality check`, 'वीडियो चेक करना');
    add('publisher', at(0.93), s.p, `${n}: uploading`, 'अपलोड करना');
    add('publisher', s.p, s.p + 12, `${n} is live`, 'वीडियो लाइव!', 'live');
    add('analytics', s.p + 12, s.p + 45, `${n}: first views`, 'पहले व्यूज़ देखना');
  }
  const [a, b] = slots;
  if (a && b && b.g - a.p > 120) {   // the quiet afternoon between the two slots
    add('claude', a.p + 45, b.g - 45, 'Code + PR review', 'कोड और PR');
    add('research', a.p + 60, a.p + 130, 'Noting viral patterns', 'वायरल पैटर्न');
  }
  const last = slots[slots.length - 1];
  if (last) {
    add('kuku', last.p + 45, last.p + 75, 'Daily report', 'आज की रिपोर्ट');
    add('shailesh', last.p + 75, last.p + 105, 'Reading the report', 'रिपोर्ट पढ़ना');
  }
  if (slots[0]) add('shailesh', slots[0].g - 30, slots[0].g, 'Approving stories', 'कहानी अप्रूव करना');
  const r = schedule.report;
  if (r && DAYS[dow] === r.day) add('analytics', toMin(r.time), toMin(r.time) + 60, 'Weekly report', 'हफ़्ते की रिपोर्ट');
  return jobs.sort((x, y) => x.from - y.from);
}

const NIGHT_FROM = 22 * 60 + 30, NIGHT_TO = 7 * 60 + 30;

/** What one person is doing now: { state:'work'|'live'|'break'|'sleep', label, hi, progress, job, next } */
export function statusOf(who, jobs, min) {
  const mine = jobs.filter(j => j.who === who);
  const job = mine.find(j => min >= j.from && min < j.to);
  const next = mine.find(j => j.from > min) || null;
  if (job) {
    const progress = job.kind === 'live' ? 100 : Math.min(99, Math.floor((min - job.from) / (job.to - job.from) * 100));
    return { state: job.kind, label: job.label, hi: job.hi, progress, job, next };
  }
  if (min >= NIGHT_FROM || min < NIGHT_TO) return { state: 'sleep', label: 'Off duty', hi: 'आराम', progress: null, job: null, next };
  return { state: 'break', label: 'Chai break', hi: 'चाय ब्रेक', progress: null, job: null, next };
}

/** The next publish: { slot, title, inMin } where inMin counts down in minutes. */
export function nextPublish(schedule, min) {
  const list = schedule.slots.map((s, i) => ({ ...s, slot: i + 1, p: toMin(s.publish) })).sort((x, y) => x.p - y.p);
  if (!list.length) return null;
  const s = list.find(x => x.p > min);
  return s ? { ...s, inMin: s.p - min, tomorrow: false } : { ...list[0], inMin: list[0].p + 1440 - min, tomorrow: true };
}

/** Where slot i stands by the clock. */
export function slotStage(slot, min) {
  const g = toMin(slot.generate), p = toMin(slot.publish);
  if (min < g) return { stage: 'waiting', progress: 0 };
  if (min >= p) return { stage: 'live', progress: 100 };
  const f = (min - g) / (p - g);
  return { stage: f < 0.2 ? 'script' : f < 0.34 ? 'voice' : f < 0.84 ? 'render' : f < 0.93 ? 'check' : 'upload', progress: Math.floor(f * 100) };
}
