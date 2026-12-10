"""Stickman story videos: everything is drawn in code (agents/stickman_template.html), so there is no image
API and no cost. Hindi narration, word-by-word captions, speech bubbles, emotes, weather and a composed score.

Two shapes:
  Short (default)  1080x1920, 30-45 s
  Long             1920x1080, video.long_minutes (5-10 min). The story is written in two steps (an outline, then
                   10-14 scenes per part) so the AI's JSON stays small. Has a real thumbnail and no #shorts.
"""
from __future__ import annotations

import random
import shutil
import subprocess
from datetime import date
from pathlib import Path
from typing import Literal

from pydantic import BaseModel

from . import formats, retention, seo
from .common import QUEUE, ask_structured, channel_brief, log, now_iso, read_json, store_video, write_json
from .illustrated import GAP, mix_audio
from .motion import FPS, time_words, tts_words

TEMPLATE = Path(__file__).with_name("stickman_template.html")
DONE_FILE = Path(__file__).resolve().parent.parent / "data" / "stickman_done.json"

Background = Literal["park", "street", "night", "home", "bedroom", "school", "office", "shop", "village", "stage"]
Camera = Literal["zoom_in", "zoom_out", "close", "shake", "still"]
Particles = Literal["none", "rain", "snow", "fireflies", "sparkle", "leaves", "confetti"]
Mood = Literal["normal", "dramatic", "flashback"]
Look = Literal["man", "woman", "boy", "girl", "kid", "old_man", "old_woman"]
Action = Literal["stand", "walk", "run", "talk", "wave", "point", "jump", "celebrate", "dance", "sad", "cry", "angry",
                 "think", "shocked", "scared", "laugh", "give", "hug", "sit", "fall", "sleep"]
Face = Literal["neutral", "happy", "laughing", "sad", "crying", "angry", "shocked", "scared", "sleepy"]
Emote = Literal["none", "exclaim", "question", "idea", "heart", "angry", "sweat", "zzz", "music", "sparkle"]
Prop = Literal["none", "phone", "book", "ball", "money", "gift", "trophy", "food", "flower", "chai", "bag",
               "umbrella", "heart", "letter"]
Facing = Literal["auto", "left", "right"]


class Figure(BaseModel):
    name: str
    look: Look
    color: str             # shirt colour as a hex code, e.g. "#e63946"; a different colour for every character
    x: float               # 0-1 across the frame
    from_x: float          # start x (equal to x unless action is walk or run)
    action: Action
    face: Face
    emote: Emote
    prop: Prop
    facing: Facing
    seed: int


class Bubble(BaseModel):
    who: str
    text: str              # 6 words at most
    thought: bool


class StickScene(BaseModel):
    spoken: str            # narration, Hindi (Devanagari), 6-12 words
    highlight_words: list[str]
    background: Background
    camera: Camera
    particles: Particles
    mood: Mood
    focus: str             # name of the character the camera favours ("" for none)
    bubble: Bubble | None
    characters: list[Figure]


class StickStory(BaseModel):
    slug: str
    title: str             # Hindi hook under 55 characters with 1 emoji, no hashtags
    description: str
    tags: list[str]
    hook_text: str = ""
    thumbnail_text: str = ""
    scenes: list[StickScene]


class Outline(BaseModel):
    slug: str
    title: str
    description: str
    tags: list[str]
    thumbnail_text: str    # 2-5 words
    characters: list[str]  # "name: look, shirt colour, personality"
    parts: list[str]       # 5-8 one-sentence summaries of what happens in each part


class PartScenes(BaseModel):
    scenes: list[StickScene]


def _settings(cfg: dict) -> dict:
    return {"brand": "TheVideoVault", "voice_rate": None, **(cfg.get("stickman") or {})}


def _done() -> dict:
    return read_json(DONE_FILE, {})


def is_long(cfg: dict) -> bool:
    return cfg.get("format") == "long"


