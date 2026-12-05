"""Motion-graphics style: dark animated cards, a title with a red label, and word-by-word captions.

Each scene is drawn by an HTML template in a headless browser, frame by frame, and piped into ffmpeg.
"""
from __future__ import annotations

import asyncio
import time
import re
import subprocess
from pathlib import Path
from typing import Literal

from pydantic import BaseModel

from .common import ask_structured, channel_brief, log, tts_network_options

TEMPLATE = Path(__file__).with_name("motion_template.html")
FPS = 30
GAP = 0.08  # pause between scenes, seconds (short = fast pace)

VisualType = Literal["app_flow", "big_number", "card_grid", "line_chart", "checklist",
                     "questions", "countdown", "bars", "profile_cta", "text_punch"]


class Visual(BaseModel):
    type: VisualType
    items: list[str]
    number: str
    label: str
    highlight: str


class MotionScene(BaseModel):
    title: str
    pill: str
    visual: Visual
    spoken: str
    caption: str
    highlight_words: list[str]


class MotionScript(BaseModel):
    title: str
    description: str
    tags: list[str]
    thumbnail_text: str
    scenes: list[MotionScene]


VISUAL_GUIDE = """Visual types (pick the one that best shows what the narration says; vary them):
- app_flow: two app icons joined by an animated line, then a checklist card. items = [left app, right app, checklist item 1, item 2, ...]; label = small card header.
- big_number: a huge number counting up. number = e.g. "4", "21", "10x"; label = word under it (e.g. "SKILLS"); items = 0-4 small chips.
- card_grid: grid of up to 12 small chips popping in. items = chip texts (2-3 words each); highlight = the chip to glow red; label = optional heading.
- line_chart: two curves, grey falling and red staying high. label = chart caption; highlight = short tag (e.g. "with hook formula").
- checklist: numbered steps ticking one by one. items = 2-6 short steps.
- questions: 2-4 "?" tiles bouncing. items = one entry per tile (any text); label = optional line under them.
- countdown: ring counting down. number = seconds (e.g. "10"); label = "SECONDS"; items = up to 4 steps.
- bars: bar chart growing, last bar red. label = chart caption; highlight = big result text (e.g. "+300%").
- profile_cta: channel card whose Subscribe button gets pressed, then "comment KEYWORD", then a "link in description" box. label = channel handle; highlight = comment keyword; items = [box text, e.g. "Free checklist · link in description"]. Use for the final call to action.
- text_punch: one big bold statement. label = 2-5 words; highlight = the word to colour red.
Unused fields: use "" or []."""


def language_rules(cfg: dict) -> str:
    lang = cfg["channel"]["language"].lower()
    if lang in ("hinglish", "hi-latn"):
        return ("Language: Hinglish (Hindi + English mix, like Indian creators speak).\n"
                "- spoken: the narration written in Devanagari script (English tech words may stay in Latin script), "
                "so the Hindi voice pronounces it correctly.\n"
                "- caption: EXACTLY the same words, in the same order, written in Roman/Latin script (Hinglish), "
                "one caption word per spoken word.\n"
                "- title, pill and visual text: Roman Hinglish.")
    if lang == "hi":
        return ("Language: Hindi. spoken and caption are the same Devanagari text. "
                "title, pill and visual text in Hindi or simple Roman Hinglish.")
    return f"Language: {cfg['channel']['language']}. spoken and caption are the same text."


def write_script(cfg: dict, idea: dict) -> MotionScript:
    v = cfg["video"]
    if cfg["format"] == "shorts":
        length = f"about {v['shorts_seconds']} seconds total, 7-10 scenes of 4-7 seconds each"
    else:
        length = f"about {v['long_minutes']} minutes total, scenes of 5-10 seconds each"
    prompt = f"""{channel_brief(cfg)}
Style: fast-paced motion-graphics explainer (dark background, animated UI cards, red highlights, word-by-word captions).

Write the full video for this idea:
Title idea: {idea['title']}
Hook: {idea['hook']}
Angle: {idea['angle']}

Length: {length}.

For every scene:
- title: 2-4 word headline shown at the top.
- pill: 2-5 word red label under the headline.
- visual: an animated card (see list below) that matches what is being said.
- spoken / caption: the narration for that scene (1-2 short sentences, conversational).
- highlight_words: 1-2 words from caption to colour red (exact words as written in caption).

{language_rules(cfg)}

{VISUAL_GUIDE}

Rules:
- Scene 1 starts with the hook. The last scene is a call to action using profile_cta, with label = "{cfg['channel'].get('handle', '@channel')}".
  {"This is posted to both YouTube Shorts and Instagram Reels: ask viewers to follow for more, like and share, and comment the keyword. Never mention a description, link or DMs." if cfg.get("platform") == "both" else "This is Instagram: ask viewers to follow, save and share the Reel, and comment the keyword. Put any extra info 'in the caption'. Never mention subscribing or a description." if cfg.get("platform") == "instagram" else """This is YouTube: ask viewers to subscribe and comment (YouTube has no DMs, so never promise to DM anyone);
  any link or guide goes "in the description" or "in the pinned comment"."""}
- Give real, specific value. Only state facts you are confident are true.
- Keep on-screen text short: chips 1-3 words, checklist items under 5 words.
- title: under 70 characters, honest. description: 2-3 short paragraphs plus 3-5 hashtags{' incl. #shorts' if cfg['format'] == 'shorts' else ''}.
- tags: 8-15. thumbnail_text: 2-5 words."""
    return ask_structured(cfg, prompt, MotionScript)


