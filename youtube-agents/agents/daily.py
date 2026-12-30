"""Daily posting: makes one video for a time slot and posts it to YouTube and Instagram.

config/channel.yaml -> daily.slots lists the style of each daily slot, e.g. [motion, blocky, motion]:
  illustrated = AI-drawn picture story (2D cartoon, 3D film, anime, watercolour...), for EVERYONE
  stickman = Hindi stickman story drawn in code (free, no image API); stickman-long = 5-10 min horizontal version
  story  = Hindi 3D blocky "story time" for EVERYONE (twists, karma, family, funny life), general audience
  long-story = MANUAL ONLY 8-15 min Sharma magical-rule episode, landscape, YouTube/Facebook (never a daily slot)
  english-fantasy = English fantasy part series TEST, slot 2 only (1/day extra, publish 21:30 IST)
  blocky = Hindi 3D kids' story ("In this town..."), made for kids
  motion = trending-topic video from the daily trend research (facts, money, motivation...), for a general audience
"""
from __future__ import annotations

from . import analyst, approval, instagram, research, uploader, video_maker
from .common import IDEAS_FILE, PUBLISHED_FILE, QUEUE, load_config, log, read_json, write_json, youtube_ready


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


def story_config(cfg: dict) -> dict:
    """Blocky 3D "story time" for everyone (not only kids)."""
    import copy
    c = copy.deepcopy(cfg)
    st = cfg.get("story_time") or {}
    c["story_audience"] = "all"
    c["video"]["style"] = "blocky"
    c["upload"]["made_for_kids"] = False
    c["channel"].update(niche=st.get("niche", "Hindi 3D animated story time for the whole family: twists, karma, emotions, funny life"),
                        audience=st.get("audience", "everyone in India: teens, adults, parents and kids"),
                        tone=st.get("tone", "gripping storyteller: suspense, emotion and a twist, warm and clean"))
    return c


def english_config(cfg: dict, fmt: dict | None = None) -> dict:
    """English fantasy test slot: same blocky engine/realistic scene, English everything else.

    Only this slot's copy of the config changes; Hindi slots keep language, voice and SEO.
    """
    import copy
    c = copy.deepcopy(story_config(cfg))
    ef = cfg.get("english_fantasy") or {}
    c["english_fantasy_mode"] = True
    if fmt is not None:
        c["preset_format"] = fmt   # already counted in state; blocky must not advance again
    c["channel"].update(language="en",
                        niche="English 3D blocky fantasy part series: mocked weakest hero, secret power, cliffhanger every part",
                        audience="global English-speaking teens and young adults who watch fantasy part series",
                        tone="fast, bright, dramatic first-person hero narration")
    c["video"]["story_voice"] = ef.get("voice", "en-US-AndrewNeural")
    c["video"]["voice_rate"] = ef.get("voice_rate", "+25%")
    c["video"]["voice_pitch"] = ef.get("voice_pitch", "+8Hz")
    c["video"]["story_max_seconds"] = 50
    return c


def make(style: str) -> dict:
    cfg = load_config()
    if style == "blocky":
        c = {**cfg, "video": {**cfg["video"], "style": "blocky"}}
        meta = video_maker.create(None, cfg=c)
    elif style == "story":
        meta = video_maker.create(None, cfg=story_config(cfg))
    elif style == "long-story":
        # Manual test mode only (run.py long-story / run-request.txt). No fallback to a Short:
        # a failed long render must be seen, not silently replaced. Daily slots are untouched.
        c = story_config(cfg)
        c["format"] = "long"
        c["long_story_mode"] = True
        seo_cfg = dict((c.get("story_time") or {}).get("seo") or {})
        seo_cfg["hashtags"] = [h for h in seo_cfg.get("hashtags", []) if h.lower() != "#shorts"]
        seo_cfg["description_intro"] = "शर्मा परिवार की लंबी कहानी ✨ पूरी कहानी एक ही वीडियो में, हर उम्र के लिए Hindi Story।"
        c["story_time"] = {**(c.get("story_time") or {}), "seo": seo_cfg}
        meta = video_maker.create(None, cfg=c)
        meta.update(platform="youtube", long_story=True)
        write_json(QUEUE / meta["id"] / "meta.json", meta)
    elif style == "english-fantasy":
        from . import formats
        fmt = formats.next_english_fantasy(cfg)
        if fmt is None:
            log("English fantasy test is off or its test parts are done "
                "(english_fantasy.enabled / test_parts in channel.yaml); skipping slot 2.")
            return {}
        meta = video_maker.create(None, cfg=english_config(cfg, fmt))
        ef = cfg.get("english_fantasy") or {}
        meta.update(language="en", series_part=fmt.get("series_part"), publish_target=str(ef.get("publish_time", "21:30")),
                    ig_hashtags=["#FantasyStory", "#AnimatedStory"])
        write_json(QUEUE / meta["id"] / "meta.json", meta)
    elif style == "illustrated":
        from . import illustrated
        c = story_config(cfg)
        c["video"]["style"] = "illustrated"
        try:
            meta = illustrated.create(c, video_maker.post_notes, video_maker.duration)
        except Exception as e:  # e.g. image model needs billing: don't lose the day's slot
            log(f"Illustrated story failed ({e}); making a 3D story time video instead.")
            meta = video_maker.create(None, cfg=story_config(cfg))
    elif style in ("stickman", "stickman-long"):
        from . import stickman
        c = story_config(cfg)
        c["video"]["style"] = "stickman"
        c["format"] = "long" if style == "stickman-long" else "shorts"
        try:
            meta = stickman.create(c, video_maker.post_notes, video_maker.duration)
        except Exception as e:  # don't lose the day's slot
            log(f"Stickman video failed ({e}); making a 3D story time video instead.")
            c = story_config(cfg)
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
        raise RuntimeError(f"Unknown daily style '{style}'. Use illustrated, stickman, stickman-long, story, long-story, english-fantasy, blocky or motion.")
    return meta