RULES = """Stickman scene rules (the figures are drawn in code from your fields):
- spoken: 6-12 words of simple spoken Hindi in Devanagari. Dialogue goes in quotes. highlight_words: 1-3 words
  copied exactly from `spoken`.
- characters: only those visible in that scene (1-3), same name/look/color/seed every time a character returns.
  x between 0.2 and 0.8; two figures need at least 0.25 apart. from_x == x unless action is walk or run.
  Match action, face and emote to the line (sad -> sad/cry, funny -> laugh). Use props when the line mentions them.
- bubble: the key spoken line (6 words max) or a thought (thought=true), else null. `who` must be a character in
  the scene.
- Vary background and camera. dramatic mood for tension, flashback for memories. rain/snow for sadness,
  fireflies for night magic, sparkle/confetti for joy."""


BRIEF = """Original story for EVERYONE (teens, adults, parents, kids), with a hook in the first line, a problem,
a turn, a twist and a last line that ties back to the opening. Indian everyday settings. Clean and family-friendly:
no gore, no romance beyond family love, no politics or religion, no real people or brands. Never preachy."""


def write_story(cfg: dict, fmt: dict | None = None) -> StickStory:
    fmt = fmt or formats.next_format()
    past = "\n".join(f"- {v['title']}" for v in list(_done().values())[-40:]) or "- none"
    if not is_long(cfg):
        prompt = f"""{channel_brief(cfg)}

Write ONE "story time" Short (30-45 seconds), narrated over animated stickman scenes (vertical).
{BRIEF}

{formats.prompt_block(fmt)}

Do NOT repeat these stories:
{past}

{retention.rules()}

{RULES}
- 7-9 scenes and at most {retention.max_words(cfg)} spoken words in TOTAL, scene 1 is the most dramatic instant (never a calm empty place).
- Title in Hindi only, with 1 emoji. hook_text: 3-6 words shown big at the start. thumbnail_text: 2-5 words.
- slug: 2-4 English words. tags: 5 specific tags (Hindi and Hinglish)."""
        story = retention.ask_within_budget(cfg, prompt, StickStory, lambda st: [sc.spoken for sc in st.scenes],
                                            max_tokens=12000)
        if len(story.scenes) < 6:
            raise RuntimeError("The AI wrote a story that is too short.")
        return story

    minutes = cfg["video"].get("long_minutes", 6)
    log(f"Long story: writing the outline for about {minutes} minutes…")
    parts_n = "5-8" if minutes >= 5 else "4-5"
    outline = ask_structured(cfg, f"""{channel_brief(cfg)}

Plan ONE long YouTube video of about {minutes} minutes: a stickman story with Hindi narration (horizontal).
{BRIEF}

{formats.prompt_block(fmt)}

Do NOT repeat these stories:
{past}

Give: a Hindi title (under 70 characters, 1 emoji, no hashtags), a description (3 short lines + a question),
5 tags, a 2-5 word thumbnail_text, 2-5 characters (name: look, shirt colour, personality) and {parts_n} parts, each
one sentence. Part 1 must open on the most dramatic moment. The last part ties back to the opening.
slug: 2-4 English words.""", Outline, max_tokens=4000)

    per_part = max(8, round(minutes * 60 / 5.5 / max(len(outline.parts), 1)))  # ~5.5 s per scene
    scenes: list[StickScene] = []
    for n, part in enumerate(outline.parts, 1):
        log(f"  Writing part {n}/{len(outline.parts)}…")
        recap = " / ".join(s.spoken for s in scenes[-3:]) or "(this is the start)"
        res = ask_structured(cfg, f"""{channel_brief(cfg)}

We are writing a long stickman story video. Title: {outline.title}
Characters: {'; '.join(outline.characters)}
Whole plan: {' | '.join(f'{i + 1}. {p}' for i, p in enumerate(outline.parts))}
Last narration so far: {recap}

Write ONLY part {n} of {len(outline.parts)}: {part}
Write {max(per_part - 2, 6)}-{per_part + 2} scenes. {'Open on the most dramatic instant.' if n == 1 else 'Continue smoothly from the last line.'}
{'End with the twist and a last line that ties back to the opening, then ask viewers a question.' if n == len(outline.parts) else 'End the part on a small cliffhanger.'}

{RULES}""", PartScenes, max_tokens=9000)
        scenes += res.scenes
    if len(scenes) < 30:
        raise RuntimeError("The AI wrote a long story that is too short.")
    return StickStory(slug=outline.slug, title=outline.title, description=outline.description, tags=outline.tags,
                      hook_text="", thumbnail_text=outline.thumbnail_text, scenes=scenes)


