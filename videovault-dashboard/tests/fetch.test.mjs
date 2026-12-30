import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { refresh } from '../scripts/fetch-data.mjs';

const old = JSON.parse(readFileSync(new URL('../data/data.json', import.meta.url)));
const now = Date.parse('2026-12-27T06:00:00Z');
const env = { IG_USER_ID: '1', IG_ACCESS_TOKEN: 'IGsecret', YT_CLIENT_ID: 'c', YT_CLIENT_SECRET: 'ytsecret', YT_REFRESH_TOKEN: 'r' };
const reply = (d, status = 200) => ({ ok: status < 400, status, json: async () => d });
const calls = [];
const fake = igDown => async url => {
  const u = new URL(url); calls.push(u);
  if (u.host === 'oauth2.googleapis.com') return reply({ access_token: 'a' });
  if (u.host === 'youtubeanalytics.googleapis.com') return reply({ rows: [['2026-12-20', 7], ['2026-12-23', 4]] });
  if (u.pathname.endsWith('/channels')) return reply({ items: [{ statistics: { subscriberCount: '11', videoCount: '92' }, contentDetails: { relatedPlaylists: { uploads: 'U' } } }] });
  if (u.pathname.endsWith('/playlistItems')) return reply({ items: [{ contentDetails: { videoId: 'x' } }, { contentDetails: { videoId: 'y' } }] });
  if (u.pathname.endsWith('/videos')) return reply({ items: [
    { id: 'x', snippet: { title: 'कहानी 😱 | Hindi Story #shorts', publishedAt: '2026-12-26T14:15:00Z' }, statistics: { viewCount: '5' }, status: { privacyStatus: 'public' } },
    { id: 'y', snippet: { title: 'Scheduled', publishedAt: '2026-12-26T15:00:00Z' }, statistics: {}, status: { privacyStatus: 'private' } }] });
  if (igDown) return reply({ error: { message: 'token IGsecret expired' } }, 400);
  if (u.pathname.endsWith('/1/media')) return reply({ data: [{ id: 'm1', caption: 'नई कहानी\nmore', media_product_type: 'REELS', permalink: 'https://www.instagram.com/reel/A/', timestamp: '2026-12-26T12:00:00+0000', like_count: 3 }, { id: 'm2', media_product_type: 'FEED', timestamp: '2026-11-01T12:00:00+0000' }] });
  if (u.pathname.endsWith('/m1/insights')) return reply({ data: [{ values: [{ value: 99 }] }] });
  if (u.pathname.endsWith('/1/insights')) return reply({ data: [{ total_value: { value: 500 } }] });
  return reply({ followers_count: 20 });
};

test('fresh numbers go in, your own settings stay', async () => {
  const { data, errors } = await refresh(old, env, { now, get: fake(false), slots: { '2026-12-27': { slot0: '12:40' } } });
  assert.deepEqual(errors, []);
  assert.deepEqual([data.company, data.schedule], [old.company, old.schedule]);
  assert.deepEqual([data.instagram.followers, data.instagram.reels30d, data.instagram.latestReels[0].title, data.instagram.latestReels[0].views], [20, 1, 'नई कहानी', 99]);
  assert.equal(data.instagram.topReel.views, 2536, 'the old record holder is kept until something beats it');
  assert.deepEqual([data.youtube.subscribers, data.youtube.videos, data.youtube.latestVideos.length, data.youtube.latestVideos[0].title], [11, 92, 1, 'कहानी 😱']);
  assert.equal(data.daily.length, 30);
  const d = Object.fromEntries(data.daily.map(x => [x.date, x]));
  assert.equal(data.daily.at(-1).date, '2026-12-26');
  assert.deepEqual([d['2026-12-17'].instagram, d['2026-12-26'].instagram], [3871, 500]);
  assert.deepEqual([d['2026-12-20'].youtube, d['2026-12-22'].youtube, d['2026-12-26'].youtube], [7, 0, null]);
  assert.equal(data.instagram.views30d, data.daily.reduce((a, x) => a + x.instagram, 0));
  assert.deepEqual(data.runs, [{ date: '2026-12-27', research: null, slot0: '12:40', slot1: null }]);
});

test('one service down: its old numbers stay and the key is not printed', async () => {
  const { data, errors, ok } = await refresh(old, env, { now, get: fake(true) });
  assert.deepEqual(ok, ['youtube']);
  assert.deepEqual(data.instagram, old.instagram);
  assert.equal(errors.length, 1);
  assert.ok(!errors[0].includes('IGsecret'), errors[0]);
});

test('no keys: nothing changes', async () => {
  const { data, errors } = await refresh(old, {}, { now, get: () => { throw new Error('should not be called'); } });
  assert.deepEqual(data, old);
  assert.equal(errors.length, 2);
});
