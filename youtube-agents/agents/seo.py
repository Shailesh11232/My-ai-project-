"""SEO polish for every video: search keyword in the title, a keyword-first description, 3-5 hashtags,
and 8-15 tags from specific to broad (Hindi + Hinglish spellings). Settings: the "seo" section of the config.
Applied when a video is made and again right before upload, so older queued videos get fixed too."""
from __future__ import annotations

import re

HASHTAG = re.compile(r"#[\wऀ-ॿ]+", re.UNICODE)


def _clean(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip(" |-")


def unstar(meta: dict) -> dict:
    """Remove the *stars* that mark the big word of an on-screen hook. The AI sometimes copies the starred hook into the
    title (the first comedy story went out as "मम्मी को *पता* चल गया"); YouTube and Instagram would show them as they are."""
    for key in ("title", "description"):
        if isinstance(meta.get(key), str):
            meta[key] = meta[key].replace("*", "")
    if isinstance(meta.get("tags"), list):
        meta["tags"] = [t.replace("*", "") if isinstance(t, str) else t for t in meta["tags"]]
    return meta


def polish(meta: dict, cfg: dict) -> dict:
    unstar(meta)   # before the keyword check: a channel without an SEO keyword still must not show stars
    seo = cfg.get("seo") or {}
    keyword = seo.get("keyword", "")
    if not keyword:
        return meta
    shorts = cfg.get("format") == "shorts"
    found = [k.lower() for k in seo.get("keyword_variants", [])] + [keyword.lower()]

    # title: hook + " | keyword" + " #shorts", max 100 characters
    hook = _clean(HASHTAG.sub("", meta.get("title", "")))
    hook = re.sub(r"\|\s*$", "", hook).strip()
    has_kw = any(k in hook.lower() for k in found)
    tail = ("" if has_kw else f" | {keyword}") + (" #shorts" if shorts else "")
    if len(hook) + len(tail) > 100:
        hook = hook[: 100 - len(tail) - 1].rstrip() + "…"
    meta["title"] = hook + tail

    # description: keep the story text, keyword line first if missing, then 3-5 hashtags
    body = HASHTAG.sub("", meta.get("description", "")).strip()
    body = "\n".join(line.rstrip() for line in body.splitlines()).strip()
    body = re.sub(r"\n{3,}", "\n\n", body)
    first = body.split("\n", 1)[0].lower() if body else ""
    intro = seo.get("description_intro", "")
    if intro and not any(k in first for k in found):
        body = f"{intro}\n\n{body}" if body else intro
    tags_line = " ".join(seo.get("hashtags", ["#shorts"])[:5])
    meta["description"] = f"{body}\n\n{tags_line}".strip()[:4900]

    # tags: up to 5 topic tags from the video first (specific), then the channel's standard tags (broad)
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