# ---------------------------------------------------------------- render

def _scene_data(sc: StickScene, start: float, d: float, words: list[dict]) -> dict:
    chars = []
    for ch in sc.characters:
        x = min(0.88, max(0.12, ch.x))
        fx = min(0.88, max(0.12, ch.from_x)) if ch.action in ("walk", "run") else x
        chars.append({**ch.model_dump(), "x": x, "from_x": fx})
    names = {c["name"] for c in chars}
    bubble = sc.bubble.model_dump() if sc.bubble and sc.bubble.who in names and sc.bubble.text.strip() else None
    if bubble:
        bubble["text"] = " ".join(bubble["text"].split()[:7])
    focus = sc.focus if sc.focus in names else (chars[0]["name"] if chars else "")
    return {"start": round(start, 3), "end": round(start + d + GAP, 3), "words": words, "background": sc.background,
            "camera": sc.camera, "particles": sc.particles, "mood": sc.mood, "focus": focus, "bubble": bubble,
            "characters": chars}


def render(cfg: dict, story: StickStory, work: Path, out: Path, duration, landscape: bool) -> Path:
    from . import illustrated

    illustrated.MUSIC_BAR = float(cfg["video"].get("music_bar", 2.5))
    voice = cfg["video"].get("story_voice") or cfg["video"]["voice"]
    rate = _settings(cfg)["voice_rate"] or cfg["video"].get("voice_rate", "+20%")
    scenes, parts, t = [], [], 0.0
    n = len(story.scenes)
    for i, sc in enumerate(story.scenes):
        mp3 = work / f"voice{i}.mp3"
        bounds = tts_words(sc.spoken, voice, mp3, rate=rate)
        d = duration(mp3)
        words = time_words(sc.spoken, sc.highlight_words, bounds, d)
        scenes.append(_scene_data(sc, t, d, words))
        parts.append(mp3)
        t += d + GAP
        if n > 30 and (i + 1) % 20 == 0:
            log(f"  Voice {i + 1}/{n}")
    total = t + 0.6
    scenes[-1]["end"] = total
    audio = mix_audio(parts, [s["start"] for s in scenes[1:]], total, work)

    w, h = (1920, 1080) if landscape else (1080, 1920)
    frames = int(total * FPS)
    log(f"  Animating {frames} frames ({total:.1f}s, {w}x{h})…")
    from playwright.sync_api import sync_playwright

    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS),
         "-i", "-", "-i", str(audio), "-vf", "scale=in_range=full:out_range=tv,format=yuv420p", "-color_range", "tv",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-c:a", "copy", "-shortest",
         "-movflags", "+faststart", str(out)], stdin=subprocess.PIPE)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": w, "height": h})
        page.goto(TEMPLATE.as_uri())
        page.evaluate("document.fonts.ready.then(() => true)")
        page.evaluate("d => init(d)", {"scenes": scenes, "brand": _settings(cfg)["brand"],
                                       "accent": cfg["video"].get("accent", "#ffd60a"), "landscape": landscape})
        page.evaluate("() => window.ready")
        step = FPS * (30 if landscape else 10)
        for f in range(frames):
            page.evaluate(f"renderAt({f / FPS:.4f})")
            ff.stdin.write(page.screenshot(type="jpeg", quality=88))
            if f and f % step == 0:
                log(f"    {f / FPS:.0f}s / {total:.0f}s ({f * 100 // frames}%)")
        browser.close()
    ff.stdin.close()
    if ff.wait() != 0:
        raise RuntimeError("ffmpeg failed while encoding the stickman video")
    return out


# ---------------------------------------------------------------- thumbnail

