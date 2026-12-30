"""Owner approval hold: a generated reel/video is HELD, never auto-posted.

Owner rule (29-30 Dec 2026): send each finished reel to Shailesh for approval;
post only if he approves. If he rejects, do not post it — Kuku researches the
reason and makes a new one.

How it works
------------
* ``approval.enabled: true`` in config/channel.yaml turns the hold on.
* When a video is generated, :func:`hold` records a ``pending`` entry in
  ``data/approval_queue.json`` with everything Kuku needs to send Shailesh a
  preview: title, caption, description, slot, series/style, the queue video
  path, the GitHub Release tag and a preview download URL (when the repo is
  known from ``GITHUB_REPOSITORY``).
* The YouTube uploader and the Instagram poster both check :func:`can_post`:
  only an ``approved`` entry may post. ``pending``, ``rejected``, ``posted``
  and unknown (no entry) videos are skipped and are never marked posted.
* Approval is recorded by setting the entry's ``status`` to ``approved``
  (Kuku edits ``data/approval_queue.json`` on main, or a run-request line
  ``approve-<video-id>``), then triggering the existing ``upload`` /
  ``instagram`` task. Rejection is ``status: rejected`` (or
  ``reject-<video-id>``); a rejected entry can never post.
* After a successful post the entry is marked ``posted`` once, so the same
  approved video cannot go out twice. For a YouTube+Instagram video the entry
  stays ``approved`` until Instagram has also posted (or Instagram is not
  going to take it), so a held/failed Reel can still retry without
  re-uploading to YouTube (its meta status is already ``uploaded``).

``data/slots_done.json`` is unchanged: it records that a slot's generation
ran once that day (so timers do not generate duplicates). It is not a
"posted" mark; posting state lives here.
"""
from __future__ import annotations

import os

from .common import DATA, load_config, log, now_iso, read_json, write_json

APPROVAL_FILE = DATA / "approval_queue.json"
STATUSES = ("pending", "approved", "rejected", "posted")


def enabled(cfg: dict | None = None) -> bool:
    cfg = cfg or load_config()
    return bool((cfg.get("approval") or {}).get("enabled", False))


def load_queue() -> list[dict]:
    queue = read_json(APPROVAL_FILE, [])
    return queue if isinstance(queue, list) else []


def save_queue(queue: list[dict]) -> None:
    write_json(APPROVAL_FILE, queue)


def entry_for(video_id: str, queue: list[dict] | None = None) -> dict | None:
    for entry in (load_queue() if queue is None else queue):
        if entry.get("id") == video_id or entry.get("video_id") == video_id:
            return entry
    return None


def status_for(video_id: str, queue: list[dict] | None = None) -> str | None:
    entry = entry_for(video_id, queue)
    return entry.get("status") if entry else None


def can_post(meta: dict, cfg: dict | None = None, queue: list[dict] | None = None) -> bool:
    """True only when posting is allowed: hold off, or this video is approved."""
    if not enabled(cfg):
        return True
    return status_for(str(meta.get("id") or ""), queue) == "approved"


def _preview_url(video_id: str) -> str:
    repo = os.environ.get("GITHUB_REPOSITORY", "").strip()
    if not repo:
        return ""
    return f"https://github.com/{repo}/releases/download/video-{video_id}/video.mp4"


def hold(meta: dict, slot: int | None = None, style: str | None = None,
         caption: str | None = None, cfg: dict | None = None) -> dict | None:
    """Record a generated video as pending approval. No-op when the hold is off.

    Re-holding the same video refreshes its preview info but never resurrects
    an approved/rejected/posted decision back to pending.
    """
    if not enabled(cfg):
        return None
    video_id = str(meta.get("id") or "")
    if not video_id:
        return None
    queue = load_queue()
    entry = entry_for(video_id, queue)
    preview = {
        "id": video_id,
        "video_id": video_id,
        "title": meta.get("title", ""),
        "caption": caption if caption is not None else meta.get("instagram_caption", ""),
        "description": meta.get("description", ""),
        "slot": slot,
        "series": meta.get("format") or meta.get("story") or style or meta.get("style", ""),
        "style": style or meta.get("style", ""),
        "platform": meta.get("platform", "both"),
        "publish_target": meta.get("publish_target", ""),
        "duration_seconds": meta.get("duration_seconds"),
        "video_path": f"data/queue/{video_id}/video.mp4",
        "release_tag": f"video-{video_id}",
        "preview_url": _preview_url(video_id),
    }
    if entry is None:
        entry = {**preview, "status": "pending", "created_at": now_iso()}
        queue.append(entry)
    else:
        status = entry.get("status", "pending")
        created = entry.get("created_at") or now_iso()
        entry.update(preview)
        entry["status"] = status if status in STATUSES else "pending"
        entry["created_at"] = created
    save_queue(queue)
    log(f"Approval hold: '{entry['title']}' [{video_id}] is {entry['status']} — "
        "not posted. Send the preview to Shailesh; post only after approval.")
    return entry


def set_status(video_id: str, status: str, reason: str = "") -> dict:
    """Record an approval decision. Raises if the video is not in the queue."""
    if status not in STATUSES:
        raise ValueError(f"approval status must be one of {STATUSES}, got {status!r}")
    queue = load_queue()
    entry = entry_for(video_id, queue)
    if entry is None:
        raise RuntimeError(
            f"No approval entry for video {video_id}. It may not have been generated "
            "with the approval hold on; check data/approval_queue.json.")
    if entry.get("status") == "posted" and status != "posted":
        raise RuntimeError(f"Video {video_id} is already posted; its approval entry cannot change.")
    entry["status"] = status
    entry[f"{status}_at"] = now_iso()
    if reason:
        entry["reason"] = reason
    save_queue(queue)
    log(f"Approval: video {video_id} marked {status}" + (f" ({reason})" if reason else "") + ".")
    return entry


def mark_posted(video_id: str, **links) -> dict | None:
    """Mark an approved entry posted (once). Safe to call when the hold is off."""
    queue = load_queue()
    entry = entry_for(video_id, queue)
    if entry is None:
        return None
    if entry.get("status") != "posted":
        entry["status"] = "posted"
        entry["posted_at"] = now_iso()
    for key, value in links.items():
        if value:
            entry[key] = value
    save_queue(queue)
    return entry
