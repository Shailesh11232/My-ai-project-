"""Instagram agent: posts finished videos to Instagram as Reels.

Needs two GitHub secrets: IG_USER_ID (the number under your account on the Meta app's
"API setup" page) and IG_ACCESS_TOKEN (from "Generate token" on that page).

The video is uploaded straight from the GitHub runner (Meta's "resumable upload"), so it
doesn't need a public link. Steps: create a Reel container -> upload the MP4 -> wait for
Instagram to process it -> publish.
"""
from __future__ import annotations

import copy
import os
import re
import subprocess
import time
from pathlib import Path

import requests

from .common import IDEAS_FILE, QUEUE, drop_video, fetch_video, load_config, log, now_iso, read_json, write_json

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
    extra = [h if h.startswith("#") else f"#{h}" for h in [*meta.get("ig_hashtags", []), *settings(cfg)["extra_hashtags"]]]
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
    text = "\n".join(line.strip() for line in re.sub(r"[ \t]{2,}", " ", text).splitlines())
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    return text[:CAPTION_LIMIT]


# ---------------------------------------------------------------- posting

def instagram_copy(video: Path) -> Path:
    """Instagram rejects some videos YouTube accepts (e.g. full-range "yuvj420p" colour from the frame renderer).
    Make a standard copy: H.264 High, yuv420p TV range, 30 fps, AAC 48 kHz stereo, moov atom first."""
    out = video.with_name("instagram.mp4")
    if out.exists() and out.stat().st_mtime >= video.stat().st_mtime:
        return out
    log("Instagram: making an Instagram-ready copy of the video…")
    r = subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(video),
         "-vf", "scale=1080:1920:force_original_aspect_ratio=decrease:in_range=auto:out_range=tv,"
                "pad=1080:1920:(ow-iw)/2:(oh-ih)/2,format=yuv420p",
         "-r", "30", "-c:v", "libx264", "-profile:v", "high", "-level", "4.1", "-preset", "veryfast", "-crf", "21",
         "-maxrate", "8M", "-bufsize", "16M", "-pix_fmt", "yuv420p", "-color_range", "tv",
         "-c:a", "aac", "-ar", "48000", "-ac", "2", "-b:a", "128k", "-movflags", "+faststart", str(out)],
        capture_output=True, text=True)
    if r.returncode != 0:
        log(f"  (couldn't convert the video, using the original: {r.stderr.strip()[-200:]})")
        return video
    return out


def public_video_url(video_id: str, video: Path | None = None) -> str | None:
    """Direct download link of the (Instagram-ready) video in GitHub Releases; works because the repo is public.
    Resolves GitHub's redirect so Instagram gets the final file address."""
    repo = os.environ.get("GITHUB_REPOSITORY")
    if not repo:
        return None
    name = "video.mp4"
    if video is not None and video.name != "video.mp4":  # put the converted copy next to the original
        up = subprocess.run(["gh", "release", "upload", f"video-{video_id}", str(video), "--clobber"],
                            capture_output=True, text=True)
        if up.returncode != 0:
            log(f"  (couldn't add the Instagram copy to Releases: {up.stderr.strip()[:160]})")
            return None
        name = video.name
    link = f"https://github.com/{repo}/releases/download/video-{video_id}/{name}"
    try:
        r = requests.head(link, allow_redirects=True, timeout=30)
        if r.ok and "html" not in r.headers.get("content-type", ""):
            return r.url
    except requests.RequestException:
        pass
    return None


def _container_from_url(uid: str, base: dict, url: str) -> str:
    log("Instagram: Instagram is downloading the video from GitHub Releases…")
    return _post(f"{uid}/media", video_url=url, **base)["id"]


