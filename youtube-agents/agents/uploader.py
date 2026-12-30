"""Upload agent: uploads the next ready video in data/queue to YouTube."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

from . import approval, instagram, seo
from .common import (PUBLISHED_FILE, QUEUE, drop_video, fetch_video, lang_code, load_config, youtube_can, youtube_ready, log, now_iso, read_json,
                     write_json, youtube)
from .schedule import TZ


class YouTubeQuotaError(RuntimeError):
    """YouTube refused the upload because today's API quota (10,000 units, ~6 uploads) is used up."""


PRIVACY_CHOICES = ("scheduled", "public", "unlisted", "private")
DEFAULT_PUBLISH_TIMES = ["12:45", "19:45"]   # India time: lunch + prime evening peak targets


def _clock(text) -> tuple[int, int]:
    hour, minute = str(text).strip().split(":")
    return int(hour), int(minute)


def _utc(text: str) -> datetime:
    return datetime.fromisoformat(str(text).replace("Z", "+00:00")).astimezone(timezone.utc)


def next_publish_time(cfg: dict, published: list[dict], now: datetime | None = None,
                      meta: dict | None = None) -> datetime:
    """When a video uploaded now goes public (upload.privacy: scheduled), in UTC.

    It is the next of upload.publish_times (India time, the lunch/evening peak targets) that is at
    least upload.publish_min_lead_minutes away and that no other scheduled video has yet.
    Late fallback: if generation finished just after a target (within
    upload.publish_late_grace_minutes) and the next target is hours away, go public as soon as
    allowed in the same peak window instead of slipping to the next target or next day — unless
    another video already goes public near then (a burst stays spread over the targets)."""
    up = cfg.get("upload") or {}
    # Per-video target (English fantasy 21:30): schedule to that time today, or as soon
    # as allowed tonight if generation finished after it. Hindi times are never taken.
    if meta and meta.get("publish_target"):
        now_tz = (now or datetime.now(timezone.utc)).astimezone(TZ)
        earliest = now_tz + timedelta(minutes=float(up.get("publish_min_lead_minutes", 20)))
        hour, minute = _clock(meta["publish_target"])
        at = now_tz.replace(hour=hour, minute=minute, second=0, microsecond=0)
        taken = {_utc(p["publish_at"]) for p in published if p.get("publish_at")}
        if at >= earliest and at.astimezone(timezone.utc) not in taken:
            return at.astimezone(timezone.utc)
        if at < earliest:
            return earliest.astimezone(timezone.utc).replace(second=0, microsecond=0)
        return (at + timedelta(days=1)).astimezone(timezone.utc)
    times = sorted(up.get("publish_times") or DEFAULT_PUBLISH_TIMES, key=_clock)
    now_tz = (now or datetime.now(timezone.utc)).astimezone(TZ)
    earliest = now_tz + timedelta(minutes=float(up.get("publish_min_lead_minutes", 20)))
    taken = {_utc(p["publish_at"]) for p in published if p.get("publish_at")}
    candidate = None
    for days in range(31):
        day = (earliest + timedelta(days=days)).date()
        for t in times:
            hour, minute = _clock(t)
            at = datetime(day.year, day.month, day.day, hour, minute, tzinfo=TZ).astimezone(timezone.utc)
            if at >= earliest and at not in taken:
                candidate = at
                break
        if candidate:
            break
    if candidate is None:
        return earliest.astimezone(timezone.utc).replace(second=0, microsecond=0)
    grace = timedelta(minutes=float(up.get("publish_late_grace_minutes", 120)))
    missed = [now_tz.replace(hour=h, minute=m, second=0, microsecond=0)
              for h, m in (_clock(t) for t in times)]
    missed = [at for at in missed if at <= now_tz]
    soon = earliest.astimezone(timezone.utc).replace(second=0, microsecond=0)
    if (missed and now_tz - max(missed) <= grace
            and candidate - soon > timedelta(hours=3)
            and all(abs((soon - at).total_seconds()) > 3 * 3600 for at in taken)):
        return soon
    return candidate


def api_time(when: datetime) -> str:
    """The format YouTube wants for status.publishAt, e.g. 2026-12-08T05:30:00.000Z"""
    return when.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")


def status_body(cfg: dict, meta: dict, publish_at: datetime | None) -> dict:
    """The "status" part of the upload request. A scheduled video is uploaded as private with a publish time:
    that is how YouTube's own Schedule option works, and YouTube makes it public at that time by itself."""
    up = cfg["upload"]
    status = {
        "privacyStatus": "private" if publish_at else up["privacy"],
        "selfDeclaredMadeForKids": bool(meta.get("made_for_kids", up["made_for_kids"])),
        "containsSyntheticMedia": bool(up["contains_synthetic_media"]),
    }
    if publish_at:
        status["publishAt"] = api_time(publish_at)
    return status


