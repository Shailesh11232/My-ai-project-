"""Shared helpers: paths, config, JSON storage, the AI clients (Gemini or Claude) and the YouTube client."""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import time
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


def _load_dotenv() -> None:
    """Read KEY=value lines from youtube-agents/.env (for running on your own computer).
    Variables that are already set (e.g. GitHub secrets) are never overwritten."""
    for env_file in (ROOT / ".env", ROOT.parent / ".env"):
        if not env_file.exists():
            continue
        for line in env_file.read_text(encoding="utf-8").splitlines():
            m = re.match(r"^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$", line)
            if m and not line.lstrip().startswith("#"):
                value = m.group(2).strip().strip('"').strip("'")
                if value and not os.environ.get(m.group(1)):
                    os.environ[m.group(1)] = value


_load_dotenv()


# The repository is public, so its Actions logs are too. GitHub hides a secret only where the whole value
# appears; a cut-off error message ("...access_token=IGAAx") would show part of it. Everything printed goes
# through redact() first.
SECRET_ENV = ("GEMINI_API_KEY", "ANTHROPIC_API_KEY", "PEXELS_API_KEY", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN",
              "IG_ACCESS_TOKEN", "CLOUDFLARE_API_TOKEN", "GH_SECRETS_TOKEN", "GH_TOKEN", "GITHUB_TOKEN")
_SECRET_PARAM = re.compile(r"(?i)\b((?:access_|refresh_|id_)?token|key|api_key|client_secret|code|password)=[^&\s'\"]+")
_BEARER = re.compile(r"(?i)\b(bearer|token)\s+[A-Za-z0-9._~+/=-]{12,}")
_KNOWN_KEY = re.compile(r"\b(?:AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_\w{20,}"
                        r"|ya29\.[\w.-]{20,}|1//[\w-]{20,}|GOCSPX-[\w-]{10,}|IG[A-Za-z0-9]{30,}|EAA[A-Za-z0-9]{30,})")


def redact(text) -> str:
    text = str(text)
    for name in SECRET_ENV:
        value = (os.environ.get(name) or "").strip()
        if len(value) >= 8:
            text = text.replace(value, "***")
    text = _SECRET_PARAM.sub(lambda m: f"{m.group(1)}=***", text)
    text = _BEARER.sub(lambda m: f"{m.group(1)} ***", text)
    return _KNOWN_KEY.sub("***", text)


def mask_in_actions_log(value: str) -> None:
    """Tell GitHub Actions to hide this value (e.g. a token obtained during the run) in every later log line."""
    if value and os.environ.get("GITHUB_ACTIONS") == "true":
        print(f"::add-mask::{value}", flush=True)


def log(msg: str) -> None:
    print(f"[{datetime.now().strftime('%H:%M:%S')}] {redact(msg)}", flush=True)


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
        + ("Faceless channel: illustrated animated stories (one beautiful picture per scene, slow camera moves) told by "
           "an AI narrator, with word-by-word captions." if cfg["video"].get("style") == "illustrated"
           else "Faceless channel: 3D blocky toy-style animated stories told by an AI narrator, with word-by-word captions."
           if cfg["video"].get("style") == "blocky"
           else "Faceless channel: fast motion-graphics explainers (animated UI cards, bold captions) with an AI voice."
           if cfg["video"].get("style") == "motion"
           else "Faceless channel: narration by an AI voice over stock footage with on-screen text.")
        + ("\nMADE FOR KIDS: write for children aged 6-12. Simple words, short sentences, fun and exciting, "
           "kind and positive, educational. Nothing scary, violent, rude or unsafe to copy; no brands, no requests "
           "to buy things, no links, no asking kids for personal info. Use playful comparisons kids know "
           "(school, cricket, toys, animals, food)." if cfg["upload"].get("made_for_kids") else "")
    )


# ---------------------------------------------------------------- AI (Gemini or Claude)

