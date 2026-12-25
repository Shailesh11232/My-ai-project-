// Gets fresh numbers from Instagram and YouTube and writes them into data/data.json.
// Keys come from environment variables only (the same names as the youtube-agents secrets):
//   IG_USER_ID, IG_ACCESS_TOKEN, YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN
// "company" and "schedule" in data.json are never touched. If one service fails, its old numbers stay.
import { readFile, writeFile, rename } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { istParts } from '../js/clock.js';

const DAY = 86400000, IG_VERSION = 'v24.0';
const lastDays = (now, n) => Array.from({ length: n }, (_, i) => istParts(now - (n - i) * DAY).date);   // full days only: up to yesterday

async function json(get, url, opts) {
  const r = await get(url, { ...opts, signal: AbortSignal.timeout(60000) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.error) throw new Error(`${r.status} ${d.error_description || d.error?.message || d.error || 'no reply'}`);
  return d;
}

export async function instagram(env, old, now, get = fetch) {
  const token = env.IG_ACCESS_TOKEN.trim(), host = token.startsWith('IG') ? 'graph.instagram.com' : 'graph.facebook.com';
  const api = (path, params) => json(get, `https://${host}/${IG_VERSION}/${path}?${new URLSearchParams({ ...params, access_token: token })}`);
  const uid = env.IG_USER_ID.trim(), ig = old.instagram || {};
  const { followers_count } = await api(uid, { fields: 'followers_count' });

  const reels = [];
  for (let after = '', page = 0; page < 6; page++) {
    const r = await api(`${uid}/media`, { fields: 'id,caption,media_product_type,permalink,timestamp,like_count', limit: 50, ...(after && { after }) });
    reels.push(...(r.data || []).filter(m => m.media_product_type === 'REELS'));
    after = r.paging?.next ? r.paging.cursors?.after : '';
    if (!after || Date.parse(r.data.at(-1).timestamp) < now - 30 * DAY) break;
  }
  const recent = reels.filter(m => Date.parse(m.timestamp) >= now - 30 * DAY), rows = [];
  const topOld = ig.topReel && reels.find(m => m.permalink === ig.topReel.url);
  for (const m of new Set([...reels.slice(0, 25), ...(topOld ? [topOld] : [])])) {
    const v = await api(`${m.id}/insights`, { metric: 'views' }).catch(() => null);   // a brand-new reel may have no insights yet
    const views = v?.data?.[0]?.values?.[0]?.value ?? v?.data?.[0]?.total_value?.value ?? null;
    rows.push({ title: (m.caption || 'Reel').split('\n')[0].slice(0, 90), url: m.permalink, views, likes: m.like_count ?? null, postedAt: m.timestamp });
  }
  const top = [...rows, ...(ig.topReel && !topOld ? [ig.topReel] : [])].filter(r => r.views !== null).sort((a, b) => b.views - a.views)[0];

  /* account views, one call per day; only days we don't have yet plus the last 3 (they still move) */
  const have = new Map((old.daily || []).map(d => [d.date, d.instagram])), days = lastDays(now, 30), daily = {};
  for (const [i, date] of days.entries()) {
    if (i < 27 && typeof have.get(date) === 'number') { daily[date] = have.get(date); continue; }
    const since = Date.parse(date + 'T00:00:00+05:30') / 1000;
    const v = await api(`${uid}/insights`, { metric: 'views', period: 'day', metric_type: 'total_value', since, until: since + 86400 });
    daily[date] = v.data?.[0]?.total_value?.value ?? have.get(date) ?? null;
  }
  return { daily, block: { followers: followers_count ?? ig.followers ?? null, views30d: sum(daily), reels30d: recent.length, topReel: top || null, latestReels: rows.slice(0, 6) } };
}

export async function youtube(env, old, now, get = fetch) {
  const { access_token } = await json(get, 'https://oauth2.googleapis.com/token', {
    method: 'POST', body: new URLSearchParams({ client_id: env.YT_CLIENT_ID.trim(), client_secret: env.YT_CLIENT_SECRET.trim(), refresh_token: env.YT_REFRESH_TOKEN.trim(), grant_type: 'refresh_token' }),
  });
  const api = (url, params) => json(get, `${url}?${new URLSearchParams(params)}`, { headers: { authorization: `Bearer ${access_token}` } });
  const base = 'https://www.googleapis.com/youtube/v3/', yt = old.youtube || {};
  const ch = (await api(base + 'channels', { part: 'statistics,contentDetails', mine: true })).items?.[0];
  if (!ch) throw new Error('no channel on this login');
  const list = await api(base + 'playlistItems', { part: 'contentDetails', playlistId: ch.contentDetails.relatedPlaylists.uploads, maxResults: 15 });
  const ids = (list.items || []).map(i => i.contentDetails.videoId).join(',');
  const vids = ids ? (await api(base + 'videos', { part: 'snippet,statistics,status', id: ids })).items || [] : [];
  const latest = vids.filter(v => v.status.privacyStatus === 'public').sort((a, b) => b.snippet.publishedAt.localeCompare(a.snippet.publishedAt)).slice(0, 5)
    .map(v => ({ title: v.snippet.title.replace(/\s*(\||#shorts).*$/i, ''), url: `https://youtu.be/${v.id}`, views: +(v.statistics.viewCount ?? 0), publishedAt: v.snippet.publishedAt }));

  /* analytics runs about 3 days behind, so a missing recent day means "not known yet", not zero */
  const days = lastDays(now, 30), rep = await api('https://youtubeanalytics.googleapis.com/v2/reports', { ids: 'channel==MINE', startDate: days[0], endDate: days.at(-1), metrics: 'views', dimensions: 'day' });
  const got = new Map(rep.rows || []), newest = [...got.keys()].sort().at(-1) || '', daily = {};
  days.forEach((d, i) => { daily[d] = got.get(d) ?? (d < newest || i < 26 ? 0 : null); });
  return { daily, block: { subscribers: +ch.statistics.subscriberCount, subscriberGoal: yt.subscriberGoal || 1000, videos: +ch.statistics.videoCount, views30d: sum(daily), latestVideos: latest } };
}
const sum = o => Object.values(o).reduce((a, v) => a + (v || 0), 0);

/** Returns { data, errors, ok }. Never throws because of one bad service. */
export async function refresh(old, env, { now = Date.now(), get = fetch, slots = null } = {}) {
  const data = structuredClone(old), errors = [], fresh = [];
  const jobs = [['instagram', instagram, ['IG_USER_ID', 'IG_ACCESS_TOKEN']], ['youtube', youtube, ['YT_CLIENT_ID', 'YT_CLIENT_SECRET', 'YT_REFRESH_TOKEN']]];
  const views = {};
  for (const [name, fn, keys] of jobs) {
    const missing = keys.filter(k => !env[k]);
    if (missing.length) { errors.push(`${name}: missing ${missing.join(', ')}`); continue; }
    try { const r = await fn(env, old, now, get); data[name] = r.block; views[name] = r.daily; fresh.push(name); }
    catch (e) { errors.push(`${name}: ${keys.reduce((s, k) => s.split(env[k].trim()).join('***'), String(e.message))}`); }
  }
  if (fresh.length) {
    const was = new Map((old.daily || []).map(d => [d.date, d]));
    data.daily = lastDays(now, 30).map(date => ({ date, instagram: (views.instagram ? views.instagram[date] : was.get(date)?.instagram) ?? null, youtube: (views.youtube ? views.youtube[date] : was.get(date)?.youtube) ?? null }));
    data.updatedAt = new Date(now).toISOString();
    data.source = fresh.map(n => n === 'instagram' ? 'Instagram API' : 'YouTube API').join(' + ');
  }
  if (slots) data.runs = Object.keys(slots).sort().slice(-7).map(date => ({ date, research: slots[date].research ?? null, slot0: slots[date].slot0 ?? null, slot1: slots[date].slot1 ?? null }));
  return { data, errors, ok: fresh };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = fileURLToPath(new URL('../data/data.json', import.meta.url));
  const old = JSON.parse(await readFile(file, 'utf8'));
  const slots = await readFile(new URL('../../youtube-agents/data/slots_done.json', import.meta.url), 'utf8').then(JSON.parse).catch(() => null);
  const { data, errors, ok } = await refresh(old, process.env, { slots });
  await writeFile(file + '.tmp', JSON.stringify(data, null, 2) + '\n'); await rename(file + '.tmp', file);
  console.log(`Updated: ${[...ok, slots && 'runs'].filter(Boolean).join(', ') || 'nothing'}`);
  for (const e of errors) console.error('Problem: ' + e);
  if (errors.length) process.exitCode = 1;
}