def _container_resumable(uid: str, base: dict, video: Path, size: int, cfg: dict) -> str:
    container = _post(f"{uid}/media", upload_type="resumable", **base)
    cid = container["id"]
    upload_uri = container.get("uri") or f"https://rupload.facebook.com/ig-api-upload/{settings(cfg)['api_version']}/{cid}"
    log("Instagram: uploading video…")
    r = requests.post(upload_uri, data=video.read_bytes(), timeout=600, headers={
        "Authorization": f"OAuth {_token()}", "offset": "0", "file_size": str(size)})
    result = _check(r)
    if result.get("success") is False:
        raise InstagramError(f"Instagram upload failed: {result}")
    return cid


def _wait_finished(cid: str) -> str:
    log("Instagram: waiting for processing…")
    waited, status = 0, {}
    while waited < PROCESS_WAIT:
        status = _get(cid, fields="status_code,status")
        code = status.get("status_code")
        if code in ("FINISHED", "PUBLISHED"):
            return cid
        if code in ("ERROR", "EXPIRED"):
            raise InstagramError(f"Instagram couldn't process the video: {status.get('status') or code}")
        time.sleep(10)
        waited += 10
    raise InstagramError(f"Instagram was still processing after {PROCESS_WAIT // 60} minutes "
                         f"({status.get('status_code')}). It will try again on the next run.")


def post(meta: dict, video: Path, cfg: dict | None = None) -> dict:
    """Upload one MP4 as a Reel and publish it. Returns {"id", "url"}."""
    cfg = cfg or load_config()
    if not ready():
        raise InstagramError(NOT_CONNECTED_MSG)
    uid = os.environ["IG_USER_ID"].strip()
    _refresh_token()
    video = instagram_copy(video)
    size = video.stat().st_size

    log(f"Instagram: creating Reel for '{meta['title']}' ({size / 1e6:.1f} MB)…")
    base = dict(media_type="REELS", caption=caption(meta, cfg),
                share_to_feed="true" if settings(cfg)["share_to_feed"] else "false")
    url = public_video_url(meta["id"], video)
    methods = (["url", "resumable"] if url else ["resumable"])
    if settings(cfg).get("upload_method") == "resumable":
        methods = ["resumable"] + (["url"] if url else [])
    cid, problems = None, []
    for method in methods:
        try:
            cid = _container_from_url(uid, base, url) if method == "url" else _container_resumable(uid, base, video, size, cfg)
            cid = _wait_finished(cid)
            break
        except InstagramError as e:
            if "token" in str(e) or "permission" in str(e) or "rate limit" in str(e):
                raise
            problems.append(f"{method}: {e}")
            log(f"Instagram: {method} upload didn't work ({str(e)[:160]})")
            cid = None
    if not cid:
        raise InstagramError("Instagram couldn't take the video. " + " | ".join(problems))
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
        if meta.get("platform") == "instagram":  # Instagram-only video: finished
            meta["status"] = "posted"
            write_json(folder / "meta.json", meta)
        if meta.get("status") in ("uploaded", "posted"):  # nothing else needs the file, so free the release
            video.unlink(missing_ok=True)
            video.with_name("instagram.mp4").unlink(missing_ok=True)
            drop_video(meta["id"])
    return done


def release_still_needed(meta: dict) -> bool:
    """True if the video's release must be kept because it hasn't been posted to Instagram yet."""
    return active() and _eligible({**meta, "status": "ready"}, settings()["since"])


# ---------------------------------------------------------------- Reel stats

