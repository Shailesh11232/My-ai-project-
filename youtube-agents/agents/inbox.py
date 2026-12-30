"""Post hand-made videos: drop a finished MP4 into youtube-agents/inbox/<name>/ and run the task `post-inbox`.

  inbox/<name>/video.mp4    the finished vertical (9:16) video
  inbox/<name>/meta.json    {"title": "...", "description": "...", "tags": [...],
                             "hook_text": "optional *hook* for the first 2.6 s (leave out if the video has one)",
                             "instagram_caption": "optional finished Instagram caption (hook, question, send/save line, 3-5 hashtags);
                                                   leave out and one is built from the title and description",
                             "made_for_kids": false}

Each video is uploaded to YouTube (auto mode) and posted to Instagram, then its inbox folder is removed.
Made for videos created in a Claude chat (e.g. with the animation-studio skill) that the daily engine can't make.
"""
from __future__ import annotations

import random
import shutil
import subprocess
from datetime import date

from . import approval, instagram, retention, seo, uploader
from .common import QUEUE, ROOT, load_config, log, now_iso, read_json, store_video, write_json, youtube_ready

INBOX = ROOT / "inbox"


def _duration(path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True).stdout.strip()
    return float(out or 0)


def run() -> list[dict]:
    from .video_maker import post_notes

    cfg = load_config()
    items = sorted(p for p in INBOX.glob("*/") if (p / "video.mp4").exists()) if INBOX.exists() else []
    if not items:
        log("Inbox is empty: put a video in youtube-agents/inbox/<name>/video.mp4 (+ meta.json).")
        return []
    posted = []
    for folder in items:
        meta_in = read_json(folder / "meta.json", {})
        title = (meta_in.get("title") or folder.name.replace("_", " ")).strip()
        qid = f"hm{date.today().strftime('%m%d')}{random.randint(0, 9999):04d}"
        q = QUEUE / qid
        q.mkdir(parents=True, exist_ok=True)
        video = q / "video.mp4"
        shutil.copy2(folder / "video.mp4", video)
        log(f"Inbox: '{title}' ({folder.name})")
        hook = (meta_in.get("hook_text") or "").strip()
        retention.polish(video, hook or None, accent=cfg["video"].get("accent", "#ffd60a"))
        kids = bool(meta_in.get("made_for_kids", False))
        meta = {"id": qid, "status": "ready", "created_at": now_iso(), "title": title[:100],
                "description": meta_in.get("description", ""), "tags": meta_in.get("tags", []),
                "duration_seconds": round(_duration(video), 1), "has_thumbnail": False, "style": "handmade",
                "category": meta_in.get("category", "hand-drawn story"), "made_for_kids": kids,
                "audience": "kids" if kids else "general", "source": f"inbox/{folder.name}"}
        if meta_in.get("instagram_caption"):
            meta["instagram_caption"] = meta_in["instagram_caption"]
        st = (cfg.get("story_time") or {}).get("seo", {})
        meta = seo.polish(meta, cfg if kids else {**cfg, "seo": {**cfg.get("seo", {}), **st}})
        write_json(q / "meta.json", meta)
        notes = q / "post.md"
        notes.write_text(post_notes(cfg, meta), encoding="utf-8")
        store_video(qid, [video], meta["title"], notes)
        approval.hold(meta, style="handmade", caption=instagram.caption(meta, cfg), cfg=cfg)
        shutil.rmtree(folder, ignore_errors=True)  # removed from the inbox (the save step commits this)
        if approval.enabled(cfg):
            log(f"Approval hold: inbox video '{title}' [{qid}] is held for Shailesh's "
                "approval. Nothing posted.")
            continue
        if cfg["upload"].get("mode", "manual") == "auto" and youtube_ready():
            uploader.upload(qid)  # also posts it to Instagram
        else:
            instagram.post_pending(qid)
        posted.append(read_json(q / "meta.json", meta))
    return posted