def provider(cfg: dict) -> str:
    """Which AI writes the ideas, scripts and reports: "gemini" or "claude".
    LLM_PROVIDER (env) wins, then ai.provider in the config. "auto" uses Claude if
    ANTHROPIC_API_KEY is set, otherwise Gemini."""
    p = (os.environ.get("LLM_PROVIDER") or cfg["ai"].get("provider") or "auto").strip().lower()
    if p == "auto":
        if os.environ.get("ANTHROPIC_API_KEY"):
            return "claude"
        if os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY"):
            return "gemini"
        raise RuntimeError("No AI key found. Add GEMINI_API_KEY or ANTHROPIC_API_KEY (see README).")
    if p not in ("gemini", "claude"):
        raise RuntimeError(f"Unknown AI provider '{p}'. Use gemini, claude or auto.")
    return p


# ---- Gemini

_gemini_client = None
RETRY_CODES = (429, 500, 502, 503, 504)


def gemini():
    global _gemini_client
    if _gemini_client is None:
        from google import genai
        from google.genai import types

        key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
        if not key:
            raise RuntimeError("GEMINI_API_KEY is not set.")
        # 3-minute limit per request, so a stuck call can't hang a run
        _gemini_client = genai.Client(api_key=key, http_options=types.HttpOptions(timeout=180_000))
    return _gemini_client


def _ask_gemini(cfg: dict, prompt: str, system: str | None = None, schema=None, web_search: bool = False):
    from google.genai import errors, types

    ai = cfg["ai"]
    models = [os.environ.get("GEMINI_MODEL") or ai.get("gemini_model", "gemini-3.5-flash")]
    models += [m for m in ai.get("gemini_fallback_models", []) if m not in models]
    conf: dict = {}
    if system:
        conf["system_instruction"] = system
    if schema is not None:
        conf.update(response_mime_type="application/json", response_schema=schema)
    if web_search:
        conf["tools"] = [types.Tool(google_search=types.GoogleSearch())]

    last_error = None
    for model in models:
        for attempt in range(4):
            try:
                resp = gemini().models.generate_content(
                    model=model, contents=prompt, config=types.GenerateContentConfig(**conf))
                if not resp.text:
                    raise RuntimeError("Gemini returned an empty answer (it may have been blocked).")
                if schema is not None:
                    return resp.parsed if resp.parsed is not None else schema.model_validate_json(resp.text)
                return resp.text.strip()
            except errors.APIError as e:
                last_error = e
                if e.code == 429 and web_search:  # optional step; free plans often exclude web search
                    raise RuntimeError("web search is not available on this Gemini plan right now") from e
                if e.code == 429:  # rate or quota limit: one short wait, then the backup model
                    log(f"  Gemini {model} limit reached: {str(e.message or '')[:140]}")
                    if attempt == 0:
                        time.sleep(20)
                        continue
                    break
                if e.code in RETRY_CODES and attempt < 3:  # temporary overload
                    wait = 10 * 2 ** attempt
                    log(f"  Gemini {model} is busy ({e.code}); trying again in {wait}s")
                    time.sleep(wait)
                    continue
                if e.code in RETRY_CODES or e.code == 404:
                    break  # still overloaded, or model not available: try the backup model
                raise RuntimeError(f"Gemini error {e.code}: {e.message}") from e
            except Exception as e:  # network timeouts: retry like a busy server
                if "timeout" not in type(e).__name__.lower():
                    raise
                last_error = e
                log(f"  Gemini {model} took too long to answer; trying again")
        if model != models[-1]:
            log(f"  Switching from {model} to the backup model")
    raise RuntimeError(f"Gemini is unavailable right now ({last_error}). Try again later.")


# ---- Claude

_claude_client = None


def claude():
    global _claude_client
    if _claude_client is None:
        import anthropic

        _claude_client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY
    return _claude_client


def _claude_kwargs(cfg: dict, max_tokens: int, system: str | None) -> dict:
    ai = cfg["ai"]
    kwargs = dict(
        model=os.environ.get("CLAUDE_MODEL") or ai.get("claude_model") or ai.get("model", "claude-opus-5-5"),
        max_tokens=max_tokens,
        betas=[FALLBACK_BETA],
        fallbacks="default",  # if the model declines, the API retries on a fallback model
        output_config={"effort": ai.get("effort", "medium")},
    )
    if system:
        kwargs["system"] = system
    return kwargs


# ---- the two functions every agent uses