def ready_videos() -> list[dict]:
    # Approval hold: only approved videos are ready to upload. Pending/rejected/
    # posted/unknown videos are skipped, so an older held reel never blocks an
    # approved one and a held reel can never auto-post.
    cfg = load_config()
    queue = approval.load_queue() if approval.enabled(cfg) else None
    items = []
    for meta_file in QUEUE.glob("*/meta.json"):
        meta = read_json(meta_file, {})
        if meta.get("status") == "ready" and meta.get("platform") != "instagram":  # Instagram-only videos skip YouTube
            if approval.can_post(meta, cfg, queue):
                items.append(meta)
    return sorted(items, key=lambda m: m["created_at"])


MANUAL_MSG = ("Manual posting is on (upload.mode: manual in config/channel.yaml): open GitHub → Releases, "
              "download the video and post it from the YouTube app. To post automatically, set upload.mode: auto "
              "and connect YouTube (see README).")


NOT_CONNECTED_MSG = ("YouTube isn't connected yet: add the secrets YT_CLIENT_ID, YT_CLIENT_SECRET and "
                     "YT_REFRESH_TOKEN (see README, setup step 3). Until then, post videos yourself from GitHub → Releases.")


def upload(video_id: str | None = None) -> dict:
    from googleapiclient.errors import HttpError
    from googleapiclient.http import MediaFileUpload

    cfg = load_config()
    if approval.enabled(cfg) and video_id and not approval.can_post({"id": video_id}, cfg):
        status = approval.status_for(video_id) or "no approval entry"
        log(f"Approval hold: video {video_id} is {status}, so it is NOT uploaded to "
            "YouTube/Instagram. Post only after Shailesh approves it.")
        return {"id": video_id, "status": status}
    if cfg["upload"].get("mode", "manual") != "auto":
        raise RuntimeError(MANUAL_MSG)
    privacy = cfg["upload"].get("privacy", "private")
    if privacy not in PRIVACY_CHOICES:
        raise RuntimeError(f"upload.privacy in config/channel.yaml is '{privacy}': use scheduled, public, unlisted or private.")
    if not youtube_ready():
        raise RuntimeError(NOT_CONNECTED_MSG)
    queue = ready_videos()
    meta = next((m for m in queue if m["id"] == video_id), None) if video_id else (queue[0] if queue else None)
    if not meta:
        if approval.enabled(cfg):
            log("Approval hold: no approved video is waiting to upload. "
                "Pending/rejected reels stay held until Shailesh approves one.")
            return {}
        raise RuntimeError("No ready videos in the queue. Run: python run.py create")

    folder = QUEUE / meta["id"]
    fetch_video(meta["id"], folder)
    video = folder / "video.mp4"
    if not video.exists():
        raise RuntimeError(f"Video file missing: {video}")

    if meta.get("format") == "english_fantasy":
        meta = seo.polish(meta, {**cfg, "seo": {**cfg.get("seo", {}),
                                                **(cfg.get("english_fantasy") or {}).get("seo", {})}})
    elif meta.get("audience") == "general":
        # General-audience stories use the story_time keywords. Re-polish at upload too, so
        # videos queued before a packaging fix still get it (polish is idempotent).
        meta = seo.polish(meta, {**cfg, "seo": {**cfg.get("seo", {}),
                                                **cfg.get("story_time", {}).get("seo", {})}})
    else:
        meta = seo.polish(meta, cfg)  # latest SEO rules, also for videos made before they existed
    up = cfg["upload"]
    publish_at = next_publish_time(cfg, read_json(PUBLISHED_FILE, []), meta=meta) if privacy == "scheduled" else None
    shown = f"scheduled (public on {publish_at.astimezone(TZ):%a %d %b %H:%M} India time)" if publish_at else privacy
    body = {
        "snippet": {
            "title": meta["title"][:100],
            "description": meta["description"][:4900],
            "tags": meta["tags"][:30],
            # General-audience stories are Entertainment (24), not Education (27):
            # category is a discovery signal and our Sharma/episodic stories are not lessons.
            "categoryId": str(up.get("category_id_general", 24)
                              if meta.get("audience") == "general" else up["category_id"]),
            "defaultLanguage": meta.get("language") or lang_code(cfg),
            "defaultAudioLanguage": meta.get("language") or lang_code(cfg),
        },
        "status": status_body(cfg, meta, publish_at),
    }
    yt = youtube()
    if not youtube_can("upload"):
        raise RuntimeError("Your YouTube login doesn't include permission to upload. Redo setup step 3, "
                           "tick every box, and save the new refresh token as YT_REFRESH_TOKEN.")
    expected = cfg["channel"].get("youtube_channel_id")
    if expected and not youtube_can("read"):
        log("Can't check which channel this login belongs to (no 'read' permission); will confirm after upload.")
    elif expected:
        mine = yt.channels().list(part="id,snippet", mine=True).execute().get("items", [])
        if not any(c["id"] == expected for c in mine):
            names = ", ".join(f"{c['snippet']['title']} ({c['id']})" for c in mine) or "none"
            raise RuntimeError(f"Safety stop: the connected Google account manages {names}, "
                               f"not channel {expected}. Reconnect with the right account/channel.")
    log(f"Uploading '{meta['title']}' as {shown}…")
    request = yt.videos().insert(part="snippet,status", body=body,
                                 media_body=MediaFileUpload(str(video), chunksize=8 << 20, resumable=True))
    response = None
    try:
        while response is None:
            status, response = request.next_chunk()
            if status:
                log(f"  {int(status.progress() * 100)}%")
    except HttpError as e:
        if "quotaExceeded" in str(e) or "uploadLimitExceeded" in str(e) or "rateLimitExceeded" in str(e):
            raise YouTubeQuotaError("YouTube's daily upload quota is used up (it resets at 1:30 PM India time).") from e
        raise
    yt_id = response["id"]
    url = f"https://youtu.be/{yt_id}"
    log(f"Uploaded: {url}")
    landed = response.get("snippet", {}).get("channelId")
    if expected and landed and landed != expected:
        log(f"WARNING: the video went to channel {landed}, not {expected}. It is {shown}; "
            "delete it in YouTube Studio and reconnect with the right channel.")

    # Playlist: only when the owner has set upload.playlist_id (create the playlist in
    # YouTube Studio once, paste its ID in config). Non-fatal: a playlist failure must
    # never lose an upload. End screens/cards and pinning a comment have no public API.
    playlist_id = str(up.get("playlist_id") or "").strip()
    if playlist_id:
        try:
            yt.playlistItems().insert(part="snippet", body={"snippet": {
                "playlistId": playlist_id,
                "resourceId": {"kind": "youtube#video", "videoId": yt_id}}}).execute()
            log("Added to playlist.")
        except HttpError as e:
            log(f"Could not add to playlist (check upload.playlist_id): {e.reason}")
    if meta.get("end_card"):
        log(f"Pinned-comment suggestion (pin it in YouTube Studio; the API cannot pin): "
            f"{meta['end_card']}")

    thumb = folder / "thumbnail.jpg"
    if thumb.exists():
        try:
            yt.thumbnails().set(videoId=yt_id, media_body=MediaFileUpload(str(thumb))).execute()
            log("Custom thumbnail set.")
        except HttpError as e:
            log(f"Could not set thumbnail (the channel may need phone verification): {e.reason}")

    published = read_json(PUBLISHED_FILE, [])
    record = {"id": meta["id"], "youtube_id": yt_id, "url": url, "title": meta["title"],
              "uploaded_at": now_iso(), "privacy": "scheduled" if publish_at else privacy,
              "duration_seconds": meta.get("duration_seconds")}
    if publish_at:
        record["publish_at"] = publish_at.isoformat(timespec="seconds")
    published.append(record)
    write_json(PUBLISHED_FILE, published)

    meta.update(status="uploaded", youtube_id=yt_id, url=url, uploaded_at=record["uploaded_at"])
    if publish_at:
        meta["publish_at"] = record["publish_at"]
    write_json(folder / "meta.json", meta)
    instagram.post_pending(meta["id"])  # same file, so it goes to Instagram before it's deleted
    # Approval entry: mark posted once every intended platform has it. If Instagram
    # still owes a post (held by window/gap or failed), stay "approved" so the Reel
    # can retry via the instagram task; meta status "uploaded" stops a YouTube re-upload.
    _after = read_json(folder / "meta.json", meta)
    if _after.get("instagram_id") or meta.get("platform") == "youtube" or meta.get("long_story") \
            or not instagram.active(cfg):
        approval.mark_posted(meta["id"], youtube_url=url,
                             instagram_url=_after.get("instagram_url", ""))
    # Long stories stay in Releases after the YouTube upload: the same file is the Facebook full
    # video (and the source for Instagram parts), so it must not be deleted here.
    if meta.get("long_story"):
        log("Keeping the long-story file in Releases for Facebook / Instagram parts.")
    elif not instagram.release_still_needed(read_json(folder / "meta.json", meta)):
        for f in ("video.mp4", "thumbnail.jpg"):
            (folder / f).unlink(missing_ok=True)
        drop_video(meta["id"])
    else:
        log("Keeping the video in Releases until it's posted to Instagram.")
    return record
