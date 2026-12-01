"""Analyst agent: pulls stats for uploaded videos and writes a report plus lessons for the research agent."""
from __future__ import annotations

from datetime import date, timedelta

from .common import (INSIGHTS_FILE, PUBLISHED_FILE, REPORTS, ask_text, channel_brief, load_config, log, read_json,
                     write_json, youtube, youtube_analytics)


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


def run() -> str:
    cfg = load_config()
    published = read_json(PUBLISHED_FILE, [])
    if not published:
        log("Nothing uploaded yet, so there is nothing to analyse.")
        return ""

    stats = video_stats(published)
    watch = watch_stats()
    rows = []
    for p in published:
        s = stats.get(p["youtube_id"], {})
        w = watch.get(p["youtube_id"], {})
        p["stats"] = {**s, **w}
        rows.append(
            f"- {p['title']} | uploaded {p['uploaded_at'][:10]} | {s.get('viewCount', 0)} views, "
            f"{s.get('likeCount', 0)} likes, {s.get('commentCount', 0)} comments"
            + (f", avg viewed {w.get('averageViewPercentage', 0):.0f}%, +{w.get('subscribersGained', 0)} subs" if w else "")
        )
    write_json(PUBLISHED_FILE, published)

    prompt = f"""{channel_brief(cfg)}

You are the analyst agent. Here is every video we have uploaded and how it is doing:
{chr(10).join(rows)}

Write a short report in Markdown with these sections:
## Summary  (2-3 sentences)
## What is working  (patterns in topics, titles, hooks, length)
## What is not working
## Next actions  (3-6 specific changes for the next videos)
## Lessons for the research agent  (5-8 bullet points, short and specific)

Be honest: with only a few videos or few views, say the data is too thin to draw firm conclusions."""
    report = ask_text(cfg, prompt)

    REPORTS.mkdir(parents=True, exist_ok=True)
    path = REPORTS / f"{date.today().isoformat()}.md"
    path.write_text(f"# Channel report — {date.today().isoformat()}\n\n{report}\n", encoding="utf-8")

    lessons = report.split("## Lessons for the research agent")[-1].strip() if "## Lessons" in report else report
    INSIGHTS_FILE.write_text(f"Updated {date.today().isoformat()}\n\n{lessons}\n", encoding="utf-8")
    log(f"Report written to {path}")
    return report