def post_held_reel() -> None:
    """A Reel finished outside the posting window (instagram.post_window) was held back: post it now, before the
    next video is made (a render takes a long time). One per run, so held Reels never go out in a burst."""
    try:
        if instagram.active():
            instagram.post_pending(limit=1)
    except Exception as e:
        log(f"(couldn't post the held Instagram Reel: {str(e)[:200]})")


def check_scheduled() -> None:
    """Scheduled YouTube uploads (upload.privacy: scheduled): once a video's time has passed, did YouTube really make it
    public? Google locks uploads from a new unapproved app to private. This asks YouTube at every daily job, so a lock
    shows up in the log within hours (WARNING ... still shows it as private) instead of at the weekly analysis."""
    try:
        published = read_json(PUBLISHED_FILE, [])
        if youtube_ready() and any(p.get("privacy") == "scheduled" for p in published):
            analyst.refresh_visibility(published)
    except Exception as e:
        log(f"(couldn't check the scheduled videos: {str(e)[:200]})")


def run(slot: int | None = None, style: str | None = None) -> dict:
    """Make the slot's video, upload it to YouTube (auto mode) and post it to Instagram."""
    cfg = load_config()
    slots = (cfg.get("daily") or {}).get("slots") or []
    if slot is not None and style is None and slots and slot >= len(slots):
        # A timer for a slot that no longer exists (e.g. cron-job.org still firing an old slot after
        # daily.slots was shortened): make nothing instead of wrapping round to another slot's style.
        log(f"Skipping daily slot {slot}: only {len(slots)} slots are configured (0-{len(slots) - 1}).")
        return {}
    style = style or slot_style(cfg, slot or 0)
    if style != "long-story":   # manual long test: don't post held Reels or touch slot bookkeeping
        post_held_reel()
        check_scheduled()
    log(f"Daily slot {slot if slot is not None else '-'}: making a {style} video")
    meta = make(style)
    if not meta:   # English test finished/off: nothing to post, Hindi slots unaffected
        return {}
    if approval.enabled(cfg):
        # Owner approval hold: generate only. Record the preview for Shailesh and post
        # nothing (YouTube/Instagram/Facebook) until approval is recorded. The slot is
        # still marked done by run.py so timers do not generate a duplicate today;
        # slots_done means "generation ran", not "posted".
        try:
            caption = instagram.caption(meta, cfg)
        except Exception:
            caption = meta.get("instagram_caption", "")
        approval.hold(meta, slot=slot, style=style, caption=caption, cfg=cfg)
        log("Approval hold: video generated and held for Shailesh's approval. Nothing posted.")
        return meta
    ig_only = slot is not None and slot in ((cfg.get("daily") or {}).get("instagram_only_slots") or [])
    if ig_only:  # keeps YouTube under its daily upload quota (see daily.instagram_only_slots)
        log("This slot posts to Instagram only (YouTube's daily upload quota is kept for the other slots).")
        meta["platform"] = "instagram"
        write_json(QUEUE / meta["id"] / "meta.json", meta)
        instagram.post_pending(meta["id"])
    elif cfg["upload"].get("mode", "manual") == "auto" and youtube_ready():
        try:
            uploader.upload(meta["id"])  # also posts it to Instagram
        except uploader.YouTubeQuotaError as e:
            log(f"{e} Posting to Instagram now; run the `upload` task after 1:30 PM to put it on YouTube too.")
            instagram.post_pending(meta["id"])
        except Exception as e:
            # Whatever went wrong on YouTube, the Reel is the part that gets views: it goes out now. The job still ends
            # as failed (and is not marked done), so the error is seen.
            log(f"YouTube upload failed ({str(e)[:300]}). Posting to Instagram now.")
            instagram.post_pending(meta["id"])
            raise
    elif style == "long-story":
        log("Long story is ready in the queue/Releases for YouTube + Facebook. It is not posted to "
            "Instagram as a Reel; cut parts from it for Instagram instead.")
    else:
        log(uploader.MANUAL_MSG if cfg["upload"].get("mode") != "auto" else uploader.NOT_CONNECTED_MSG)
        instagram.post_pending(meta["id"])
    return meta
