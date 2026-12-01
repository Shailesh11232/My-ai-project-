"""Shared helpers: paths, config, JSON storage, the Claude client and the YouTube client."""
from __future__ import annotations

import json
import os
import shutil
import subprocess
from datetime import datetime, timezone
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
QUEUE = DATA / "queue"
REPORTS = DATA / "reports"
IDEAS_FILE = DATA / "ideas.json"
PUBLISHED_FILE = DATA / "published.json"
INSIGHTS_FILE = DATA / "insights.md"
CONFIG_FILE = ROOT / "config" / "channel.yaml"

FALLBACK_BETA = "server-side-fallback-2026-07-01"


def log(msg: str) -> None:
    print(f"[{datetime.now().strftime('%H:%M:%S')}] {msg}", flush=True)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def load_config() -> dict:
    with open(CONFIG_FILE, encoding="utf-8") as f:
        return yaml.safe_load(f)


def read_json(path: Path, default):
    if not path.exists():
        return default
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def write_json(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    tmp.replace(path)


def lang_code(cfg: dict) -> str:
    """ISO language code for the YouTube API ("hinglish" is not a code YouTube knows)."""
    lang = cfg["channel"]["language"].lower()
    return "hi" if lang in ("hinglish", "hi-latn") else lang


def channel_brief(cfg: dict) -> str:
    """A short description of the channel that every agent gets as context."""
    ch = cfg["channel"]
    fmt = cfg["format"]
    length = (
        f"YouTube Shorts, about {cfg['video']['shorts_seconds']} seconds, vertical"
        if fmt == "shorts"
        else f"long-form videos, about {cfg['video']['long_minutes']} minutes"
    )
    return (
        f"Channel name: {ch['name']}\n"
        f"Niche: {ch['niche']}\n"
        f"Audience: {ch['audience']}\n"
        f"Tone: {ch['tone']}\n"
        f"Language: {ch['language']}\n"
        f"Format: {length}\n"
        + ("Faceless channel: fast motion-graphics explainers (animated UI cards, bold captions) with an AI voice."
           if cfg["video"].get("style") == "motion"
           else "Faceless channel: narration by an AI voice over stock footage with on-screen text.")
    )


# ---------------------------------------------------------------- Claude

_client = None


def claude():
    global _client
    if _client is None:
        import anthropic

        _client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY
    return _client


def ask_structured(cfg: dict, prompt: str, schema, system: str | None = None, max_tokens: int = 16000):
    """Ask Claude for output that matches a Pydantic model and return the parsed object."""
    ai = cfg["ai"]
    kwargs = dict(
        model=ai["model"],
        max_tokens=max_tokens,
        betas=[FALLBACK_BETA],
        fallbacks="default",  # if the model declines, the API retries on a fallback model
        output_config={"effort": ai.get("effort", "medium")},
        messages=[{"role": "user", "content": prompt}],
        output_format=schema,
    )
    if system:
        kwargs["system"] = system
    resp = claude().beta.messages.parse(**kwargs)
    if resp.stop_reason == "refusal":
        raise RuntimeError("Claude declined this request. Try a different topic or wording.")
    if resp.stop_reason == "max_tokens":
        raise RuntimeError("Claude's answer was cut off. Raise max_tokens.")
    return resp.parsed_output


def ask_text(cfg: dict, prompt: str, system: str | None = None, tools: list | None = None, max_tokens: int = 16000) -> str:
    """Ask Claude for plain text. Supports server tools such as web search."""
    ai = cfg["ai"]
    messages = [{"role": "user", "content": prompt}]
    kwargs = dict(
        model=ai["model"],
        max_tokens=max_tokens,
        betas=[FALLBACK_BETA],
        fallbacks="default",
        output_config={"effort": ai.get("effort", "medium")},
    )
    if system:
        kwargs["system"] = system
    if tools:
        kwargs["tools"] = tools
    resp = None
    for _ in range(5):  # server tools can pause a long turn; resume it
        resp = claude().beta.messages.create(messages=messages, **kwargs)
        if resp.stop_reason != "pause_turn":
            break
        messages = messages + [{"role": "assistant", "content": resp.content}]
    if resp.stop_reason == "refusal":
        raise RuntimeError("Claude declined this request.")
    return "\n".join(b.text for b in resp.content if b.type == "text").strip()


# ---------------------------------------------------------------- YouTube

YT_SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
]


def youtube_ready() -> bool:
    return all(os.environ.get(k) for k in ("YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN"))


def _credentials():
    from google.oauth2.credentials import Credentials

    if not youtube_ready():
        raise RuntimeError(
            "YouTube is not connected. Set YT_CLIENT_ID, YT_CLIENT_SECRET and YT_REFRESH_TOKEN "
            "(see README: 'Connect your YouTube channel')."
        )
    return Credentials(
        token=None,
        refresh_token=os.environ["YT_REFRESH_TOKEN"],
        client_id=os.environ["YT_CLIENT_ID"],
        client_secret=os.environ["YT_CLIENT_SECRET"],
        token_uri="https://oauth2.googleapis.com/token",
        scopes=YT_SCOPES,
    )


def youtube():
    from googleapiclient.discovery import build

    return build("youtube", "v3", credentials=_credentials(), cache_discovery=False)


def youtube_analytics():
    from googleapiclient.discovery import build

    return build("youtubeAnalytics", "v2", credentials=_credentials(), cache_discovery=False)


# ---------------------------------------------------------------- Video storage
# Videos are too big for git. On GitHub Actions they are kept as release assets
# (one release per video, tag "video-<id>") between the "create" and "upload" runs.

def _gh_available() -> bool:
    return bool(os.environ.get("GITHUB_ACTIONS")) and shutil.which("gh") is not None


def store_video(video_id: str, files: list[Path], title: str) -> None:
    if not _gh_available():
        return
    tag = f"video-{video_id}"
    subprocess.run(
        ["gh", "release", "create", tag, *map(str, files), "--title", f"[queued] {title[:80]}",
         "--notes", "Queued video, uploaded to YouTube by the upload agent.", "--prerelease"],
        check=True,
    )
    log(f"Stored video files in GitHub release {tag}")


def fetch_video(video_id: str, folder: Path) -> None:
    if (folder / "video.mp4").exists() or not _gh_available():
        return
    folder.mkdir(parents=True, exist_ok=True)
    subprocess.run(["gh", "release", "download", f"video-{video_id}", "--dir", str(folder), "--clobber"], check=True)


def drop_video(video_id: str) -> None:
    if not _gh_available():
        return
    subprocess.run(["gh", "release", "delete", f"video-{video_id}", "--yes", "--cleanup-tag"], check=False)