def refresh_stats() -> list[dict]:
    """Fetch views, likes, shares and saves for every posted Reel; saves them on each video's meta.json.
    Views/shares/saves need the instagram_business_manage_insights permission; likes work without it."""
    if not ready():
        return []
    out = []
    for meta_file in QUEUE.glob("*/meta.json"):
        meta = read_json(meta_file, {})
        mid = meta.get("instagram_id")
        if not mid:
            continue
        stats = dict(meta.get("instagram_stats") or {})
        try:
            basic = _get(mid, fields="like_count,comments_count")
            stats.update(likes=basic.get("like_count", 0), comments=basic.get("comments_count", 0))
        except InstagramError as e:
            log(f"  Couldn't read stats for '{meta['title'][:40]}': {str(e)[:120]}")
            if "token" in str(e):
                break
        try:
            for item in _get(f"{mid}/insights", metric="views,reach,shares,saved").get("data", []):
                stats[{"saved": "saves"}.get(item["name"], item["name"])] = (item.get("values") or [{}])[0].get("value", 0)
        except InstagramError:
            pass  # no insights permission: likes still give a signal
        if stats:
            meta["instagram_stats"] = stats
            write_json(meta_file, meta)
        out.append({"title": meta["title"], "category": meta.get("category") or ("kids story" if meta.get("style") == "blocky" else "other"),
                    "views": stats.get("views", 0), "likes": stats.get("likes", 0),
                    "shares": stats.get("shares", 0), "saves": stats.get("saves", 0)})
    out.sort(key=lambda r: (r["views"], r["likes"]), reverse=True)
    if out:
        log(f"Instagram stats updated for {len(out)} Reels.")
    return out


# ---------------------------------------------------------------- extra Instagram-only videos

def extra_settings(cfg: dict | None = None) -> dict:
    cfg = cfg or load_config()
    return {"enabled": False, "per_day": 1, "seconds": 35, **((cfg.get("instagram") or {}).get("extra_videos") or {})}


def ig_config(cfg: dict, idea: dict) -> dict:
    """The channel settings, adjusted for an Instagram Reel aimed at adults instead of kids."""
    c = copy.deepcopy(cfg)
    ex = extra_settings(cfg)
    c["format"] = "shorts"
    c["platform"] = "instagram"
    c["video"].update(style="motion", shorts_seconds=ex["seconds"])
    c["channel"].update(
        niche=f"{idea.get('category', 'surprising facts')} (Instagram Reels for {ex.get('brand', 'TheVideoVault')})",
        audience="Indian adults 18-35 and parents on Instagram",
        tone="fast, curious, confident, like a smart friend sharing a mind-blowing thing",
        handle="@" + ex.get("account", "thevideovaultai"))
    c["upload"]["made_for_kids"] = False
    return c


def make_extra(count: int | None = None) -> list[dict]:
    """Make Instagram-only Reels from the Instagram ideas and post them. Never raises."""
    from . import research, video_maker

    cfg = load_config()
    ex = extra_settings(cfg)
    if not (active(cfg) and ex["enabled"]):
        return []
    made = []
    for _ in range(count or int(ex["per_day"])):
        ideas = read_json(IDEAS_FILE, [])
        todo = [i for i in ideas if i.get("platform") == "instagram" and i["status"] == "new"]
        if not todo:
            log("No Instagram ideas left, so the research agent is finding new ones first.")
            try:
                research.run_instagram()
            except Exception as e:
                log(f"Instagram research failed: {e}")
                break
            todo = [i for i in read_json(IDEAS_FILE, []) if i.get("platform") == "instagram" and i["status"] == "new"]
            if not todo:
                break
        idea = max(todo, key=lambda i: i.get("score", 0))
        log(f"Making Instagram Reel: [{idea.get('category')}] {idea['title']}")
        try:
            meta = video_maker.create(idea["id"], cfg=ig_config(cfg, idea))
        except Exception as e:
            log(f"Instagram Reel failed: {e}")
            ideas = read_json(IDEAS_FILE, [])
            for i in ideas:
                if i["id"] == idea["id"]:
                    i["attempts"] = i.get("attempts", 0) + 1
                    if i["attempts"] >= 2:
                        i["status"] = "failed"
            write_json(IDEAS_FILE, ideas)
            continue
        meta.update(platform="instagram", category=idea.get("category"), ig_hashtags=idea.get("hashtags", []))
        write_json(QUEUE / meta["id"] / "meta.json", meta)
        made += post_pending(meta["id"])
    return made
