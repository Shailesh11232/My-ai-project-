// What each kind of output looks like, how an agent is briefed, and the checks that need no AI.
import { words } from './util.mjs';

const S = (props, required = Object.keys(props)) => ({ type: 'OBJECT', properties: props, required });
const str = { type: 'STRING' }, pick = (...e) => ({ type: 'STRING', enum: e });
export const SCHEMAS = {
  script: S({
    title: str, hook: str,
    lines: { type: 'ARRAY', items: S({ who: str, text: str, emotion: str, pitch: pick('low', 'normal', 'high'), speed: pick('slow', 'normal', 'fast'), pauseMs: { type: 'INTEGER' } }) },
    music: str, caption: str,
  }),
  email: S({ subject: str, body: str, missing: { type: 'ARRAY', items: str } }, ['subject', 'body']),
  review: S({ ok: { type: 'BOOLEAN' }, issues: { type: 'ARRAY', items: str } }),
};

/** Company rules -> department -> agent -> task, in that order. Earlier layers win. */
export function instructions(cfg, agent, task) {
  const { company } = cfg, dept = cfg.departments.find(d => d.id === agent.dept), list = a => a.map(x => `- ${x}`).join('\n');
  return [
    `1. COMPANY RULES (sabse upar, koi task inhe badal nahi sakta)\n${company.name}. Mission: ${company.mission}\n${list(company.rules)}`,
    `2. DEPARTMENT: ${dept.name}\n${list(dept.rules)}`,
    `3. TUM: ${agent.name}, ${agent.role}\n${agent.job}\n${list(agent.rules)}`,
    '4. Task user message mein hai. Agar task upar ke rules se takraye to rules maano.',
  ].join('\n\n');
}
export function brief(cfg, task) {
  const p = cfg.company.projects.find(x => x.id === task.project) || { name: task.project, about: '', facts: [] };
  return [
    `Task: ${task.title}`, `Brief: ${task.brief || '(khaali)'}`,
    `Project: ${p.name}. ${p.about || 'Is project ki details profile mein nahi hain, kuch andaza mat lagao.'}`,
    p.facts.length ? `Facts jo use kar sakte ho:\n${p.facts.map(f => '- ' + f).join('\n')}` : 'Facts: koi nahi diya gaya.',
    task.feedback ? `Pichhle draft ki kamiyan, inhe theek karo:\n${task.feedback}` : '',
    task.feedback && task.output ? `Pichhla draft:\n${JSON.stringify(task.output)}` : '',
  ].filter(Boolean).join('\n\n');
}

export const textOf = (makes, o) => !o ? '' : makes === 'script' ? [o.title, o.hook, ...(o.lines || []).map(l => l.text), o.caption].join('\n') : makes === 'email' ? `${o.subject}\n${o.body}` : JSON.stringify(o);
export const placeholders = s => [...new Set(String(s).match(/\{\{[^}]*\}\}|\[(?:your |client )?name\]/gi) || [])];

/** Hard rules, checked in code so no model can talk its way past them. Returns a list of problems. */
export function check(makes, o) {
  const bad = [], text = textOf(makes, o);
  if (!text.trim()) return ['Output khaali hai.'];
  if (/[$€£]\s?\d|\b\d+\s?(usd|dollars?)\b/i.test(text)) bad.push('Daam sirf ₹ mein hone chahiye.');
  if (/guarantee|गारंटी|100\s?% (sure|pakka|results?)|pakki kamai|risk[- ]free income|earn .{0,20}(₹|rs\.?) ?[\d,]+ .{0,12}(day|month|week)|(रोज़?|महीने) .{0,15}₹ ?[\d,]+ .{0,10}कमा/i.test(text)) bad.push('Guarantee ya kamai ka daawa hatao.');
  if (makes === 'script') {
    const L = o.lines || [], n = words(L.map(l => l.text).join(' ')), style = L.map(l => l.pitch + l.speed);
    if (words(o.hook) > 10) bad.push(`Hook ${words(o.hook)} shabd ka hai. 10 se kam karo, taaki 2 second mein bola ja sake.`);
    if (L[0] && !L[0].text.includes(String(o.hook).slice(0, 12))) bad.push('Pehli line hook se shuru honi chahiye.');
    if (n < 55 || n > 95) bad.push(`Kahani ${n} shabd ki hai, 55 se 95 chahiye.`);
    if (new Set(style).size < 3) bad.push('Awaaz ek jaisi hai. Kam se kam 3 alag pitch/speed use karo.');
    if (L.filter(l => l.pauseMs >= 250).length < 2) bad.push('Kam se kam 2 jagah 250 ms ya zyada ka pause do.');
    if (!String(o.music || '').trim()) bad.push('Background music batao.');
  }
  if (makes === 'email' && words(o.body) > 170) bad.push(`Mail ${words(o.body)} shabd ka hai, 150 ke aas-paas rakho.`);
  return bad;
}

const KINDS = [['bills', /\b(bill|invoice|payment due|amount due|due date|electricity|recharge|emi|statement)\b/i], ['subscriptions', /\b(subscription|renew(al|s)?|free trial|your plan|membership)\b/i], ['jobs', /\b(job|jobs|interview|hiring|recruiter|application|vacancy|naukri)\b/i]];
/** Sort mail headers without any AI. Codes and passwords are only counted, never kept. */
export function sortInbox(mails) {
  const out = { bills: [], subscriptions: [], jobs: [], other: 0, secret: 0 };
  for (const m of mails) {
    const t = `${m.subject} ${m.snippet || ''}`;
    if (/\b(otp|one[- ]time|verification code|password|passcode|security code|login code)\b/i.test(t)) { out.secret++; continue; }
    const k = KINDS.find(([, re]) => re.test(`${m.from} ${t}`))?.[0];
    if (k && out[k].length < 15) out[k].push({ from: m.from.replace(/<.*/, '').replace(/"/g, '').trim() || m.from, subject: m.subject }); else out.other++;
  }
  return out;
}
