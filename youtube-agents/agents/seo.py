"""YouTube packaging polish for every video (28 Dec 2026, low-views fix).

Evidence: Studio baseline 484 impressions/28 days, CTR 1.45%, AVD 0:24
(Shorts 0:17), 9 subscribers. Packaging was diluting the click:
- Titles carried a " | Hindi Moral Story #shorts" tail (~80 chars), so the
  curiosity hook truncated in the feed. Now the hook stands alone, capped
  at ~60 characters for Shorts; the search keyword lives in the
  description and tags instead, where it does not cost clicks.
- Descriptions opened with a generic keyword line, pushing the story hook
  below the fold. Now: story hook lines first, then a subscribe prompt
  with the channel handle, then the keyword intro, then hashtags.
- Tags: 8-15, specific to broad (Hindi + Hinglish spellings), unchanged.

Settings: the "seo" section of the config (story_time.seo overrides for
general-audience stories). Applied when a video is made and again right
before upload, so older queued videos get fixed too — polish() is
idempotent and must stay that way.
"""
from __future__ import annotations

import re

HASHTAG = re.compile(r"#[\w\u0900-\u097f]+", re.UNICODE)

SHORTS_TITLE_MAX = 60   # feed truncation point; hook must fit whole
LONG_TITLE_MAX = 70


def _clean(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip(" |-")


def _cap(text: str, limit: int) -> str:
    if len(text) <= limit:
        return text
    cut = text[:limit - 1].rsplit(" ", 1)[0].rstrip(" ,|-")
    return (cut or text[:limit - 1].rstrip()) + "…"


def polish(meta: dict, cfg: dict) -> dict:
    seo = cfg.get("seo") or {}
    keyword = seo.get("keyword", "")
    if not keyword:
        return meta
    shorts = cfg.get("format") == "shorts" and not meta.get("long_story")
    found = [k.lower() for k in seo.get("keyword_variants", [])] + [keyword.lower()]

    # Title: the Hindi curiosity hook alone. No keyword tail, no #shorts —
    # both wasted the characters the feed actually shows. A long video keeps
    # the keyword tail (search matters more there) within a 70-char cap.
    hook = _clean(HASHTAG.sub("", meta.get("title", "")))
    hook = re.sub(r"\|\s*(Hindi Moral Story|Hindi Story)\s*$", "", hook).strip()
    if shorts:
        meta["title"] = _cap(hook, SHORTS_TITLE_MAX)
    else:
        has_kw = any(k in hook.lower() for k in found)
        tail = "" if has_kw else f" | {keyword}"
        meta["title"] = _cap(hook, LONG_TITLE_MAX - len(tail)) + tail

    # Description: story hook first (the lines a viewer sees before
    # "...more"), then subscribe prompt, then keyword intro, then hashtags.
    body = HASHTAG.sub("", meta.get("description", "")).strip()
    body = "\n".join(line.rstrip() for line in body.splitlines()).strip()
    body = re.sub(r"\n{3,}", "\n\n", body)
    handle = (cfg.get("channel") or {}).get("handle", "")
    subscribe = seo.get("subscribe_line") or (
        f"रोज़ 2 नई कहानियाँ — Subscribe करो {handle} 🔔" if handle else "")
    intro = seo.get("description_intro", "")
    # Drop lines a previous polish() added, so re-polishing never duplicates.
    keep = [ln for ln in body.split("\n")
            if ln.strip() not in (subscribe, intro) and "Subscribe करो" not in ln
            and not ln.strip().startswith("New part every day — Subscribe")]
    body = re.sub(r"\n{3,}", "\n\n", "\n".join(keep)).strip()
    parts = [body] if body else []
    if subscribe:
        parts.append(subscribe)
    if intro and not any(k in body.lower() for k in found):
        parts.append(intro)
    tags_line = " ".join(seo.get("hashtags", ["#shorts"])[:5])
    if tags_line:
        parts.append(tags_line)
    meta["description"] = "\n\n".join(parts).strip()[:4900]

    # Tags: up to 5 topic tags from the video first (specific), then the
    # channel's standard tags (broad). Unchanged.
    topic = [t.strip().lstrip("#") for t in meta.get("tags", []) if t.strip()]
    standard = seo.get("tags", [])
    std_lower = {s.lower() for s in standard}
    topic = [t for t in topic if t.lower() not in std_lower and t.lower() not in ("shorts", "short")][:5]
    tags, seen, total = [], set(), 0
    for t in topic + standard:
        if t.lower() in seen or total + len(t) + 2 > 450:  # YouTube allows 500 characters of tags
            continue
        seen.add(t.lower())
        tags.append(t)
        total += len(t) + 2
        if len(tags) == 15:
            break
    meta["tags"] = tags
    return meta
