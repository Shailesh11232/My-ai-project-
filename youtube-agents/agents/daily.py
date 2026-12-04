"""Daily posting: makes one video for a time slot and posts it to YouTube and Instagram.

config/channel.yaml -> daily.slots lists the style of each daily slot, e.g. [motion, blocky, motion]:
  blocky = Hindi 3D kids' story ("In this town..."), made for kids
  motion = trending-topic video from the daily trend research (facts, money, motivation...), for a general audience
"""
from __future__ import annotations

from . import instagram, research, uploader, video_maker
from .common import IDEAS_FILE, QUEUE, load_config, log, read_json, write_json, youtube_ready


def slot_style(cfg: dict, slot: int) -> str:
    slots = (cfg.get("daily") or {}).get("slots") or ["motion", "blocky", "motion"]
    return slots[slot % len(slots)]


def _trend_idea(cfg: dict) -> dict:
    todo = [i for i in read_json(IDEAS_FILE, []) if i.get("platform") in ("both", "instagram") and i["status"] == "new"]
    if not todo:
        log("No trend ideas left, so the research agent is finding new ones first.")
        research.run_trends()
        todo = [i for i in read_json(IDEAS_FILE, []) if i.get("platform") in ("both", "instagram") and i["status"] == "new"]
    if not todo:
        raise RuntimeError("The research agent found no new ideas. Try the research task again later.")
    return max(todo, key=lambda i: (i.get("score", 0), i.get("created_at", "")))


def make(style: str) -> dict:
    cfg = load_config()
    if style == "blocky":
        c = {**cfg, "video": {**cfg["video"], "style": "blocky"}}
        meta = video_maker.create(None, cfg=c)
    elif style == "motion":
        idea = _trend_idea(cfg)
        log(f"Making trend video: [{idea.get('category')}] {idea['title']}")
        c = instagram.ig_config(cfg, idea)
        c["platform"] = "both"
        try:
            meta = video_maker.create(idea["id"], cfg=c)
        except Exception:
            ideas = read_json(IDEAS_FILE, [])
            for i in ideas:
                if i["id"] == idea["id"]:
                    i["attempts"] = i.get("attempts", 0) + 1
                    if i["attempts"] >= 2:
                        i["status"] = "failed"  # don't get stuck on one bad idea
            write_json(IDEAS_FILE, ideas)
            raise
        meta.update(platform="both", audience="general", made_for_kids=False, category=idea.get("category"),
                    ig_hashtags=idea.get("hashtags", []))
        write_json(QUEUE / meta["id"] / "meta.json", meta)
    else:
        raise RuntimeError(f"Unknown daily style '{style}'. Use blocky or motion.")
    return meta


def run(slot: int | None = None, style: str | None = None) -> dict:
    """Make the slot's video, upload it to YouTube (auto mode) and post it to Instagram."""
    cfg = load_config()
    style = style or slot_style(cfg, slot or 0)
    log(f"Daily slot {slot if slot is not None else '-'}: making a {style} video")
    meta = make(style)
    if cfg["upload"].get("mode", "manual") == "auto" and youtube_ready():
        uploader.upload(meta["id"])  # also posts it to Instagram
    else:
        log(uploader.MANUAL_MSG if cfg["upload"].get("mode") != "auto" else uploader.NOT_CONNECTED_MSG)
        instagram.post_pending(meta["id"])
    return meta