# ---------------------------------------------------------------- voice with word timings

def tts_words(text: str, voice: str, out: Path, rate: str = "+0%") -> list[tuple[float, float]]:
    """Speak `text` into `out` (mp3). Returns (start, end) seconds for each spoken word."""
    import edge_tts

    async def go():
        bounds = []
        comm = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary", **tts_network_options())
        with open(out, "wb") as f:
            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    f.write(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    s = chunk["offset"] / 1e7
                    bounds.append((s, s + chunk["duration"] / 1e7))
        return bounds

    last = None
    for attempt in range(4):  # the free voice service sometimes drops the connection; try again
        try:
            return asyncio.run(go())
        except Exception as e:
            last = e
            log(f"  voice service hiccup ({type(e).__name__}); retry {attempt + 1}/3")
            time.sleep(3 * (attempt + 1))
    raise last


def time_words(caption: str, highlights: list[str], bounds: list[tuple[float, float]], dur: float) -> list[dict]:
    """Give each caption word a start/end time, using the voice's word timings when they line up."""
    words = caption.split()
    if not words:
        return []
    hl = {re.sub(r"\W", "", h.lower()) for h in highlights}
    if len(bounds) == len(words):
        times = bounds
    else:  # different word counts (e.g. Devanagari voice, Roman captions): spread by word length
        weights = [len(w) + 2 for w in words]
        total, acc, times = sum(weights), 0.0, []
        for wt in weights:
            s = acc / total * dur
            acc += wt
            times.append((s, acc / total * dur))
    return [{"w": w, "s": round(s, 3), "e": round(e, 3), "hl": re.sub(r"\W", "", w.lower()) in hl}
            for w, (s, e) in zip(words, times)]


# ---------------------------------------------------------------- render

def render(cfg: dict, script: MotionScript, work: Path, out: Path, make_voice, duration) -> Path:
    voice = cfg["video"]["voice"]
    scenes, audio_parts, t = [], [], 0.0
    for i, sc in enumerate(script.scenes):
        mp3 = work / f"voice{i}.mp3"
        try:
            bounds = tts_words(sc.spoken, voice, mp3, rate=cfg["video"].get("voice_rate", "+20%"))
        except Exception as e:
            log(f"  word-timed voice failed ({type(e).__name__}); using fallback voice")
            make_voice(sc.spoken, mp3, voice)
            bounds = []
        d = duration(mp3)
        words = time_words(sc.caption, sc.highlight_words, bounds, d)
        scenes.append({"start": round(t, 3), "end": round(t + d + GAP, 3), "title": sc.title, "pill": sc.pill,
                       "visual": sc.visual.model_dump(), "words": words})
        audio_parts.append(mp3)
        t += d + GAP
    total = t + 0.4
    scenes[-1]["end"] = total

    # one audio track: each scene's voice followed by a short pause
    filt = "".join(f"[{i}:a]aresample=44100,apad=pad_dur={GAP}[a{i}];" for i in range(len(audio_parts)))
    filt += "".join(f"[a{i}]" for i in range(len(audio_parts))) + f"concat=n={len(audio_parts)}:v=0:a=1[out]"
    audio = work / "voice_all.m4a"
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error"]
    for a in audio_parts:
        cmd += ["-i", str(a)]
    music = Path(__file__).resolve().parent.parent / "assets" / "music.mp3"
    if music.exists():  # optional background music, kept quiet under the voice
        cmd += ["-stream_loop", "-1", "-i", str(music)]
        filt = filt.replace("[out]", "[vo]") + f";[{len(audio_parts)}:a]volume=0.08[m];[vo][m]amix=inputs=2:duration=first[out]"
    cmd += ["-filter_complex", filt, "-map", "[out]", "-c:a", "aac", "-b:a", "160k", str(audio)]
    subprocess.run(cmd, check=True)

    w, h = (1080, 1920) if cfg["format"] == "shorts" else (1920, 1080)
    frames = int(total * FPS)
    log(f"  Animating {frames} frames ({total:.1f}s)…")
    from playwright.sync_api import sync_playwright

    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS),
         "-i", "-", "-i", str(audio), "-vf", "scale=in_range=full:out_range=tv,format=yuv420p", "-color_range", "tv",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-c:a", "copy", "-shortest",
         "-movflags", "+faststart", str(out)],
        stdin=subprocess.PIPE,
    )
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": w, "height": h})
        page.goto(TEMPLATE.as_uri())
        try:
            page.wait_for_load_state("networkidle", timeout=15000)
        except Exception:
            pass  # no internet for the web font: falls back to a system font
        page.evaluate("document.fonts.ready.then(() => true)")
        page.evaluate("d => init(d)", {"scenes": scenes, "accent": cfg["video"].get("accent", "#ef233c"), "bg": cfg["video"].get("background"), "landscape": w > h, "platform": cfg.get("platform", "youtube")})
        for f in range(frames):
            page.evaluate(f"renderAt({f / FPS:.4f})")
            ff.stdin.write(page.screenshot(type="jpeg", quality=90))
            if f and f % (FPS * 10) == 0:
                log(f"    {f / FPS:.0f}s / {total:.0f}s")
        browser.close()
    ff.stdin.close()
    if ff.wait() != 0:
        raise RuntimeError("ffmpeg failed while encoding the animation")
    return out
