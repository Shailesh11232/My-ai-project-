"""Analyst agent: tracks how the channel's videos are doing and writes a report plus lessons for the research agent.

Works without any YouTube login (public feed: latest 15 uploads with views and likes). With the
YouTube login connected it also gets comments, watch time and subscribers gained.
"""
from __future__ import annotations

from datetime import date, timedelta

from . import instagram
from .common import (INSIGHTS_FILE, PUBLISHED_FILE, QUEUE, REPORTS, ask_text, channel_brief, channel_feed,
                     drop_video, load_config, log, read_json, similar_title, write_json, youtube, youtube_analytics,
                     youtube_ready)


def sync_posted(cfg: dict) -> list[dict]:
    """Find videos you posted yourself: match the channel's public feed to videos waiting in the queue,
    record them as published, refresh public view counts, and remove their downloads from Releases."""
    cid = cfg["channel"].get("youtube_channel_id")
    if not cid:
        return []
    try:
        feed = channel_feed(cid)
    except Exception as e:
        log(f"Could not read the channel's public feed ({e}).")
        return []

    published = read_json(PUBLISHED_FILE, [])
    known = {p["youtube_id"] for p in published}
    changed = False
    for meta_file in sorted(QUEUE.glob("*/meta.json")):
        meta = read_json(meta_file, {})
        if meta.get("status") != "ready" or meta.get("platform") == "instagram":
            continue
        hit = next((f for f in feed if f["youtube_id"] not in known and similar_title(f["title"], meta["title"])), None)
        if not hit:
            continue
        log(f"Found your post of '{meta['title']}': {hit['url']}")
        meta.update(status="uploaded", youtube_id=hit["youtube_id"], url=hit["url"], uploaded_at=hit["published"])
        write_json(meta_file, meta)
        published.append({"id": meta["id"], "youtube_id": hit["youtube_id"], "url": hit["url"], "title": hit["title"],
                          "uploaded_at": hit["published"], "posted": "manually",
                          "duration_seconds": meta.get("duration_seconds")})
        known.add(hit["youtube_id"])
        if not instagram.release_still_needed(meta):  # keep the file until the Reel is posted
            drop_video(meta["id"])
        changed = True

    by_id = {f["youtube_id"]: f for f in feed}
    for p in published:
        f = by_id.get(p["youtube_id"])
        if f:
            p.setdefault("stats", {}).update(viewCount=f["views"], likeCount=f["likes"])
            changed = True
    if changed:
        write_json(PUBLISHED_FILE, published)
    return feed


def video_stats(published: list[dict]) -> dict[str, dict]:
    yt = youtube()
    stats = {}
    ids = [p["youtube_id"] for p in published]
    for i in range(0, len(ids), 50):
        res = yt.videos().list(part="statistics", id=",".join(ids[i:i + 50])).execute()
        for v in res.get("items", []):
            s = v["statistics"]
            stats[v["id"]] = {k: int(s.get(k, 0)) for k in ("viewCount", "likeCount", "commentCount")}
    return stats


def watch_stats() -> dict[str, dict]:
    """Average view duration and subscribers gained per video (YouTube Analytics API)."""
    try:
        res = youtube_analytics().reports().query(
            ids="channel==MINE",
            startDate=(date.today() - timedelta(days=90)).isoformat(),
            endDate=date.today().isoformat(),
            metrics="views,averageViewDuration,averageViewPercentage,subscribersGained",
            dimensions="video", sort="-views", maxResults=200,
        ).execute()
        cols = [c["name"] for c in res.get("columnHeaders", [])]
        return {row[0]: dict(zip(cols[1:], row[1:])) for row in res.get("rows", [])}
    except Exception as e:
        log(f"Analytics API not available ({e}); using basic stats only.")
        return {}


def instagram_rows() -> list[str]:
    """One line per posted Reel with the numbers Instagram gives us (empty when Instagram isn't connected)."""
    try:
        reels = instagram.refresh_stats()
    except Exception as e:
        log(f"Could not read Instagram stats ({str(e)[:120]}).")
        return []
    return [f"- {r['title']} | {r['category']} | posted {r['posted_at'][:10]} | {r['views']} views, {r['reach']} reached, "
            f"{r['likes']} likes, {r['comments']} comments, {r['shares']} shares, {r['saves']} saves"
            + (f", watched {r['avg_watch_s']} s on average" if r.get("avg_watch_s") else "")
            + (f" | {r['duration_seconds']:.0f} s long" if r.get("duration_seconds") else "")
            for r in reels]


def ig_section(ig_rows: list[str]) -> str:
    if not ig_rows:
        return ""
    return "\nInstagram Reels of the same videos (Instagram usually gets the account far more views than YouTube):\n" + "\n".join(ig_rows) + "\n"


def run() -> str:
    cfg = load_config()
    feed = sync_posted(cfg)
    published = read_json(PUBLISHED_FILE, [])
    ours = {p["youtube_id"] for p in published}

    rows = []
    stats = None
    if youtube_ready() and published:
        try:
            stats = video_stats(published)
        except Exception as e:
            log(f"Could not get full YouTube stats ({e}); using public numbers.")
    if stats is not None:
        watch = watch_stats()
        for p in published:
            s = stats.get(p["youtube_id"], {})
            w = watch.get(p["youtube_id"], {})
            p["stats"] = {**p.get("stats", {}), **s, **w}
            rows.append(
                f"- {p['title']} | posted {p['uploaded_at'][:10]} | {s.get('viewCount', 0)} views, "
                f"{s.get('likeCount', 0)} likes, {s.get('commentCount', 0)} comments"
                + (f", avg viewed {w.get('averageViewPercentage', 0):.0f}%, +{w.get('subscribersGained', 0)} subs" if w else "")
                + (f" | visibility: {p['privacy']}" if p.get("privacy") else "")
            )
        write_json(PUBLISHED_FILE, published)
        source = "every video the agents made, with full YouTube stats"
    else:
        for f in feed:
            rows.append(f"- {f['title']} | posted {f['published'][:10]} | {f['views']} views, {f['likes']} likes"
                        + (" | made by the agents" if f["youtube_id"] in ours else ""))
        source = "the channel's 15 most recent uploads (public numbers: views and likes)"

    ig_rows = instagram_rows()
    if not rows and not ig_rows:
        log("Nothing to analyse yet.")
        return ""

    prompt = f"""{channel_brief(cfg)}

You are the analyst agent. Here is {source}:
{chr(10).join(rows) or '- none'}
{ig_section(ig_rows)}

Write a short report in Markdown with these sections:
## Summary  (2-3 sentences)
## What is working  (patterns in topics, titles, hooks, length)
## What is not working
## Next actions  (3-6 specific changes for the next videos)
## Lessons for the research agent  (5-8 bullet points, short and specific)

Compare Instagram with YouTube if both are given (which platform gets the views, which hooks and formats win on
each). If videos show a "private" visibility, say that nobody can watch them, so their views say nothing about the
content.
Be honest: with only a few videos or few views, say the data is too thin to draw firm conclusions."""
    report = ask_text(cfg, prompt)

    REPORTS.mkdir(parents=True, exist_ok=True)
    path = REPORTS / f"{date.today().isoformat()}.md"
    path.write_text(f"# Channel report — {date.today().isoformat()}\n\n{report}\n", encoding="utf-8")

    lessons = report.split("## Lessons for the research agent")[-1].strip() if "## Lessons" in report else report
    INSIGHTS_FILE.write_text(f"Updated {date.today().isoformat()}\n\n{lessons}\n", encoding="utf-8")
    log(f"Report written to {path}")
    return report
