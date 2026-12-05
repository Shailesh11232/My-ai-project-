"""Upload agent: uploads the next ready video in data/queue to YouTube."""
from __future__ import annotations

from . import instagram, seo
from .common import (PUBLISHED_FILE, QUEUE, drop_video, fetch_video, lang_code, load_config, youtube_can, youtube_ready, log, now_iso, read_json,
                     write_json, youtube)


class YouTubeQuotaError(RuntimeError):
    """YouTube refused the upload because today's API quota (10,000 units, ~6 uploads) is used up."""


def ready_videos() -> list[dict]:
    items = []
    for meta_file in QUEUE.glob("*/meta.json"):
        meta = read_json(meta_file, {})
        if meta.get("status") == "ready" and meta.get("platform") != "instagram":  # Instagram-only videos skip YouTube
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
    if cfg["upload"].get("mode", "manual") != "auto":
        raise RuntimeError(MANUAL_MSG)
    if not youtube_ready():
        raise RuntimeError(NOT_CONNECTED_MSG)
    queue = ready_videos()
    meta = next((m for m in queue if m["id"] == video_id), None) if video_id else (queue[0] if queue else None)
    if not meta:
        raise RuntimeError("No ready videos in the queue. Run: python run.py create")

    folder = QUEUE / meta["id"]
    fetch_video(meta["id"], folder)
    video = folder / "video.mp4"
    if not video.exists():
        raise RuntimeError(f"Video file missing: {video}")

    if meta.get("audience") != "general":  # the kids'-story SEO rules don't fit trend videos
        meta = seo.polish(meta, cfg)  # latest SEO rules, also for videos made before they existed
    up = cfg["upload"]
    body = {
        "snippet": {
            "title": meta["title"][:100],
            "description": meta["description"][:4900],
            "tags": meta["tags"][:30],
            "categoryId": str(up["category_id"]),
            "defaultLanguage": lang_code(cfg),
            "defaultAudioLanguage": lang_code(cfg),
        },
        "status": {
            "privacyStatus": up["privacy"],
            "selfDeclaredMadeForKids": bool(meta.get("made_for_kids", up["made_for_kids"])),
            "containsSyntheticMedia": bool(up["contains_synthetic_media"]),
        },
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
    log(f"Uploading '{meta['title']}' as {up['privacy']}…")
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
        log(f"WARNING: the video went to channel {landed}, not {expected}. It is {up['privacy']}; "
            "delete it in YouTube Studio and reconnect with the right channel.")

    thumb = folder / "thumbnail.jpg"
    if thumb.exists():
        try:
            yt.thumbnails().set(videoId=yt_id, media_body=MediaFileUpload(str(thumb))).execute()
            log("Custom thumbnail set.")
        except HttpError as e:
            log(f"Could not set thumbnail (the channel may need phone verification): {e.reason}")

    published = read_json(PUBLISHED_FILE, [])
    record = {"id": meta["id"], "youtube_id": yt_id, "url": url, "title": meta["title"],
              "uploaded_at": now_iso(), "privacy": up["privacy"], "duration_seconds": meta.get("duration_seconds")}
    published.append(record)
    write_json(PUBLISHED_FILE, published)

    meta.update(status="uploaded", youtube_id=yt_id, url=url, uploaded_at=record["uploaded_at"])
    write_json(folder / "meta.json", meta)
    instagram.post_pending(meta["id"])  # same file, so it goes to Instagram before it's deleted
    if not instagram.release_still_needed(read_json(folder / "meta.json", meta)):
        for f in ("video.mp4", "thumbnail.jpg"):
            (folder / f).unlink(missing_ok=True)
        drop_video(meta["id"])
    else:
        log("Keeping the video in Releases until it's posted to Instagram.")
    return record