def ask_structured(cfg: dict, prompt: str, schema, system: str | None = None, max_tokens: int = 16000):
    """Ask the AI for output that matches a Pydantic model and return the parsed object."""
    if provider(cfg) == "gemini":
        return _ask_gemini(cfg, prompt, system=system, schema=schema)
    resp = claude().beta.messages.parse(
        messages=[{"role": "user", "content": prompt}], output_format=schema,
        **_claude_kwargs(cfg, max_tokens, system))
    if resp.stop_reason == "refusal":
        raise RuntimeError("Claude declined this request. Try a different topic or wording.")
    if resp.stop_reason == "max_tokens":
        raise RuntimeError("Claude's answer was cut off. Raise max_tokens.")
    return resp.parsed_output


def ask_text(cfg: dict, prompt: str, system: str | None = None, web_search: bool = False, max_tokens: int = 16000) -> str:
    """Ask the AI for plain text, optionally letting it search the web first."""
    if provider(cfg) == "gemini":
        return _ask_gemini(cfg, prompt, system=system, web_search=web_search)
    kwargs = _claude_kwargs(cfg, max_tokens, system)
    if web_search:
        kwargs["tools"] = [{"type": "web_search_20260209", "name": "web_search", "max_uses": 8}]
    messages = [{"role": "user", "content": prompt}]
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

# Permissions to approve in the OAuth Playground (setup step 3). They're not sent at login time.
YT_SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
]


def youtube_ready() -> bool:
    return all(os.environ.get(k) for k in ("YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN"))


_yt_creds = None
_yt_scopes: set[str] = set()

# Which granted permissions allow what (short scope names, any one of them is enough)
YT_ABILITIES = {
    "upload": {"youtube.upload", "youtube", "youtube.force-ssl"},
    "read": {"youtube.readonly", "youtube", "youtube.force-ssl"},
    "analytics": {"yt-analytics.readonly", "youtube.readonly", "youtube"},
}


def _credentials():
    """Log in to YouTube with the refresh token. No scopes are requested here on purpose:
    Google then gives exactly the permissions you approved (asking for more fails with invalid_scope)."""
    global _yt_creds, _yt_scopes
    if _yt_creds is not None:
        return _yt_creds
    import requests
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials

    if not youtube_ready():
        raise RuntimeError(
            "YouTube is not connected. Set YT_CLIENT_ID, YT_CLIENT_SECRET and YT_REFRESH_TOKEN "
            "(see README: 'Connect your YouTube channel')."
        )
    creds = Credentials(
        token=None,
        refresh_token=os.environ["YT_REFRESH_TOKEN"],
        client_id=os.environ["YT_CLIENT_ID"],
        client_secret=os.environ["YT_CLIENT_SECRET"],
        token_uri="https://oauth2.googleapis.com/token",
    )
    try:
        creds.refresh(Request())
    except Exception as e:
        raise RuntimeError(
            f"YouTube login failed ({e}). Check the three YT_ secrets, or redo setup step 3 "
            "(OAuth Playground) and save the new refresh token as YT_REFRESH_TOKEN."
        ) from e
    try:  # ask Google which permissions this login has
        info = requests.get("https://oauth2.googleapis.com/tokeninfo",
                            params={"access_token": creds.token}, timeout=15).json()
        _yt_scopes = {sc.rsplit("/", 1)[-1] for sc in info.get("scope", "").split()}
    except Exception:
        _yt_scopes = set()
    _yt_creds = creds
    if _yt_scopes:
        marks = ", ".join(f"{name} {'yes' if _yt_scopes & need else 'NO'}" for name, need in YT_ABILITIES.items())
        log(f"YouTube connected. Permissions: {marks}")
        if not all(_yt_scopes & need for need in YT_ABILITIES.values()):
            log("  To get every permission: redo setup step 3, paste all three scopes, tick every box, "
                "and save the new refresh token as YT_REFRESH_TOKEN.")
    else:
        log("YouTube connected.")
    return creds


def youtube_can(ability: str) -> bool:
    """True if the YouTube login has the permission for "upload", "read" or "analytics"."""
    _credentials()
    return not _yt_scopes or bool(_yt_scopes & YT_ABILITIES[ability])