def make_thumbnail(cfg: dict, story: StickStory, out: Path) -> Path:
    """1280x720 thumbnail drawn by the same engine (so Hindi text renders): the story's first scene, no captions,
    with the title in big yellow letters along the bottom."""
    from playwright.sync_api import sync_playwright

    text = (story.thumbnail_text or retention.hook_from_title(story.title)).replace("*", "").strip()
    scene = _scene_data(story.scenes[0], 0.0, 4.0, [])
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": 1920, "height": 1080})
        page.goto(TEMPLATE.as_uri())
        page.evaluate("document.fonts.ready.then(() => true)")
        page.evaluate("d => init(d)", {"scenes": [scene], "brand": "", "accent": cfg["video"].get("accent", "#ffd60a"),
                                       "landscape": True})
        page.evaluate("() => window.ready")
        page.evaluate("renderAt(1.4)")
        page.evaluate("""t => { document.querySelector('#cap').style.display = 'none';
            const d = document.createElement('div'); d.textContent = t;
            d.style.cssText = 'position:absolute;left:60px;right:60px;bottom:40px;text-align:center;color:#ffe600;' +
              'font:800 150px/1.15 "Noto Sans Devanagari",Poppins,sans-serif;-webkit-text-stroke:14px #000;' +
              'paint-order:stroke fill;text-shadow:0 8px 0 #000';
            document.body.appendChild(d); }""", text)
        page.wait_for_timeout(300)
        shot = out.with_suffix(".png")
        page.screenshot(path=str(shot))
        browser.close()
    from PIL import Image
    Image.open(shot).convert("RGB").resize((1280, 720), Image.LANCZOS).save(out, "JPEG", quality=92)
    shot.unlink(missing_ok=True)
    return out


# ---------------------------------------------------------------- create

def create(cfg: dict, post_notes, duration, story: StickStory | None = None) -> dict:
    """Make one stickman video (Short or long) and queue it. `story` lets a test supply a hand-written story."""
    long = is_long(cfg)
    fmt = formats.next_format()
    story = story or write_story(cfg, fmt)
    log(f"Stickman {'long video' if long else 'Short'}: {story.title} ({len(story.scenes)} scenes)")
    qid = f"st{date.today().strftime('%m%d')}{random.randint(0, 9999):04d}"
    folder = QUEUE / qid
    work = folder / "work"
    work.mkdir(parents=True, exist_ok=True)
    write_json(folder / "story.json", story.model_dump())
    video = render(cfg, story, work, folder / "video.mp4", duration, landscape=long)
    accent = cfg["video"].get("accent", "#ffd60a")
    if long:
        retention.polish(video, None, accent=accent, trim=False)   # impact sound only: no big hook card
        make_thumbnail(cfg, story, folder / "thumbnail.jpg")
    else:
        retention.polish(video, story.hook_text.strip() or retention.hook_from_title(story.title),
                         accent=accent, hook_top=330, trim=False)
        subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-ss", "1.5", "-i", str(video),
                        "-frames:v", "1", str(folder / "thumbnail.jpg")], check=False)
    shutil.rmtree(work, ignore_errors=True)

    meta = {"id": qid, "status": "ready", "created_at": now_iso(), "title": story.title[:100],
            "description": story.description, "tags": story.tags, "duration_seconds": round(duration(video), 1),
            "has_thumbnail": long and (folder / "thumbnail.jpg").exists(), "style": "stickman",
            "audience": "general", "made_for_kids": False, "category": fmt["name"], "format": fmt["key"], "loop": fmt.get("loop")}
    if long:
        meta["platform"] = "youtube"   # horizontal video is not for Reels
    meta = seo.polish(meta, {**cfg, "seo": {**cfg.get("seo", {}), **(cfg.get("story_time") or {}).get("seo", {})}})
    write_json(folder / "meta.json", meta)
    notes = folder / "post.md"
    notes.write_text(post_notes(cfg, meta), encoding="utf-8")
    store_video(qid, [video] + ([folder / "thumbnail.jpg"] if meta["has_thumbnail"] else []), meta["title"], notes)
    done = _done()
    done[qid] = {"title": story.title, "long": long, "at": now_iso()}
    write_json(DONE_FILE, done)
    log(f"Stickman video ready: {story.title} ({meta['duration_seconds']:.0f}s)")
    return meta
