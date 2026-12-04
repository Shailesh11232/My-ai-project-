"""Instagram agent: posts finished videos to Instagram as Reels.

Needs two GitHub secrets: IG_USER_ID (the number under your account on the Meta app's
"API setup" page) and IG_ACCESS_TOKEN (from "Generate token" on that page).

The video is uploaded straight from the GitHub runner (Meta's "resumable upload"), so it
doesn't need a public link. Steps: create a Reel container -> upload the MP4 -> wait for
Instagram to process it -> publish.
"""
from __future__ import annotations

import os
import re
import subprocess
import time
from pathlib import Path

import requests

from .common import QUEUE, drop_video, fetch_video, load_config, log, now_iso, read_json, write_json

CAPTION_LIMIT = 2200   # Instagram's caption limit
HASHTAG_LIMIT = 30     # Instagram rejects captions with more hashtags than this
PROCESS_WAIT = 15 * 60  # how long to wait for Instagram to process a video (seconds)

NOT_CONNECTED_MSG = ("Instagram isn't connected: add the GitHub secrets IG_USER_ID and IG_ACCESS_TOKEN "
                     "(see README, 'Instagram Reels').")


def ready() -> bool:
    return bool(os.environ.get("IG_USER_ID") and os.environ.get("IG_ACCESS_TOKEN"))


def settings(cfg: dict | None = None) -> dict:
    cfg = cfg or load_config()
    ig = cfg.get("instagram") or {}
    return {"enabled": ig.get("enabled", True), "since": str(ig.get("since") or ""),
            "api_version": ig.get("api_version", "v24.0"), "share_to_feed": ig.get("share_to_feed", True),
            "extra_hashtags": ig.get("extra_hashtags", [])}


def active(cfg: dict | None = None) -> bool:
    """True when Instagram posting is switched on and the secrets are set."""
    return ready() and bool(settings(cfg)["enabled"])


# ---------------------------------------------------------------- Graph API

class InstagramError(RuntimeError):
    pass


def _token() -> str:
    return os.environ["IG_ACCESS_TOKEN"].strip()


def _host() -> str:
    # Tokens from "Instagram login" start with IG and use graph.instagram.com;
    # Facebook / system-user tokens (EAA...) use graph.facebook.com.
    return "graph.instagram.com" if _token().startswith("IG") else "graph.facebook.com"


def _url(path: str, cfg: dict | None = None) -> str:
    return f"https://{_host()}/{settings(cfg)['api_version']}/{path.lstrip('/')}"


def _check(r: requests.Response) -> dict:
    try:
        data = r.json()
    except ValueError:
        data = {}
    err = data.get("error") if isinstance(data, dict) else None
    if r.ok and not err:
        return data
    err = err or {}
    msg = err.get("error_user_msg") or err.get("message") or r.text[:300]
    code = err.get("code")
    if code == 190:
        raise InstagramError(f"Instagram token is invalid or expired ({msg}). Generate a new token on the Meta app's "
                             "'API setup with Unified login' page and save it as the IG_ACCESS_TOKEN secret.")
    if code in (10, 200) or r.status_code == 403:
        raise InstagramError(f"Instagram refused permission ({msg}). Check the token includes "
                             "instagram_business_content_publish (or instagram_content_publish).")
    if code in (4, 9, 17, 32, 613) or r.status_code == 429:
        raise InstagramError(f"Instagram rate limit reached ({msg}). It will try again on the next run.")
    raise InstagramError(f"Instagram API error {r.status_code}"
                         f"{f' (code {code})' if code else ''}: {msg}")


def _get(path: str, **params) -> dict:
    params["access_token"] = _token()
    return _check(requests.get(_url(path), params=params, timeout=60))


def _post(path: str, **data) -> dict:
    data["access_token"] = _token()
    return _check(requests.post(_url(path), data=data, timeout=60))


def check() -> dict:
    """Confirm the secrets work, without posting anything."""
    if not ready():
        raise InstagramError(NOT_CONNECTED_MSG)
    uid = os.environ["IG_USER_ID"].strip()
    info = _get(uid, fields="id,username")
    log(f"Instagram connected: @{info.get('username', '?')} (id {info.get('id')}) via {_host()}")
    if str(info.get("id")) != uid:
        log(f"  Note: the API reports id {info.get('id')}, but IG_USER_ID is {uid}. "
            f"If posting fails, set IG_USER_ID to {info.get('id')}.")
    _refresh_token()
    return info


