"""Study the competition: Gemini WATCHES the most-viewed Hindi story Shorts of the last 30 days (picture, voice,
music) and writes down how each one hooks, tells its story and ends. A playbook made from those notes is read by
every story writer (retention.rules), so our videos copy what works instead of guessing.

  python run.py study              # find and watch the top videos (default: study.videos in channel.yaml)
  python run.py study --ids A B C  # watch these YouTube video ids

Writes data/reports/study-<date>.md (every breakdown) and data/playbook.md (the short rules the writers read).
Owner's request, Dec 13: "you can't watch other people's videos to get better ideas?" - now we do.
"""
from __future__ import annotations

import json
import time
from datetime import date, datetime, timedelta, timezone

from pydantic import BaseModel

from .common import DATA, REPORTS, ask_text, load_config, log, youtube_can, youtube_ready

PLAYBOOK_FILE = DATA / "playbook.md"

DEFAULT_SEARCHES = ["hindi cartoon story shorts", "90s village story animation", "bhoot cartoon story",
                    "saas bahu cartoon story", "emotional cartoon story hindi", "moral story hindi animation",
                    "family comedy cartoon hindi", "papa beti cartoon story"]


class Breakdown(BaseModel):
    hook_first_3_seconds: str      # exactly what is seen and heard in the first 3 seconds
    story_beats: list[str]         # the story in 4-8 short steps
    characters: str                # who they are, how they look, do they recur
    visual_style: str              # art style, colours, camera, how often the picture changes
    voice_and_pace: str            # narrator or dialogue, voice type, how fast (words per second), emotion
    music_and_sound: str
    on_screen_text: str            # title card, captions, emojis
    ending: str                    # how it ends: twist, cliffhanger, part 2, question to viewers
    length_seconds: int
    why_it_works: str              # the 2-3 real reasons people watch and share it
    copy_this: list[str]           # concrete things a small channel can copy


def settings(cfg: dict) -> dict:
    return {"videos": 8, "searches": DEFAULT_SEARCHES, "min_views": 200_000,
            "skip_words": ["song", "rhyme", "poem", "कविता", "गाना", "peppa", "paw patrol", "meme"],   # not stories
            **(cfg.get("study") or {})}


def find_top(cfg: dict) -> list[dict]:
    """Most-viewed Shorts of the last 30 days for the study searches (YouTube API, 100 quota units a search)."""
    s = settings(cfg)
    if youtube_ready() and youtube_can("read"):
        from .common import youtube
        yt = youtube()
        since = (datetime.now(timezone.utc) - timedelta(days=30)).strftime("%Y-%m-%dT%H:%M:%SZ")
        found: dict[str, dict] = {}
        for q in s["searches"]:
            try:
                ids = [i["id"]["videoId"] for i in yt.search().list(
                    q=q, part="id", type="video", order="viewCount", publishedAfter=since, maxResults=10,
                    videoDuration="short", relevanceLanguage="hi").execute().get("items", [])]
                if not ids:
                    continue
                for v in yt.videos().list(part="snippet,statistics", id=",".join(ids)).execute().get("items", []):
                    found[v["id"]] = {"id": v["id"], "title": v["snippet"]["title"], "channel": v["snippet"]["channelTitle"],
                                      "views": int(v["statistics"].get("viewCount", 0)), "search": q}
            except Exception as e:
                log(f"  (search '{q}' failed: {str(e)[:120]})")
        if found:
            return sorted(found.values(), key=lambda v: -v["views"])
    # no YouTube login: use the last saved niche research (data/reports/niche-youtube-*.json)
    files = sorted(REPORTS.glob("niche-youtube-*.json"))
    if not files:
        return []
    rows = json.loads(files[-1].read_text(encoding="utf-8"))
    recent = [{"id": k, "title": v["title"], "channel": v.get("ch", ""), "views": v["views"], "search": v.get("q", "")}
              for k, v in rows.items() if v.get("days", 999) <= 30]
    return sorted(recent, key=lambda v: -v["views"])


