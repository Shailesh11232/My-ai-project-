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


# ---------------------------------------------------------------- Instagram research

class InstagramIdea(BaseModel):
    title: str            # on-screen headline / caption first line (Hinglish or Hindi)
    category: str         # short topic bucket, e.g. "science facts", "money", "motivation story"
    hook: str             # first spoken line, must stop the scroll in 1 second
    angle: str
    why_it_works: str
    footage_keywords: list[str]
    hashtags: list[str]   # 5-8 Instagram hashtags for this Reel
    score: int            # 1-10: expected views on Instagram Reels


class InstagramPlan(BaseModel):
    trend_summary: str        # what is working on Hindi/Indian Instagram Reels right now
    best_categories: list[str]
    posting_tips: list[str]   # posting times, caption, hooks, length
    money_notes: str          # realistic ways this account can earn (brand deals, affiliates, bonuses)
    ideas: list[InstagramIdea]


def instagram_web_research(cfg: dict) -> str:
    ig = cfg.get("instagram", {}).get("extra_videos", {})
    prompt = (
        "Research what is getting the most views on Instagram Reels in India right now, for faceless accounts that post "
        f"in {cfg['channel']['language']} (Hindi / Hinglish) with an AI voice and animated text or stock visuals.\n"
        f"Account: @{ig.get('account', 'thevideovaultai')} ({ig.get('brand', 'TheVideoVault: magical stories and surprising facts')}).\n"
        "Find: the topic categories and Reel formats with the highest views and shares this month, example hooks, ideal "
        "length, caption and hashtag habits, best posting times in India, and which categories brands pay for (brand deals, "
        "affiliate links). Write concise bullet notes with numbers and sources."
    )
    try:
        notes = ask_text(cfg, prompt, web_search=True)
        log("Instagram web research done.")
        return notes
    except Exception as e:
        log(f"Instagram web research failed ({e}); continuing without it.")
        return ""


def run_instagram(count: int | None = None) -> list[dict]:
    """Find ideas for Instagram-only Reels (not the kids' YouTube stories) and write a short report."""
    from . import instagram  # local import: instagram imports research lazily too

    cfg = load_config()
    extra = cfg.get("instagram", {}).get("extra_videos", {})
    count = count or extra.get("ideas_per_run", 10)
    ideas = read_json(IDEAS_FILE, [])
    results = instagram.refresh_stats()
    if results:
        by_cat: dict[str, list[int]] = {}
        for r in results:
            by_cat.setdefault(r["category"], []).append(r["views"])
        cat_txt = "\n".join(f"- {c}: {len(v)} Reels, avg {sum(v) // len(v):,} views, best {max(v):,}"
                            for c, v in sorted(by_cat.items(), key=lambda kv: -sum(kv[1]) / len(kv[1])))
        reels_txt = "\n".join(f"- [{r['category']}] {r['title']}: {r['views']:,} views, {r['likes']} likes, "
                              f"{r['shares']} shares, {r['saves']} saves" for r in results[:25])
    else:
        cat_txt = reels_txt = "No Reels posted yet."
    notes = instagram_web_research(cfg)
    used = [i["title"] for i in ideas if i.get("platform") == "instagram"]

    prompt = f"""You plan Reels for the Instagram account @{extra.get('account', 'thevideovaultai')}
({extra.get('brand', 'TheVideoVault: magical stories and surprising facts')}).
The account's main videos are Hindi 3D kids' stories. These EXTRA Reels exist to reach a much bigger audience on
Instagram (mostly Indian adults 18-35, and parents) and to grow views, followers and income.

How the Reels are made (only propose ideas that fit this): an AI voice in {cfg['channel']['language']} (Hindi voice,
Roman Hinglish captions), about {extra.get('seconds', 35)} seconds, vertical, animated motion-graphics cards (big
numbers, charts, checklists, question tiles, countdowns, bold statements) with word-by-word captions. No real people's
faces, no celebrities, no brand logos, no copyrighted clips or songs.

Our Reels so far, by category (average views):
{cat_txt}

Best Reels so far:
{reels_txt}

Web research on what's working on Indian Instagram Reels now:
{notes or 'Not available.'}

Ideas we already have (do not repeat):
{chr(10).join('- ' + t for t in used[-80:]) or 'None yet.'}

Propose {count} ideas. Rules:
- About 70% of ideas in the categories that perform best (from our numbers if we have them, else from the research),
  and about 30% testing 1-2 new categories, so we keep learning what works.
- Each idea gives real value in under 40 seconds: a surprising fact with a number, a useful tip, or a short story with a
  twist. Facts must be true; no medical, financial or legal advice that could hurt someone; nothing misleading.
- Family-friendly and safe for the brand: nothing scary, political, religious-divisive, or about real tragedies.
- The hook must stop the scroll in the first second (question, shocking number or bold claim that the Reel then proves).
- Titles in Hinglish or Hindi with 1 emoji. 5-8 hashtags each, mixing big and niche tags (no #shorts).
- score = your honest 1-10 estimate of views versus our other ideas. Order ideas best first.
- money_notes: be realistic. Instagram doesn't pay per view in India; explain what does (brand deals once there's a
  following in a brand-friendly niche, affiliate links, subscriptions, gifts) and which categories help most."""
    plan = ask_structured(cfg, prompt, InstagramPlan, max_tokens=20000)

    new = []
    for idea in sorted(plan.ideas, key=lambda i: -i.score)[:count]:
        item = {"id": "ig" + uuid.uuid4().hex[:6], "status": "new", "platform": "instagram",
                "created_at": now_iso(), **idea.model_dump()}
        ideas.append(item)
        new.append(item)
    write_json(IDEAS_FILE, ideas)

    from .common import REPORTS
    day = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    lines = [f"# Instagram research, {day}", "", "## What's working now", plan.trend_summary, "",
             "## Best categories", *[f"- {c}" for c in plan.best_categories], "",
             "## Our Reels by category", cat_txt, "", "## Posting tips", *[f"- {t}" for t in plan.posting_tips], "",
             "## Making money", plan.money_notes, "", "## New ideas (best first)"]
    lines += [f"{n}. **{i['title']}** [{i['category']}, score {i['score']}/10]: {i['hook']}" for n, i in enumerate(new, 1)]
    (REPORTS / f"instagram-{day}.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    log(f"Added {len(new)} Instagram ideas; report: data/reports/instagram-{day}.md")
    for i in new:
        log(f"  • [{i['category']}] {i['title']} ({i['score']}/10)")
    return new