_refreshed = False


def _refresh_token() -> None:
    """Instagram-login tokens last 60 days. Refreshing tells us how long is left (and extends
    it when the token is saved again). System-user tokens (EAA...) don't expire, so they're skipped."""
    global _refreshed
    if _refreshed or not _token().startswith("IG"):
        return
    _refreshed = True
    try:
        r = requests.get("https://graph.instagram.com/refresh_access_token",
                         params={"grant_type": "ig_refresh_token", "access_token": _token()}, timeout=30)
        data = _check(r)
    except Exception as e:  # tokens younger than 24 hours can't be refreshed yet; that's fine
        log(f"  (Instagram token not refreshed: {str(e)[:160]})")
        return
    days = int(data.get("expires_in", 0)) // 86400
    new = data.get("access_token", "")
    saved = _save_token(new) if new and new != _token() else False
    if saved:
        log(f"Instagram token refreshed and saved: valid for {days} more days.")
    elif days <= 10:
        log(f"WARNING: the Instagram token expires in about {days} days. Generate a new one on the Meta app's "
            "'API setup' page and save it as the IG_ACCESS_TOKEN secret.")
    else:
        log(f"Instagram token valid for about {days} more days.")


def _save_token(token: str) -> bool:
    """Save a refreshed token back to the IG_ACCESS_TOKEN secret. Only possible when the optional
    GH_SECRETS_TOKEN secret (a GitHub token allowed to edit secrets) is set; GitHub's own token can't."""
    admin = os.environ.get("GH_SECRETS_TOKEN")
    repo = os.environ.get("GITHUB_REPOSITORY")
    if not (admin and repo):
        return False
    r = subprocess.run(["gh", "secret", "set", "IG_ACCESS_TOKEN", "--repo", repo], input=token, text=True,
                       capture_output=True, env={**os.environ, "GH_TOKEN": admin})
    if r.returncode != 0:
        log(f"  Could not save the refreshed Instagram token: {r.stderr.strip()[:200]}")
        return False
    os.environ["IG_ACCESS_TOKEN"] = token
    return True


# ---------------------------------------------------------------- caption

def caption(meta: dict, cfg: dict | None = None) -> str:
    """Title + description, with YouTube-only bits (#shorts) swapped for Instagram ones."""
    title = re.sub(r"\s*#shorts\b", "", meta.get("title", ""), flags=re.I).strip(" |")
    desc = meta.get("description", "").strip()
    desc = re.sub(r"#shorts\b", "#reels", desc, flags=re.I)
    text = title + ("\n\n" + desc if desc else "")
    extra = [h if h.startswith("#") else f"#{h}" for h in settings(cfg)["extra_hashtags"]]
    if extra:
        text += "\n\n" + " ".join(extra)
    # keep the first 30 distinct hashtags, drop repeats and the rest
    seen: set[str] = set()

    def keep(m: re.Match) -> str:
        tag = m.group(0).lower()
        if tag in seen or len(seen) >= HASHTAG_LIMIT:
            return ""
        seen.add(tag)
        return m.group(0)

    text = re.sub(r"#[^\s#]+", keep, text)
    text = re.sub(r"[ \t]+\n", "\n", re.sub(r"[ \t]{2,}", " ", text)).strip()
    return text[:CAPTION_LIMIT]


# ---------------------------------------------------------------- posting

