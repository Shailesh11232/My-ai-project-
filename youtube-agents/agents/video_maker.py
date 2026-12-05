"""Video agent: turns an idea into a script, voiceover and finished MP4 in data/queue/<id>/."""
from __future__ import annotations

import asyncio
import json
import os
import random
import re
import shutil
import subprocess
import textwrap
import time
from pathlib import Path

import requests
from pydantic import BaseModel

from .common import (IDEAS_FILE, QUEUE, ask_structured, channel_brief, load_config, log, now_iso, read_json,
                     store_video, tts_network_options, write_json)

FONT_CANDIDATES = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "C:/Windows/Fonts/arialbd.ttf",
]
GRADIENTS = [("0x1e1b4b", "0x7c3aed"), ("0x0f172a", "0x0ea5e9"), ("0x14532d", "0x22c55e"),
             ("0x431407", "0xf97316"), ("0x3b0764", "0xec4899")]


EMOJI = re.compile("[\U0001F000-\U0001FFFF\u2600-\u27BF\uFE0F\u200D]")


def clean(text: str) -> str:
    """Remove emoji (the video font can't draw them) and extra spaces."""
    return re.sub(r"\s+", " ", EMOJI.sub("", text)).strip()


class Scene(BaseModel):
    narration: str
    on_screen_text: str
    footage_query: str


class VideoScript(BaseModel):
    title: str
    description: str
    tags: list[str]
    thumbnail_text: str
    scenes: list[Scene]


# ---------------------------------------------------------------- helpers

def font() -> str:
    for f in FONT_CANDIDATES:
        if Path(f).exists():
            return f
    raise RuntimeError("No bold font found. Install fonts-dejavu-core.")


def run_ffmpeg(args: list[str]) -> None:
    res = subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *args], capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"ffmpeg failed: {res.stderr.strip()[-800:]}")


def duration(path: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(path)],
                         capture_output=True, text=True, check=True).stdout
    return float(json.loads(out)["format"]["duration"])


def size_for(cfg: dict) -> tuple[int, int]:
    return (1080, 1920) if cfg["format"] == "shorts" else (1920, 1080)


# ---------------------------------------------------------------- voice

def make_voice(text: str, out: Path, voice: str) -> Path:
    """Text-to-speech. Uses Microsoft Edge voices (free), then espeak-ng, then silence as a last resort."""
    try:
        import edge_tts

        async def speak():
            await edge_tts.Communicate(text, voice, **tts_network_options()).save(str(out))

        for attempt in range(4):  # retry dropped connections before falling back
            try:
                asyncio.run(speak())
                break
            except Exception:
                if attempt == 3:
                    raise
                time.sleep(3 * (attempt + 1))
        if out.exists() and out.stat().st_size > 0:
            return out
    except Exception as e:
        log(f"  edge-tts failed ({type(e).__name__}); trying fallback voice")
    if shutil.which("espeak-ng"):
        wav = out.with_suffix(".wav")
        subprocess.run(["espeak-ng", "-s", "165", "-w", str(wav), text], check=True)
        run_ffmpeg(["-i", str(wav), str(out)])
        return out
    log("  WARNING: no text-to-speech available; using silence")
    secs = max(2.0, len(text.split()) / 2.6)
    run_ffmpeg(["-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-t", f"{secs:.2f}", str(out)])
    return out


# ---------------------------------------------------------------- footage

def pexels_clip(query: str, out: Path, portrait: bool) -> Path | None:
    key = os.environ.get("PEXELS_API_KEY")
    if not key:
        return None
    try:
        r = requests.get("https://api.pexels.com/videos/search", headers={"Authorization": key}, timeout=20,
                         params={"query": query, "per_page": 8, "orientation": "portrait" if portrait else "landscape"})
        r.raise_for_status()
        videos = r.json().get("videos", [])
        if not videos:
            return None
        video = random.choice(videos[:5])
        files = [f for f in video["video_files"] if f.get("file_type") == "video/mp4" and f.get("width")]
        # smallest file that is still at least ~720p, to keep downloads fast
        files.sort(key=lambda f: f["width"] * f["height"])
        target = next((f for f in files if min(f["width"], f["height"]) >= 720), files[-1] if files else None)
        if not target:
            return None
        with requests.get(target["link"], stream=True, timeout=60) as dl:
            dl.raise_for_status()
            with open(out, "wb") as f:
                for chunk in dl.iter_content(1 << 20):
                    f.write(chunk)
        return out
    except Exception as e:
        log(f"  Pexels lookup failed for '{query}' ({e})")
        return None


# ---------------------------------------------------------------- rendering