def pick(videos: list[dict], n: int, min_views: int, skip_words: list[str] = ()) -> list[dict]:
    """The top videos, at most 2 per channel and 2 per search, so we learn from different kinds of story."""
    out, per_ch, per_q = [], {}, {}
    for v in videos:
        if any(w.lower() in v["title"].lower() for w in skip_words):
            continue
        if v["views"] < min_views or per_ch.get(v["channel"], 0) >= 2 or per_q.get(v["search"], 0) >= 2:
            continue
        out.append(v)
        per_ch[v["channel"]] = per_ch.get(v["channel"], 0) + 1
        per_q[v["search"]] = per_q.get(v["search"], 0) + 1
        if len(out) >= n:
            break
    return out


def watch(cfg: dict, video_id: str) -> Breakdown:
    """Gemini watches the YouTube video itself (it accepts a public YouTube link) and fills in a Breakdown."""
    from google.genai import types

    from .common import gemini
    ai = cfg["ai"]
    models = [ai.get("gemini_model", "gemini-3.5-flash")] + list(ai.get("gemini_fallback_models", []))
    prompt = ("Watch this Hindi animated story Short carefully: the pictures, the voice and the music. A small channel "
              "that makes Hindi story Shorts wants to learn why it gets so many views. Describe precisely and "
              "concretely, quoting the Hindi lines (in Devanagari) where it helps. Do not guess anything you cannot "
              "see or hear.")
    last = None
    for model in models:
        try:
            resp = gemini().models.generate_content(
                model=model,
                contents=types.Content(parts=[
                    types.Part(file_data=types.FileData(file_uri=f"https://www.youtube.com/watch?v={video_id}")),
                    types.Part(text=prompt)]),
                config=types.GenerateContentConfig(response_mime_type="application/json", response_schema=Breakdown))
            return resp.parsed if resp.parsed is not None else Breakdown.model_validate_json(resp.text)
        except Exception as e:
            last = e
            log(f"  ({model} could not watch it: {str(e)[:160]})")
            time.sleep(10)
    raise RuntimeError(f"Gemini could not watch {video_id}: {last}")


def run(ids: list[str] | None = None) -> str:
    cfg = load_config()
    s = settings(cfg)
    if ids:
        videos = [{"id": i, "title": "", "channel": "", "views": 0, "search": ""} for i in ids]
    else:
        videos = pick(find_top(cfg), int(s["videos"]), int(s["min_views"]), s["skip_words"])
    if not videos:
        raise RuntimeError("No videos to study (YouTube not connected and no saved niche research).")
    log(f"Studying {len(videos)} top videos: Gemini watches each one…")
    notes = []
    for v in videos:
        log(f"  Watching {v['id']}: {v['title'][:70]} ({v['views']:,} views)")
        try:
            b = watch(cfg, v["id"])
        except RuntimeError as e:
            log(f"  {e}")
            continue
        notes.append((v, b))
        time.sleep(5)
    if not notes:
        raise RuntimeError("Gemini could not watch any of the videos.")

    today = date.today().isoformat()
    parts = [f"# Study of top Hindi story Shorts, {today}\n",
             f"Gemini watched {len(notes)} of the most-viewed Shorts of the last 30 days.\n"]
    for v, b in notes:
        parts.append(f"## {v['title'] or v['id']}\nhttps://youtube.com/shorts/{v['id']} · {v['views']:,} views · "
                     f"{v['channel']}\n\n```json\n{b.model_dump_json(indent=1)}\n```\n")
    report = "\n".join(parts)
    (REPORTS / f"study-{today}.md").write_text(report, encoding="utf-8")

    playbook = ask_text(cfg, f"""Below are breakdowns of the {len(notes)} most-viewed Hindi animated story Shorts of the last
30 days, each written by someone who watched it. Write the PLAYBOOK our story writer will follow: at most 15 short,
concrete bullet rules (Hindi examples in Devanagari) covering: which topics to pick, the first line and first 3
seconds, how the story turns, characters, voice speed and emotion, music, on-screen text, length and the ending.
Only rules that several of these videos share. No intro, no outro, just the bullets.

{report[:60000]}""")
    PLAYBOOK_FILE.write_text(f"PLAYBOOK from watching the top {len(notes)} Hindi story Shorts ({today}; "
                             f"details: data/reports/study-{today}.md)\n{playbook.strip()}\n", encoding="utf-8")
    log(f"Playbook written: data/playbook.md ({len(notes)} videos watched). Story writers use it from the next video.")
    return playbook