def youtube():
    from googleapiclient.discovery import build

    return build("youtube", "v3", credentials=_credentials(), cache_discovery=False)


def youtube_analytics():
    from googleapiclient.discovery import build

    return build("youtubeAnalytics", "v2", credentials=_credentials(), cache_discovery=False)


# ---------------------------------------------------------------- Voice (edge-tts) network settings

def tts_network_options() -> dict:
    """edge-tts ignores proxy settings, so pass them on when a proxy is configured
    (e.g. a company network). Call this inside a running event loop. No effect on GitHub Actions."""
    proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    if not proxy:
        return {}
    import ssl

    import aiohttp

    ca = os.environ.get("SSL_CERT_FILE") or os.environ.get("REQUESTS_CA_BUNDLE")
    ctx = ssl.create_default_context(cafile=ca) if ca else ssl.create_default_context()
    return {"proxy": proxy, "connector": aiohttp.TCPConnector(ssl=ctx)}


# ---------------------------------------------------------------- Public channel feed (no login)

FEED_URL = "https://www.youtube.com/feeds/videos.xml?channel_id={}"


def channel_feed(channel_id: str) -> list[dict]:
    """The channel's latest uploads (up to 15) with view and like counts, from YouTube's public RSS feed."""
    import xml.etree.ElementTree as ET

    import requests

    ns = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015",
          "m": "http://search.yahoo.com/mrss/"}
    r = requests.get(FEED_URL.format(channel_id), timeout=20)
    r.raise_for_status()
    items = []
    for e in ET.fromstring(r.content).findall("a:entry", ns):
        vid = e.findtext("yt:videoId", default="", namespaces=ns)
        stats = e.find("m:group/m:community/m:statistics", ns)
        rating = e.find("m:group/m:community/m:starRating", ns)
        link = e.find("a:link", ns)
        items.append({
            "youtube_id": vid,
            "title": e.findtext("a:title", default="", namespaces=ns),
            "published": e.findtext("a:published", default="", namespaces=ns),
            "views": int(stats.get("views", 0)) if stats is not None else 0,
            "likes": int(rating.get("count", 0)) if rating is not None else 0,
            "url": link.get("href") if link is not None else f"https://youtu.be/{vid}",
        })
    return items


def _norm_title(t: str) -> str:
    t = re.sub(r"#\S+", " ", t.lower())
    t = re.sub(r"[^\w\s]", " ", t)
    return " ".join(t.split())


def similar_title(a: str, b: str) -> bool:
    """True if two titles are the same video (ignores emojis, hashtags, punctuation and small edits)."""
    import difflib

    a, b = _norm_title(a), _norm_title(b)
    if not a or not b:
        return False
    return a == b or a in b or b in a or difflib.SequenceMatcher(None, a, b).ratio() >= 0.8


# ---------------------------------------------------------------- Video storage
# Videos are too big for git. On GitHub Actions they are kept as release assets
# (one release per video, tag "video-<id>") between the "create" and "upload" runs.

def _gh_available() -> bool:
    return bool(os.environ.get("GITHUB_ACTIONS")) and shutil.which("gh") is not None


def store_video(video_id: str, files: list[Path], title: str, notes_file: Path | None = None) -> None:
    if not _gh_available():
        return
    tag = f"video-{video_id}"
    notes = ["--notes-file", str(notes_file)] if notes_file else ["--notes", "Video made by the YouTube agents."]
    subprocess.run(["gh", "release", "create", tag, *map(str, files), "--title", title[:100], *notes, "--prerelease"],
                   check=True)
    log(f"Video is ready to download from GitHub Releases ({tag})")


def fetch_video(video_id: str, folder: Path) -> None:
    if (folder / "video.mp4").exists() or not _gh_available():
        return
    folder.mkdir(parents=True, exist_ok=True)
    subprocess.run(["gh", "release", "download", f"video-{video_id}", "--dir", str(folder), "--clobber"], check=True)


def drop_video(video_id: str) -> None:
    if not _gh_available():
        return
    subprocess.run(["gh", "release", "delete", f"video-{video_id}", "--yes", "--cleanup-tag"], check=False)
