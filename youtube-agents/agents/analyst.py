"""Analyst agent: tracks how the channel's videos are doing and writes a report plus lessons for the research agent.

Works without any YouTube login (public feed: latest 15 uploads with views and likes). With the
YouTube login connected it also gets comments, watch time and subscribers gained.
"""
from __future__ import annotations

from datetime import date, datetime, timedelta, timezone

from . import formats, instagram
from .common import (INSIGHTS_FILE, PUBLISHED_FILE, QUEUE, REPORTS, ask_structured, ask_text, channel_brief, channel_feed,
                     drop_video, load_config, log, read_json, similar_title, write_json, youtube, youtube_analytics,
                     youtube_ready)
from .schedule import TZ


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


def video_status(published: list[dict]) -> dict[str, str]:
    """What YouTube really gives each video right now: private, unlisted or public (not what we asked for)."""
    yt = youtube()
    now = {}
    ids = [p["youtube_id"] for p in published if p.get("youtube_id")]
    for i in range(0, len(ids), 50):
        res = yt.videos().list(part="status", id=",".join(ids[i:i + 50])).execute()
        for v in res.get("items", []):
            now[v["id"]] = v.get("status", {}).get("privacyStatus", "")
    return now


def _due(p: dict) -> datetime | None:
    try:
        return datetime.fromisoformat(str(p["publish_at"]).replace("Z", "+00:00")).astimezone(timezone.utc)
    except (KeyError, ValueError):
        return None


def is_stuck(p: dict, now: datetime | None = None) -> bool:
    """A scheduled video whose time has passed and that YouTube still shows as private."""
    due = _due(p)
    return bool(p.get("privacy") == "scheduled" and due and due <= (now or datetime.now(timezone.utc))
                and p.get("youtube_status") == "private")


def visibility(p: dict, now: datetime | None = None) -> str:
    """One phrase for the analysis: who can watch this video."""
    now = now or datetime.now(timezone.utc)
    live, due = p.get("youtube_status") or None, _due(p)
    if p.get("privacy") == "scheduled" and due:
        when = due.astimezone(TZ).strftime("%d %b %H:%M")
        if live == "public":
            return f"public (went live on schedule, {when} India time)"
        if due > now:
            return f"scheduled, private until {when} India time"
        if is_stuck(p, now):
            return (f"STILL {live} although it was due {when} India time: YouTube is probably locking uploads from this "
                    "app until Google approves it (README: Why are my YouTube uploads private?)")
        return f"scheduled for {when} India time (YouTube's current status unknown)"
    if live and live != p.get("privacy"):
        return f"{live} (we asked for {p.get('privacy') or 'private'})"
    return live or p.get("privacy") or ""


def refresh_visibility(published: list[dict], now: datetime | None = None) -> None:
    """Ask YouTube what each video's visibility is now, keep it in published.json, and say loudly when a scheduled
    video did not go live (Google locks uploads from a new unapproved app to private). Never stops the analysis."""
    try:
        live = video_status(published)
    except Exception as e:
        log(f"Could not read the videos' visibility ({str(e)[:120]}).")
        return
    for p in published:
        if p.get("youtube_id") in live:
            p["youtube_status"] = live[p["youtube_id"]]
    write_json(PUBLISHED_FILE, published)
    for p in published:
        if is_stuck(p, now):
            log(f"WARNING: '{p['title']}' was scheduled to go public at {p['publish_at']} but YouTube still shows it as "
                f"{p['youtube_status']}. Google probably locks uploads from this app until its API audit (README).")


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
        refresh_visibility(published)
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
                + (f" | visibility: {visibility(p)}" if p.get("privacy") or p.get("youtube_status") else "")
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
Story-structure experiments (each story video tests one "loop" structure; Reels show it as "loop:<name>"):
{formats.scores_table()}

Write a short report in Markdown with these sections:
## Summary  (2-3 sentences)
## What is working  (patterns in topics, titles, hooks, length)
## What is not working
## Next actions  (3-6 specific changes for the next videos)
## Lessons for the research agent  (5-8 bullet points, short and specific)

Compare Instagram with YouTube if both are given (which platform gets the views, which hooks and formats win on
each). If videos show a "private" visibility, say that nobody can watch them, so their views say nothing about the
content. A video that is "scheduled" is private until its time, so count its views only after that. If a video says
"STILL private although it was due", put that first in the Summary: it means the upload is locked.
Be honest: with only a few videos or few views, say the data is too thin to draw firm conclusions.
The owner's standing decisions (do not argue against them in the lessons): every story must feel new (a different format,
setting and emotion each time), never "good deed -> something glows", and every story follows the Dopamine Loop
(stakes + question in line 1, head fakes, a rehook after every reveal). Lessons should say HOW to do these better."""
    report = ask_text(cfg, prompt)
    lessons = report.split("## Lessons for the research agent")[-1].strip() if "## Lessons" in report else report
    try:
        report += "\n\n## Loop experiments\n" + formats.review_loops(lambda p, schema: ask_structured(cfg, p, schema))
    except Exception as e:
        log(f"Loop review skipped ({str(e)[:120]}).")

    REPORTS.mkdir(parents=True, exist_ok=True)
    path = REPORTS / f"{date.today().isoformat()}.md"
    path.write_text(f"# Channel report — {date.today().isoformat()}\n\n{report}\n", encoding="utf-8")

    INSIGHTS_FILE.write_text(f"Updated {date.today().isoformat()}\n\n{lessons}\n", encoding="utf-8")
    log(f"Report written to {path}")
    return report