def render_scene(cfg: dict, scene: Scene, idx: int, work: Path) -> Path:
    w, h = size_for(cfg)
    portrait = h > w
    audio = make_voice(clean(scene.narration), work / f"voice{idx}.mp3", cfg["video"]["voice"])
    secs = duration(audio) + 0.35

    text_file = work / f"text{idx}.txt"
    wrap = 22 if portrait else 38
    text_file.write_text("\n".join(textwrap.wrap(clean(scene.on_screen_text), wrap)) or " ", encoding="utf-8")
    fontsize = 72 if portrait else 64
    y = "h*0.62" if portrait else "h*0.70"
    draw = (f"drawtext=fontfile='{font()}':textfile='{text_file}':fontsize={fontsize}:fontcolor=white:"
            f"line_spacing=14:box=1:boxcolor=black@0.55:boxborderw=28:x=(w-text_w)/2:y={y}")
    fit = f"scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},setsar=1,fps=30"

    clip = pexels_clip(scene.footage_query, work / f"bg{idx}.mp4", portrait)
    if clip:
        inputs = ["-stream_loop", "-1", "-i", str(clip)]
        vf = f"[0:v]{fit},eq=brightness=-0.12:saturation=1.1,{draw}[v]"
    else:
        c0, c1 = random.choice(GRADIENTS)
        inputs = ["-f", "lavfi", "-i", f"gradients=s={w}x{h}:c0={c0}:c1={c1}:speed=0.015:r=30"]
        vf = f"[0:v]{fit},{draw}[v]"

    out = work / f"scene{idx}.mp4"
    run_ffmpeg([*inputs, "-i", str(audio), "-filter_complex", f"{vf};[1:a]apad[a]",
                "-map", "[v]", "-map", "[a]", "-t", f"{secs:.2f}",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-ac", "2", str(out)])
    return out


def make_thumbnail(cfg: dict, script, first_scene: Path, out: Path) -> Path:
    from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

    tw, th = 1280, 720
    motion = cfg["video"].get("style") == "motion"
    if motion:
        # clean dark background with a soft glow in the accent colour
        accent = cfg["video"].get("accent", "#ef233c")
        img = Image.new("RGB", (tw, th), (10, 10, 12))
        glow = Image.new("RGB", (tw, th), (10, 10, 12))
        ImageDraw.Draw(glow).ellipse((-200, -350, 900, 500), fill=accent)
        img = Image.blend(img, glow.filter(ImageFilter.GaussianBlur(220)), 0.45)
    else:
        frame = out.with_name("frame.jpg")
        run_ffmpeg(["-ss", "1", "-i", str(first_scene), "-frames:v", "1", str(frame)])
        img = Image.open(frame).convert("RGB")
        # 16:9 thumbnail, cropped from the centre (works for vertical frames too)
        scale = max(tw / img.width, th / img.height)
        img = img.resize((int(img.width * scale), int(img.height * scale)))
        left, top = (img.width - tw) // 2, (img.height - th) // 2
        img = ImageEnhance.Brightness(img.crop((left, top, left + tw, top + th))).enhance(0.55)
        frame.unlink(missing_ok=True)
    draw = ImageDraw.Draw(img)
    text = clean(script.thumbnail_text).upper()
    size = 130
    while size > 50:
        fnt = ImageFont.truetype(font(), size)
        lines = textwrap.wrap(text, max(8, int(tw / (size * 0.62))))
        heights = [draw.textbbox((0, 0), ln, font=fnt)[3] for ln in lines]
        if sum(heights) + 20 * len(lines) < th * 0.8 and len(lines) <= 3:
            break
        size -= 8
    y = (th - sum(heights) - 20 * (len(lines) - 1)) // 2
    for n, (ln, lh) in enumerate(zip(lines, heights)):
        lw = draw.textlength(ln, font=fnt)
        if motion:
            color = cfg["video"].get("accent", "#ef233c") if n == len(lines) - 1 and len(lines) > 1 else "white"
            draw.text(((tw - lw) / 2, y), ln, font=fnt, fill=color)
        else:
            draw.text(((tw - lw) / 2, y), ln, font=fnt, fill="#FFE600", stroke_width=8, stroke_fill="black")
        y += lh + 20
    img.save(out, quality=90)
    return out


# ---------------------------------------------------------------- script

def write_script(cfg: dict, idea: dict) -> VideoScript:
    v = cfg["video"]
    if cfg["format"] == "shorts":
        length = f"about {v['shorts_seconds']} seconds of narration (roughly {int(v['shorts_seconds'] * 2.5)} words), 5-8 scenes"
    else:
        length = f"about {v['long_minutes']} minutes of narration (roughly {v['long_minutes'] * 150} words), 12-25 scenes"
    prompt = f"""{channel_brief(cfg)}

Write a complete video for this idea:
Title idea: {idea['title']}
Hook: {idea['hook']}
Angle: {idea['angle']}
Footage ideas: {', '.join(idea.get('footage_keywords', []))}

Requirements:
- Length: {length}.
- Scene 1 narration starts with the hook. End with a short call to action (subscribe / comment).
- narration: what the voice says, natural spoken {cfg['channel']['language']} (for Hinglish: Roman script), no stage directions, no emojis.
- on_screen_text: 2-7 punchy words shown on screen for that scene.
- footage_query: 2-4 word stock-footage search term that fits the scene (concrete, visual).
- Only state facts you are confident are true. No medical, legal or financial guarantees.
- title: under 70 characters, curiosity-driven, honest (no clickbait the video doesn't deliver).
- description: 2-3 short paragraphs plus 3-5 hashtags at the end{', include #shorts' if cfg['format'] == 'shorts' else ''}.
- tags: 8-15 search tags.
- thumbnail_text: 2-5 words for the thumbnail."""
    return ask_structured(cfg, prompt, VideoScript)


# ---------------------------------------------------------------- main

FENCE = "`" * 3


def post_notes(cfg: dict, meta: dict) -> str:
    """Instructions + ready-to-copy title, description and tags for posting the video yourself."""
    kind = "Short" if cfg["format"] == "shorts" else "video"
    thumb = " and **thumbnail.jpg**" if meta.get("has_thumbnail") else ""
    return f"""## 📱 Ready to post

1. Download **video.mp4**{thumb} from the files below.
2. YouTube app → **＋** → upload the {kind} → choose the file.
3. Copy the title (and the description and tags if your screen has them; you can also add them later in YouTube Studio).
4. Audience: **No, it's not made for kids**. Altered content: **Yes** (the voice is AI).

### Title
{FENCE}
{meta['title']}
{FENCE}

### Description
{FENCE}
{meta['description']}
{FENCE}

### Tags
{FENCE}
{', '.join(meta['tags'])}
{FENCE}

_After you post it, the agents find it on your channel by its title (within a day), start tracking its views, and remove this download._
"""


def pick_style(cfg: dict) -> str:
    """video.style can be one style, or "mix" to rotate through video.mix (e.g. blocky, blocky, motion)."""
    style = cfg["video"].get("style", "stock")
    if style == "mix":
        mix = cfg["video"].get("mix") or ["blocky", "motion"]
        style = mix[len(list(QUEUE.glob("*/meta.json"))) % len(mix)]
    return style


def create(idea_id: str | None = None, cfg: dict | None = None) -> dict:
    cfg = cfg or load_config()
    cfg["video"]["style"] = pick_style(cfg) if not idea_id else (cfg["video"].get("style") if cfg["video"].get("style") != "mix" else "motion")
    if cfg["video"]["style"] == "blocky":
        from . import blocky
        return blocky.create(cfg, post_notes)
    ideas = read_json(IDEAS_FILE, [])
    pending = [i for i in ideas if i["status"] == "new" and i.get("platform") != "instagram"]  # Instagram ideas are made by the Instagram agent
    idea = next((i for i in ideas if i["id"] == idea_id), None) if idea_id else (pending[0] if pending else None)
    if not idea:
        raise RuntimeError("No new ideas left. Run the research agent first: python run.py research")

    log(f"Making video for idea {idea['id']}: {idea['title']}")
    folder = QUEUE / idea["id"]
    work = folder / "work"
    work.mkdir(parents=True, exist_ok=True)

    style = cfg["video"].get("style", "stock")
    if style == "motion":
        from . import motion
        script = motion.write_script(cfg, idea)
    else:
        script = write_script(cfg, idea)
    log(f"Script ready: '{script.title}' ({len(script.scenes)} scenes, {style} style)")
    write_json(folder / "script.json", script.model_dump())

    video = folder / "video.mp4"
    if style == "motion":
        motion.render(cfg, script, work, video, make_voice, duration)
        from . import retention
        retention.polish(video, None)  # instant start + impact sound (motion videos already show a big headline)
        first = video
    else:
        scenes = []
        for n, scene in enumerate(script.scenes):
            log(f"  Rendering scene {n + 1}/{len(script.scenes)}")
            scenes.append(render_scene(cfg, scene, n, work))
        concat = work / "list.txt"
        concat.write_text("".join(f"file '{s.resolve()}'\n" for s in scenes), encoding="utf-8")
        run_ffmpeg(["-f", "concat", "-safe", "0", "-i", str(concat), "-c", "copy", "-movflags", "+faststart", str(video)])
        first = scenes[0]
    files = [video]
    if cfg["format"] != "shorts":
        files.append(make_thumbnail(cfg, script, first, folder / "thumbnail.jpg"))
    shutil.rmtree(work, ignore_errors=True)

    secs = duration(video)
    meta = {
        "id": idea["id"],
        "status": "ready",
        "created_at": now_iso(),
        "title": script.title,
        "description": script.description,
        "tags": script.tags,
        "duration_seconds": round(secs, 1),
        "has_thumbnail": len(files) > 1,
    }
    write_json(folder / "meta.json", meta)
    idea["status"] = "made"
    write_json(IDEAS_FILE, ideas)
    notes = folder / "post.md"
    notes.write_text(post_notes(cfg, meta), encoding="utf-8")
    store_video(idea["id"], files, script.title, notes)
    if cfg["upload"].get("mode", "manual") != "auto":
        log("Manual posting: download it from GitHub → Releases and post it (title, description and tags are there).")
    log(f"Video ready: {video} ({secs:.0f}s)")
    return meta
