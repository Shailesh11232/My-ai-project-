import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { istParts, istAt, parseDemo, hhmm, clock12, toMin } from '../js/clock.js';
import { dayPlan, statusOf, nextPublish, slotStage } from '../js/schedule.js';
import { TEAM } from '../js/team.js';

const { schedule } = JSON.parse(readFileSync(new URL('../data/data.json', import.meta.url)));
const at = (who, t, dow = 5) => statusOf(who, dayPlan(schedule, dow), toMin(t));

test('India time, also across midnight UTC', () => {
  const p = istParts(Date.parse('2026-12-24T20:00:00Z'));
  assert.deepEqual([p.date, p.dow, hhmm(p.min)], ['2026-12-25', 5, '01:30']);
  assert.equal(istAt(Date.parse('2026-12-24T20:00:00Z'), toMin('12:45')), Date.parse('2026-12-25T07:15:00Z'));
  assert.equal(clock12(toMin('19:45')), '7:45 PM');
  assert.equal(clock12(5), '12:05 AM');
});

test('demo override', () => {
  const now = Date.parse('2026-12-25T09:00:00Z');   // Friday
  const show = d => { const p = istParts(d.at); return `${p.date} ${hhmm(p.min)}`; };
  assert.equal(show(parseDemo('?demo=10:50', '', now)), '2026-12-25 10:50');
  assert.equal(show(parseDemo('?demo=mon-10:05', '', now)), '2026-12-28 10:05');
  assert.equal(show(parseDemo('?demo=2026-12-31T19:45', '', now)), '2026-12-31 19:45');
  assert.equal(show(parseDemo('', '#demo-1050', now)), '2026-12-25 10:50');
  assert.equal(show(parseDemo('', '#demo-mon-1005', now)), '2026-12-28 10:05');
  assert.equal(parseDemo('?demo=time', '', now).lapse, true);
  for (const bad of ['', '?demo=', '?demo=99:99', '?demo=abc-10:00', '?demo=<b>']) assert.equal(parseDemo(bad, '', now), null);
});

test('the right agent works at each time in the brief', () => {
  assert.equal(at('research', '08:46').state, 'break');
  assert.equal(at('research', '08:47').state, 'work');
  assert.equal(at('script', '10:41').state, 'work');
  assert.equal(at('render', '11:45').state, 'work');
  assert.match(at('publisher', '12:44').label, /uploading/);
  assert.deepEqual([at('publisher', '12:45').state, at('publisher', '12:45').progress], ['live', 100]);
  assert.match(at('script', '17:41').label, /Slot 2/);
  assert.equal(at('publisher', '19:45').state, 'live');
  assert.equal(at('render', '02:00').state, 'sleep');
});

test('weekly report only on Monday', () => {
  assert.match(at('analytics', '10:15', 1).label, /Weekly report/);
  assert.equal(at('analytics', '10:15', 2).state, 'break');
});

test('progress only goes up inside a job and nobody has two jobs at once', () => {
  for (let dow = 0; dow < 7; dow++) {
    const jobs = dayPlan(schedule, dow);
    for (const j of jobs) assert.ok(TEAM.some(t => t.id === j.who), j.who);
    for (const { id } of TEAM) {
      const mine = jobs.filter(j => j.who === id);
      mine.slice(1).forEach((j, i) => assert.ok(j.from >= mine[i].to, `${id}: "${mine[i].label}" overlaps "${j.label}"`));
      let prev = null;
      for (let m = 0; m < 1440; m++) {
        const s = statusOf(id, jobs, m);
        if (s.job && prev?.job === s.job) assert.ok(s.progress >= prev.progress);
        if (s.progress !== null) assert.ok(s.progress >= 0 && s.progress <= 100);
        prev = s;
      }
    }
  }
});

test('countdown and slot stage', () => {
  assert.deepEqual([nextPublish(schedule, toMin('12:00')).inMin, nextPublish(schedule, toMin('12:45')).slot], [45, 2]);
  const late = nextPublish(schedule, toMin('20:00'));
  assert.deepEqual([late.slot, late.tomorrow, late.inMin], [1, true, 16 * 60 + 45]);
  assert.equal(slotStage(schedule.slots[0], toMin('10:00')).stage, 'waiting');
  assert.equal(slotStage(schedule.slots[0], toMin('11:45')).stage, 'render');
  assert.equal(slotStage(schedule.slots[0], toMin('12:45')).stage, 'live');
});
