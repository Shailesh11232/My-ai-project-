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
    n = int(cfg["research"].get("youtube_searches", 3))
    for kw in cfg["research"]["keywords"][:n]:  # each search costs 100 of YouTube's 10,000 daily quota units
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


# ---------------------------------------------------------------- Daily trend research (YouTube + Instagram)

class TrendIdea(BaseModel):
    title: str            # on-screen headline / title (Hinglish or Hindi, 1 emoji)
    category: str         # short topic bucket, e.g. "science facts", "money", "motivation story"
    hook: str             # first spoken line, must stop the scroll in 1 second
    angle: str
    why_it_works: str
    footage_keywords: list[str]
    hashtags: list[str]   # 5-8 hashtags for this video
    score: int            # 1-10: expected views


class TrendPlan(BaseModel):
    trend_summary: str        # what is going viral on Indian YouTube Shorts and Instagram Reels right now
    viral_examples: list[str]  # specific viral videos/formats seen today: "what it is - why it worked"
    best_categories: list[str]
    kids_story_themes: list[str]  # trending themes that would make a good kids' blocky story
    posting_tips: list[str]   # posting times, titles, hooks, length
    money_notes: str          # realistic ways to earn with this audience
    ideas: list[TrendIdea]


# backwards-compatible names
InstagramIdea, InstagramPlan = TrendIdea, TrendPlan


def trend_settings(cfg: dict) -> dict:
    return {"ideas_per_run": 10, "seconds": 35, "account": "thevideovaultai",
            "brand": "TheVideoVault: magical stories and mind-blowing facts in Hindi",
            "keywords": ["amazing facts hindi", "hindi motivational story", "science facts hindi",
                         "hindi kahani", "unknown facts in hindi"],
            **((cfg.get("instagram") or {}).get("extra_videos") or {}), **(cfg.get("trends") or {})}


def trend_web_research(cfg: dict) -> str:
    t = trend_settings(cfg)
    prompt = (
        "Research what is going viral TODAY and this week on YouTube Shorts and Instagram Reels in India, for faceless "
        f"accounts posting in Hindi / Hinglish. Account: @{t['account']} ({t['brand']}).\n"
        "Cover every big topic, not only kids' content: facts, science, space, money, tech/AI, history, motivation, "
        "stories, festivals and events happening now, kids/family content, and any new trend or meme format.\n"
        "Find: specific viral videos or formats (with view counts), the categories with the most views and shares, "
        "example hooks, ideal length, title and hashtag habits, best posting times in India, upcoming dates/festivals to "
        "post about, and which categories brands pay for. Write concise bullet notes with numbers and sources."
    )
    try:
        notes = ask_text(cfg, prompt, web_search=True)
        log("Trend web research done.")
        return notes
    except Exception as e:
        log(f"Trend web research failed ({e}); continuing without it.")
        return ""


def youtube_trending(cfg: dict) -> list[dict]:
    """Most-viewed recent Shorts for the trend keywords (needs YouTube connected)."""
    t = trend_settings(cfg)
    c = {**cfg, "research": {**cfg["research"], "keywords": t["keywords"]}, "format": "shorts"}
    return top_videos(c)


def retention_lessons() -> str:
    from .retention import lessons
    return lessons() or "No data yet."