def post(meta: dict, video: Path, cfg: dict | None = None) -> dict:
    """Upload one MP4 as a Reel and publish it. Returns {"id", "url"}."""
    cfg = cfg or load_config()
    if not ready():
        raise InstagramError(NOT_CONNECTED_MSG)
    uid = os.environ["IG_USER_ID"].strip()
    _refresh_token()
    size = video.stat().st_size

    log(f"Instagram: creating Reel for '{meta['title']}' ({size / 1e6:.1f} MB)…")
    container = _post(f"{uid}/media", media_type="REELS", upload_type="resumable", caption=caption(meta, cfg),
                      share_to_feed="true" if settings(cfg)["share_to_feed"] else "false")
    cid = container["id"]
    upload_uri = container.get("uri") or f"https://rupload.facebook.com/ig-api-upload/{settings(cfg)['api_version']}/{cid}"

    log("Instagram: uploading video…")
    with open(video, "rb") as f:
        r = requests.post(upload_uri, data=f, timeout=600, headers={
            "Authorization": f"OAuth {_token()}", "offset": "0", "file_size": str(size),
            "Content-Type": "application/octet-stream"})
    result = _check(r)
    if result.get("success") is False:
        raise InstagramError(f"Instagram upload failed: {result}")

    log("Instagram: waiting for processing…")
    waited, status = 0, {}
    while waited < PROCESS_WAIT:
        status = _get(cid, fields="status_code,status")
        code = status.get("status_code")
        if code in ("FINISHED", "PUBLISHED"):
            break
        if code in ("ERROR", "EXPIRED"):
            raise InstagramError(f"Instagram couldn't process the video: {status.get('status') or code}")
        time.sleep(10)
        waited += 10
    else:
        raise InstagramError(f"Instagram was still processing after {PROCESS_WAIT // 60} minutes "
                             f"({status.get('status_code')}). It will try again on the next run.")

    media_id = None
    for attempt in range(3):  # publishing right after FINISHED occasionally fails once
        try:
            media_id = _post(f"{uid}/media_publish", creation_id=cid)["id"]
            break
        except InstagramError as e:
            if attempt == 2 or "rate limit" in str(e) or "token" in str(e):
                raise
            time.sleep(15)
    try:
        url = _get(media_id, fields="permalink").get("permalink") or ""
    except InstagramError:
        url = ""
    log(f"Instagram Reel published: {url or media_id}")
    return {"id": media_id, "url": url}


def _eligible(meta: dict, since: str) -> bool:
    if meta.get("instagram_id") or meta.get("instagram_skipped"):
        return False
    if meta.get("status") not in ("ready", "uploaded"):
        return False
    return not since or meta.get("created_at", "") >= since


def pending(cfg: dict | None = None) -> list[dict]:
    since = settings(cfg)["since"]
    metas = [read_json(f, {}) for f in QUEUE.glob("*/meta.json")]
    return sorted((m for m in metas if _eligible(m, since)), key=lambda m: m["created_at"])


def post_pending(video_id: str | None = None, limit: int = 3) -> list[dict]:
    """Post videos that aren't on Instagram yet (oldest first). Errors are logged, not raised,
    so a problem with Instagram never stops the YouTube work."""
    cfg = load_config()
    if not active(cfg):
        if video_id:
            log(NOT_CONNECTED_MSG if not ready() else "Instagram posting is off (instagram.enabled: false).")
        return []
    todo = pending(cfg)
    if video_id:
        todo = [m for m in todo if m["id"] == video_id]
        if not todo:
            log(f"Video {video_id} isn't waiting for Instagram (already posted, skipped, or not found).")
    done = []
    for meta in todo[:limit]:
        folder = QUEUE / meta["id"]
        try:
            fetch_video(meta["id"], folder)
        except subprocess.CalledProcessError:
            log(f"Instagram: skipping '{meta['title']}', its video file is no longer in Releases.")
            meta["instagram_skipped"] = "video file no longer available"
            write_json(folder / "meta.json", meta)
            continue
        video = folder / "video.mp4"
        if not video.exists():
            log(f"Instagram: skipping '{meta['title']}', video file missing.")
            continue
        try:
            res = post(meta, video, cfg)
        except Exception as e:
            log(f"Instagram posting failed: {e}")
            meta["instagram_error"] = str(e)[:300]
            write_json(folder / "meta.json", meta)
            if "rate limit" in str(e) or "token" in str(e) or "permission" in str(e):
                break  # the next video would fail the same way
            continue
        meta.pop("instagram_error", None)
        meta.update(instagram_id=res["id"], instagram_url=res["url"], instagram_posted_at=now_iso())
        write_json(folder / "meta.json", meta)
        done.append(meta)
        if meta.get("status") == "uploaded":  # YouTube is done too, so the release isn't needed any more
            video.unlink(missing_ok=True)
            drop_video(meta["id"])
    return done


def release_still_needed(meta: dict) -> bool:
    """True if the video's release must be kept because it hasn't been posted to Instagram yet."""
    return active() and _eligible({**meta, "status": "ready"}, settings()["since"])
