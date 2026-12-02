"""Research agent: finds what is working in the niche and adds new video ideas to data/ideas.json."""
from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone

from pydantic import BaseModel

from .common import (IDEAS_FILE, INSIGHTS_FILE, PUBLISHED_FILE, ask_structured, ask_text, channel_brief,
                     channel_feed, lang_code, load_config, log, now_iso, read_json, write_json, youtube, youtube_can, youtube_ready)


class Idea(BaseModel):
    title: str
    hook: str
    angle: str
    why_it_works: str
    footage_keywords: list[str]


class IdeaList(BaseModel):
    ideas: list[Idea]


def top_videos(cfg: dict) -> list[dict]:
    """Most-viewed recent videos for each research keyword (needs YouTube connected)."""
    if not youtube_ready():
        log("YouTube not connected; skipping YouTube trend data.")
        return []
    try:
        return _top_videos(cfg)
    except Exception as e:  # optional step: research still works without it
        log(f"Skipping YouTube trend data ({e}).")
        return []


def _top_videos(cfg: dict) -> list[dict]:
    if not youtube_can("read"):
        log("The YouTube login has no 'read' permission; skipping trend data.")
        return []
    yt = youtube()
    since = (datetime.now(timezone.utc) - timedelta(days=30)).strftime("%Y-%m-%dT%H:%M:%SZ")
    results = []
    for kw in cfg["research"]["keywords"][:5]:  # each search costs 100 quota units
        params = dict(q=kw, part="id", type="video", order="viewCount", publishedAfter=since,
                      maxResults=10, relevanceLanguage=lang_code(cfg))
        if cfg["format"] == "shorts":
            params["videoDuration"] = "short"
        ids = [i["id"]["videoId"] for i in yt.search().list(**params).execute().get("items", [])]
        if not ids:
            continue
        stats = yt.videos().list(part="snippet,statistics", id=",".join(ids)).execute()
        for v in stats.get("items", []):
            results.append({
                "keyword": kw,
                "title": v["snippet"]["title"],
                "channel": v["snippet"]["channelTitle"],
                "views": int(v["statistics"].get("viewCount", 0)),
            })
    results.sort(key=lambda r: r["views"], reverse=True)
    log(f"Collected {len(results)} trending videos from YouTube.")
    return results[:40]


def web_research(cfg: dict) -> str:
    prompt = (
        f"{channel_brief(cfg)}\n\n"
        "Research what is trending right now in this niche: news, questions people are asking, "
        "popular topics and video formats on YouTube, Reddit and the wider web this month. "
        "Write concise notes (bullet points) a video planner can use. Include specific facts and numbers "
        "with their sources, since scripts will be based on them."
    )
    try:
        notes = ask_text(cfg, prompt, web_search=True)
        log("Web research done.")
        return notes
    except Exception as e:  # research still works from YouTube data alone
        log(f"Web research failed ({e}); continuing without it.")
        return ""


def run(count: int | None = None) -> list[dict]:
    cfg = load_config()
    count = count or cfg["research"]["ideas_per_run"]
    ideas = read_json(IDEAS_FILE, [])
    published = read_json(PUBLISHED_FILE, [])
    insights = INSIGHTS_FILE.read_text(encoding="utf-8") if INSIGHTS_FILE.exists() else "No data yet."

    trending = top_videos(cfg)
    notes = web_research(cfg)
    own = []
    if cfg["channel"].get("youtube_channel_id"):
        try:
            own = channel_feed(cfg["channel"]["youtube_channel_id"])
        except Exception as e:
            log(f"Could not read our channel's feed ({e}).")
    own_txt = "\n".join(f"- {v['title']} ({v['views']} views, {v['likes']} likes)"
                         for v in sorted(own, key=lambda v: v["views"], reverse=True)) or "Not available."

    used_titles = [i["title"] for i in ideas] + [p["title"] for p in published]
    trending_txt = "\n".join(f"- {t['title']} ({t['views']:,} views, {t['channel']})" for t in trending) or "Not available."
    prompt = f"""{channel_brief(cfg)}

You are the research agent for this YouTube channel. Propose {count} new video ideas.

Top recent videos in the niche:
{trending_txt}

Web research notes:
{notes or 'Not available.'}

Our own channel's latest uploads, best first:
{own_txt}

What our own analytics say has worked so far:
{insights}

Ideas we already have or published (do not repeat these):
{chr(10).join('- ' + t for t in used_titles[-80:]) or 'None yet.'}

Rules:
- Each idea must give the viewer real, specific value (facts, steps, a story), not filler.
- Do not copy other creators' titles; find a fresh angle.
- The hook is the first sentence of the video, written to stop the scroll.
- footage_keywords are 3-5 short stock-footage search terms (e.g. "city skyline night")."""
    result = ask_structured(cfg, prompt, IdeaList)

    new = []
    for idea in result.ideas[:count]:
        item = {"id": uuid.uuid4().hex[:8], "status": "new", "created_at": now_iso(), **idea.model_dump()}
        ideas.append(item)
        new.append(item)
    write_json(IDEAS_FILE, ideas)
    log(f"Added {len(new)} ideas to {IDEAS_FILE.relative_to(IDEAS_FILE.parent.parent)}")
    for i in new:
        log(f"  • {i['title']}")
    return new