def run_trends(count: int | None = None) -> list[dict]:
    """Daily research: what's viral on YouTube and Instagram, how our own videos did, and new video ideas
    (posted to both platforms). Writes data/reports/trends-<date>.md."""
    from . import instagram  # local import: instagram imports research lazily too
    from .common import REPORTS

    cfg = load_config()
    t = trend_settings(cfg)
    count = count or t["ideas_per_run"]
    ideas = read_json(IDEAS_FILE, [])

    reels = instagram.refresh_stats()
    if reels:
        by_cat: dict[str, list[int]] = {}
        for r in reels:
            by_cat.setdefault(r["category"], []).append(r["views"])
        cat_txt = "\n".join(f"- {c}: {len(v)} Reels, avg {sum(v) // len(v):,} views, best {max(v):,}"
                            for c, v in sorted(by_cat.items(), key=lambda kv: -sum(kv[1]) / len(kv[1])))
        reels_txt = "\n".join(f"- [{r['category']}] {r['title']}: {r['views']:,} views, {r['likes']} likes, "
                              f"{r['shares']} shares, {r['saves']} saves" for r in reels[:25])
    else:
        cat_txt = reels_txt = "No Reels posted yet."
    own = []
    if cfg["channel"].get("youtube_channel_id"):
        try:
            own = channel_feed(cfg["channel"]["youtube_channel_id"])
        except Exception as e:
            log(f"Could not read our channel's feed ({e}).")
    own_txt = "\n".join(f"- {v['title']} ({v['views']} views, {v['likes']} likes)"
                         for v in sorted(own, key=lambda v: v["views"], reverse=True)) or "Not available."
    trending = youtube_trending(cfg)
    trending_txt = "\n".join(f"- {x['title']} ({x['views']:,} views, {x['channel']})" for x in trending[:30]) or "Not available."
    notes = trend_web_research(cfg)
    used = [i["title"] for i in ideas if i.get("platform") in ("instagram", "both")]

    prompt = f"""You plan short vertical videos for @{t['account']} ({t['brand']}), posted to BOTH YouTube Shorts and
Instagram Reels. Besides the Hindi 3D kids' stories (made separately), we post trending videos for a bigger audience
(Indian viewers 13+, adults and parents) to grow views, followers and income.

How these videos are made (only propose ideas that fit): an AI voice in {cfg['channel']['language']} (Hindi voice,
Roman Hinglish captions), about {t['seconds']} seconds, animated motion-graphics cards (big numbers, charts,
checklists, question tiles, countdowns, bold statements) with word-by-word captions. No real people's faces, no
celebrities, no brand logos, no copyrighted clips or songs.

Most-viewed Shorts this month for our keywords (YouTube):
{trending_txt}

Our YouTube videos (best first):
{own_txt}

Our Instagram Reels by category (average views):
{cat_txt}

Best Reels so far:
{reels_txt}

What keeps viewers watching (our own analytics):
{retention_lessons()}

Today's web research on what's viral:
{notes or 'Not available.'}

Ideas we already have (do not repeat):
{chr(10).join('- ' + u for u in used[-100:]) or 'None yet.'}

Propose {count} ideas. Rules:
- About 70% in what is viral right now / performs best for us, about 30% testing new categories, so we keep learning.
- Use today's events, festivals and trends when they fit. Fresh angles, never copy other creators' titles.
- Each idea gives real value in under 40 seconds: a surprising fact with a number, a useful tip, or a short story with a
  twist. Facts must be true; no medical, financial or legal advice that could hurt someone; nothing misleading.
- Family-friendly and brand-safe: nothing scary, political, religiously divisive, or about real tragedies.
- The hook stops the scroll in the first second (question, shocking number or bold claim that the video proves).
- Titles in Hinglish or Hindi with 1 emoji. 5-8 hashtags each, big and niche mixed.
- score = honest 1-10 estimate of views versus our other ideas. Order best first.
- viral_examples: 5-10 specific viral videos/formats from the data above and why they worked.
- kids_story_themes: 3-5 story ideas in the formats that win now: a 90s Indian village memory with a twist, a light village bhoot night with a funny or warm reveal, family suspicion with the real culprit revealed, or kids solving papa's problem with a clever idea. Real Indian life, no magic-rule towns.
- money_notes: be realistic (YouTube Partner Program thresholds; Instagram doesn't pay per view in India, so brand
  deals, affiliate links and subscriptions), and which categories help most."""
    plan = ask_structured(cfg, prompt, TrendPlan, max_tokens=20000)

    new = []
    for idea in sorted(plan.ideas, key=lambda i: -i.score)[:count]:
        item = {"id": "tr" + uuid.uuid4().hex[:6], "status": "new", "platform": "both",
                "created_at": now_iso(), **idea.model_dump()}
        ideas.append(item)
        new.append(item)
    write_json(IDEAS_FILE, ideas)

    day = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    lines = [f"# Daily trends, {day}", "", "## What's viral now", plan.trend_summary, "",
             "## Viral examples", *[f"- {x}" for x in plan.viral_examples], "",
             "## Best categories", *[f"- {c}" for c in plan.best_categories], "",
             "## Kids' story themes", *[f"- {k}" for k in plan.kids_story_themes], "",
             "## Our Instagram Reels by category", cat_txt, "",
             "## Posting tips", *[f"- {x}" for x in plan.posting_tips], "",
             "## Making money", plan.money_notes, "", "## New ideas (best first)"]
    lines += [f"{n}. **{i['title']}** [{i['category']}, score {i['score']}/10]: {i['hook']}" for n, i in enumerate(new, 1)]
    REPORTS.mkdir(parents=True, exist_ok=True)
    (REPORTS / f"trends-{day}.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    log(f"Added {len(new)} trend ideas; report: data/reports/trends-{day}.md")
    for i in new:
        log(f"  • [{i['category']}] {i['title']} ({i['score']}/10)")
    return new


run_instagram = run_trends  # old name


def latest_trends(max_chars: int = 1500) -> str:
    """The newest daily trend report (for the kids' story writer)."""
    from .common import REPORTS
    files = sorted(REPORTS.glob("trends-*.md"))
    return files[-1].read_text(encoding="utf-8")[:max_chars] if files else ""
