"""Illustrated story videos: an AI-drawn picture for every scene (2D cartoon, 3D animated film, anime,
watercolour storybook...), animated with slow camera moves, weather/light particles and word-by-word Hindi
captions with highlighted words. Stories are emotional life lessons for everyone, not only kids.

Steps: AI writes the story + one image prompt per scene -> Gemini draws a character sheet, then every scene
(using the sheet so the characters look the same) -> voice -> frames rendered in illustrated_template.html.

Pictures come from the first image service that works (illustrated.image_providers): Gemini (GEMINI_API_KEY;
image models usually need billing), Cloudflare Workers AI (free daily allowance; secrets CLOUDFLARE_ACCOUNT_ID and
CLOUDFLARE_API_TOKEN) or Pollinations.ai (free, no account).
"""
from __future__ import annotations

import base64
import random
import re
import shutil
import subprocess
import time
from datetime import date
from pathlib import Path
from typing import Literal

from pydantic import BaseModel

from . import formats, retention, seo
from .common import QUEUE, ask_structured, channel_brief, log, now_iso, read_json, store_video, write_json
from .motion import FPS, time_words, tts_words

TEMPLATE = Path(__file__).with_name("illustrated_template.html")
DONE_FILE = Path(__file__).resolve().parent.parent / "data" / "illustrated_done.json"
GAP = 0.05   # almost no pause between scenes: the next picture comes in as the voice continues

DEFAULT_STYLES = [
    "2D flat vector cartoon illustration, simple rounded characters, soft gradients, cinematic warm lamp light at "
    "night, glowing windows, muted colours, Indian town",
    "3D animated family film still, soft global illumination, expressive characters, warm colours, shallow depth of field",
    "hand-painted anime film still, detailed painted backgrounds, soft light, gentle colours",
    "Indian storybook watercolour illustration, soft paper texture, warm pastel colours",
    "layered paper cut-out diorama, handmade craft look, soft shadows, warm light",
    "3D clay stop-motion style, handmade clay characters, miniature set, soft studio light",
]

Camera = Literal["zoom_in", "zoom_out", "pan_left", "pan_right", "still"]
Particles = Literal["none", "snow", "rain", "dust", "fireflies", "sparkle", "leaves"]


class Character(BaseModel):
    name: str
    look: str          # fixed visual description: age, face, hair, clothes, colours


class IllustratedScene(BaseModel):
    spoken: str            # narration for this scene (Hindi, Devanagari), 1-2 sentences
    highlight_words: list[str]  # 1-3 words from `spoken` to show in yellow
    image_prompt: str      # what the picture shows: who, doing what, where, light, framing (no text in image)
    characters: list[str]  # names from the character list that appear in this picture
    camera: Camera
    particles: Particles


class IllustratedStory(BaseModel):
    slug: str
    title: str             # Hindi hook under 55 characters with 1 emoji, no hashtags
    description: str       # 1-2 teaser lines (no spoiler) + ONE question ending with "?", no hashtags
    tags: list[str]
    hook_text: str = ""    # 3-6 words shown big on screen in the first 2.5 s (see watch-time rules)
    characters: list[Character]
    scenes: list[IllustratedScene]


def _settings(cfg: dict) -> dict:
    return {"image_model": "gemini-2.5-flash-image", "image_fallback_models": ["gemini-3-pro-image-preview"],
            "image_providers": ["gemini", "cloudflare", "pollinations"],
            "cloudflare_model": "@cf/black-forest-labs/flux-1-schnell", "pollinations_model": "flux",
            "styles": DEFAULT_STYLES, "scenes": "7-8", "voice_rate": None, "brand": "TheVideoVault",
            **(cfg.get("illustrated") or {})}


def _done() -> dict:
    return read_json(DONE_FILE, {})


def pick_style(cfg: dict) -> str:
    styles = _settings(cfg)["styles"]
    return styles[len(_done()) % len(styles)]  # rotate so every day looks different


BRIEF = """Write ONE original "story time" Short (30-45 seconds) told by a narrator, for EVERYONE: adults, parents,
teens and kids. It is shown as a fast sequence of illustrated pictures with camera moves.
WHAT GETS VIEWS (research of the top Hindi story Shorts, Dec 13: data/reports/niche-research-2026-12-13.md):
pick ONE of these four and set it in a 1990s Indian village or small town with a real year, season or object
(1994 की सर्दी, प्रोजेक्टर पर रामायण, चाय की टपरी, दूधवाले की घंटी, नानी का घर, पहला TV/PCO, भुनी शकरकंद):
  1. a 90s village memory with a twist, 2. a light bhoot / spooky night with a funny or warm reveal,
  3. family suspicion: the wrong person is blamed, then the real culprit is revealed,
  4. kids save papa's or the family's problem with a clever idea.
OUR RECURRING FAMILY (use them in every story, same names and looks, so viewers recognise them):
  दादाजी (70, thin, white moustache, round glasses, white kurta-dhoti, wooden walking stick),
  दादी (66, grey bun, maroon cotton saree, big round bindi),
  पापा (38, moustache, blue checked half-sleeve shirt, brown trousers),
  मम्मी (35, long braid, green cotton saree, red bindi, glass bangles),
  गोलू (9, chubby, messy black hair, red t-shirt, khaki shorts), पिंकी (12, two braids with red ribbons, yellow frock).
  Use their exact looks in `characters`. Add at most one new side character (neighbour, doodhwala, teacher).
The last line may tease the next episode ("कल रात फिर वही आवाज़ आई…") so people follow for part 2.
Structure: open on the most dramatic, funny or mysterious moment (in the middle of the action), then quickly the
problem, a turn in the middle, a twist, and a final line that ties back to the opening, so people want to rewatch,
share or comment. Never preachy.
Clean and family-friendly: no gore, no romance beyond family love, no politics or religion, no real people or brands.
Completely original: do not retell famous viral stories or other creators' videos."""


def write_story(cfg: dict, style: str, fmt: dict | None = None) -> IllustratedStory:
    s = _settings(cfg)
    fmt = fmt or formats.next_format()
    past = "\n".join(f"- {v['title']}" for v in list(_done().values())[-40:]) or "- none"
    prompt = f"""{channel_brief(cfg)}

{BRIEF}

{formats.prompt_block(fmt)}

Art style of every picture (do not mention it in the narration): {style}

Do NOT repeat these stories:
{past}

{retention.rules()}

Rules:
- {s['scenes']} scenes and at most {retention.max_words(cfg)} spoken words in TOTAL. Each scene = one picture + ONE narrator sentence (6-12 words) in simple spoken Hindi,
  Devanagari script. Dialogue goes in quotes inside the narration. Title in Hindi (Devanagari) only, with 1 emoji.
- characters: 1-4 named characters. `look` is a fixed, very specific description (age, build, face, hair, exact
  clothes and colours) so every picture draws them the same way.
- image_prompt: describe ONE moment clearly: who (by name), pose and expression, place, time of day, lighting,
  framing (wide / medium / close-up). Vertical 9:16 composition with the main subject in the middle, empty space at
  the bottom third for captions. Never ask for text, letters or logos in the picture.
- Scene 1 is the hook picture: a close-up of the hero's face at the most dramatic or emotional instant. Never
  start with an empty place or a calm wide shot. Then vary framing (close-ups for emotion, wide only to reveal), at
  least 3 different locations if the story allows. Use night, rain or snow when it adds emotion.
- camera: mostly zoom_in (tension, emotion); zoom_out only to reveal; pan_left / pan_right for walking or wide places.
- particles: snow / rain for cold or sadness, dust for daytime streets, fireflies for night magic, sparkle for joy,
  leaves for autumn or time passing, none otherwise.
- highlight_words: 1-3 key words copied exactly from that scene's narration.
- slug: 2-4 English words for a file name. tags: 5 specific tags (Hindi and Hinglish)."""
    story = retention.ask_within_budget(cfg, prompt, IllustratedStory, lambda st: [sc.spoken for sc in st.scenes],
                                        max_tokens=12000)
    if len(story.scenes) < 6:
        raise RuntimeError("The AI wrote a story that is too short.")
    return story


# ---------------------------------------------------------------- images

_disabled: set[str] = set()
_gentle: set[str] = set()   # providers whose filter refused a prompt: send the gentler wording first  # providers that refused this run (e.g. no free image quota): skip them


BLOCKED = ("nsfw", "safety", "blocked", "content policy", "inappropriate", "moderation", "not allowed")
FATAL = ("not set up", "http 401", "http 403", "http 429", "404 not_found", "is not found", "quota", "billing",
         "resource_exhausted", "unauthor", "permission")


def _safe_prompt(prompt: str) -> str:
    """Gentler wording for over-strict content filters (they sometimes flag harmless prompts about children)."""
    p = re.sub(r"\b\d{1,2}[- ]?(?:year|yr)s?[- ]?old\b", "young", prompt, flags=re.I)
    p = re.sub(r"\ban (?=young\b)", "a ", p, flags=re.I)
    p = re.sub(r"\b(little |small |young )?(girl|boy|child|kid|baby|daughter|son)s?\b",
               lambda m: f"cartoon {m.group(2).lower()}", p, flags=re.I)
    p = re.sub(r"\ban (?=cartoon\b)", "a ", p, flags=re.I)
    p = re.sub(r"\b(thin|skinny|bare|barefoot|naked|bath\w*|bed|blood\w*|wound\w*|tears?|crying)\b", "", p, flags=re.I)
    return ("Wholesome, fully clothed, family-friendly cartoon illustration for all ages. " + p)[:1900]


def _image(cfg: dict, prompt: str, refs: list[bytes], out: Path, seed: int = 0) -> Path:
    """Draw one picture, trying the providers in illustrated.image_providers in order.
    A provider is only skipped for the rest of the run when it can't work at all (not set up, no quota,
    model missing). A content-filter refusal is retried once with gentler wording; a busy server just
    moves on to the next provider for this picture."""
    errors_seen = []
    for name in _settings(cfg)["image_providers"]:
        if name in _disabled:
            continue
        fn = {"gemini": _gemini_image, "cloudflare": _cloudflare_image, "pollinations": _pollinations_image}.get(name)
        if not fn:
            continue
        tries = (_safe_prompt(prompt),) if name in _gentle else (prompt, _safe_prompt(prompt))
        for attempt, text in enumerate(tries):
            try:
                fn(cfg, text, refs, out, seed)
                _fix_size(out)
                return out
            except Exception as e:
                msg = str(e)
                low = msg.lower()
                if attempt == 0 and len(tries) == 2 and any(b in low for b in BLOCKED):
                    log(f"    {name}: its filter refused this picture; using gentler wording from now on")
                    _gentle.add(name)
                    continue
                errors_seen.append(f"{name}: {msg[:160]}")
                if any(f in low for f in FATAL):
                    _disabled.add(name)
                    log(f"    {name} can't be used this run ({msg[:120]})")
                else:
                    log(f"    {name} couldn't draw this picture ({msg[:120]}); trying the next image service")
                break
    raise RuntimeError("No image service could draw the picture: " + " | ".join(errors_seen))


def _fix_size(path: Path) -> None:
    """Crop/scale to 1080x1920 (9:16) and save as JPEG, whatever size the service returned."""
    from PIL import Image

    im = Image.open(path).convert("RGB")
    w, h = im.size
    if abs(w / h - 9 / 16) > 0.02:
        nw = min(w, int(h * 9 / 16))
        nh = min(h, int(w * 16 / 9))
        left, top = (w - nw) // 2, (h - nh) // 2
        im = im.crop((left, top, left + nw, top + nh))
    im.resize((1080, 1920), Image.LANCZOS).save(path, "JPEG", quality=92)


def _cloudflare_image(cfg: dict, prompt: str, refs: list[bytes], out: Path, seed: int) -> None:
    """Cloudflare Workers AI (free daily allowance). Needs secrets CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN."""
    import os

    import requests

    acc, tok = os.environ.get("CLOUDFLARE_ACCOUNT_ID"), os.environ.get("CLOUDFLARE_API_TOKEN")
    if not (acc and tok):
        raise RuntimeError("not set up (secrets CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_API_TOKEN)")
    model = _settings(cfg)["cloudflare_model"]
    r = requests.post(f"https://api.cloudflare.com/client/v4/accounts/{acc}/ai/run/{model}",
                      headers={"Authorization": f"Bearer {tok}"}, json={"prompt": prompt[:2000], "steps": 4},
                      timeout=120)
    data = r.json() if r.headers.get("content-type", "").startswith("application/json") else {}
    img = (data.get("result") or {}).get("image")
    if not r.ok or not img:
        raise RuntimeError(f"HTTP {r.status_code}: {str(data.get('errors') or r.text)[:200]}")
    out.write_bytes(base64.b64decode(img))


_last_pollinations = 0.0


def _pollinations_image(cfg: dict, prompt: str, refs: list[bytes], out: Path, seed: int) -> None:
    """Pollinations.ai: free, no account. Slower, with a limit of about one picture every few seconds."""
    import urllib.parse

    import requests

    global _last_pollinations
    wait = 16 - (time.time() - _last_pollinations)
    if wait > 0:
        time.sleep(wait)
    base = "https://image.pollinations.ai/prompt/" + urllib.parse.quote(prompt[:1500])
    model = _settings(cfg)["pollinations_model"]
    last = None
    for attempt in range(4):  # the free service is often busy (HTTP 503): wait longer each time
        m = model if attempt < 2 else "turbo"
        url = base + f"?width=1080&height=1920&seed={seed + attempt}&nologo=true&model={m}"
        try:
            r = requests.get(url, timeout=180)
            _last_pollinations = time.time()
            if r.ok and r.headers.get("content-type", "").startswith("image/"):
                out.write_bytes(r.content)
                return
            last = f"HTTP {r.status_code}"
            if r.status_code in (400, 401, 403):
                break
        except requests.RequestException as e:
            last = type(e).__name__
        time.sleep(30 * (attempt + 1))
    raise RuntimeError(f"busy, failed after retries ({last})")


def _gemini_image(cfg: dict, prompt: str, refs: list[bytes], out: Path, seed: int = 0) -> None:
    from google.genai import errors, types

    from .common import gemini

    s = _settings(cfg)
    contents: list = [types.Part.from_bytes(data=r, mime_type="image/png") for r in refs] + [prompt]
    try:
        conf = types.GenerateContentConfig(response_modalities=["IMAGE"],
                                           image_config=types.ImageConfig(aspect_ratio="9:16"))
    except Exception:
        conf = types.GenerateContentConfig(response_modalities=["IMAGE"])
    last = None
    for model in [s["image_model"], *[m for m in s["image_fallback_models"] if m != s["image_model"]]]:
        for attempt in range(3):
            try:
                resp = gemini().models.generate_content(model=model, contents=contents, config=conf)
                for part in (resp.candidates[0].content.parts if resp.candidates else []):
                    if getattr(part, "inline_data", None) and part.inline_data.data:
                        out.write_bytes(part.inline_data.data)
                        return out
                raise RuntimeError("no image in the answer (it may have been blocked)")
            except errors.APIError as e:
                last = e
                if e.code in (429, 500, 502, 503, 504) and attempt < 2:
                    time.sleep(15 * (attempt + 1))
                    continue
                break  # quota / billing / model not available: try the next model
            except RuntimeError as e:
                last = e
                contents[-1] = prompt + "\nKeep it gentle and family-friendly."
    raise RuntimeError(f"Image generation failed ({last}). Image models may need billing turned on in Google AI Studio.")


def draw(cfg: dict, story: IllustratedStory, style: str, work: Path) -> list[Path]:
    looks = {c.name: c.look for c in story.characters}
    seed = random.randint(1, 10**6)  # same seed for every scene helps the free services keep one look
    ref = None
    if "gemini" in _settings(cfg)["image_providers"] and "gemini" not in _disabled:
        sheet = work / "characters.png"
        log("  Drawing the character sheet…")
        try:
            _gemini_image(cfg, f"Character reference sheet, {style}. Plain light background, full body, front view, "
                               f"each character standing side by side with clear space between them, no text or labels.\n"
                          + "\n".join(f"- {n}: {l}" for n, l in looks.items()), [], sheet)
            ref = sheet.read_bytes()
        except Exception as e:
            log(f"    Gemini can't draw on this key ({str(e)[:120]}); using the free image services")
            _disabled.add("gemini")
    images, failed = [], 0
    for i, sc in enumerate(story.scenes):
        log(f"  Drawing scene {i + 1}/{len(story.scenes)}")
        who = "\n".join(f"- {n}: {looks[n]}" for n in sc.characters if n in looks)
        prompt = (f"{style}. Vertical 9:16 frame.\n{sc.image_prompt}\n"
                  + (f"Characters (draw them exactly like in the reference sheet):\n{who}\n" if who else "")
                  + "Keep the bottom third of the picture calm and darker (captions go there). "
                    "No text, letters, watermarks or logos anywhere in the image.")
        try:
            images.append(_image(cfg, prompt, [ref] if (who and ref) else [], work / f"scene{i:02d}.png", seed))
        except RuntimeError as e:
            failed += 1
            if not images or failed > len(story.scenes) // 3:
                raise
            log(f"    Scene {i + 1}: no picture ({str(e)[:100]}); reusing the previous one with a new camera move")
            images.append(images[-1])
            sc.camera = {"zoom_in": "pan_right", "pan_right": "zoom_out"}.get(sc.camera, "zoom_in")
    return images


# ---------------------------------------------------------------- render

def _data_uri(p: Path) -> str:
    mime = "image/jpeg" if p.read_bytes()[:3] == b"\xff\xd8\xff" else "image/png"
    return f"data:{mime};base64," + base64.b64encode(p.read_bytes()).decode()


ROOT_DIR = Path(__file__).resolve().parent.parent


def _whoosh(path: Path) -> None:
    """A short airy whoosh for scene cuts (filtered noise swell), generated so there's no copyright."""
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i",
                    "anoisesrc=d=0.5:c=pink:a=0.6:r=48000", "-af",
                    "highpass=f=350,lowpass=f=5000,afade=t=in:d=0.22:curve=exp,afade=t=out:st=0.22:d=0.28,volume=0.9",
                    "-ac", "2", str(path)], check=False)


MUSIC_BAR = 2.5  # set from video.music_bar when rendering


def _music(total: float, work: Path) -> Path | None:
    """assets/story_music.mp3 (or music.mp3) if you add one, else the engine's composed piano score
    (sad, then hopeful for the ending; copyright-free, the same one the 3D stories use)."""
    for name in ("story_music.mp3", "music.mp3"):
        f = ROOT_DIR / "assets" / name
        if f.exists():
            return f
    out = work / "score.wav"
    engine = (ROOT_DIR / "blocky" / "audio.mjs").as_uri()
    code = (f"import {{ makeSoundtrack }} from '{engine}';"
            f"makeSoundtrack({str(out)!r}, {total:.2f}, {{ hopefulAt: {total * 0.68:.2f}, poofs: [], sparkles: [], "
            f"bar: {float(MUSIC_BAR)} }});")
    r = subprocess.run(["node", "--input-type=module", "-e", code], capture_output=True, text=True)
    if r.returncode != 0 or not out.exists():
        log(f"  (no background music: {r.stderr.strip()[-160:]})")
        return None
    return out


def mix_audio(parts: list[Path], cuts: list[float], total: float, work: Path) -> Path:
    """One audio track: the voice lines with short pauses, quiet music under them, a whoosh on every cut."""
    n = len(parts)
    filt = "".join(f"[{i}:a]aresample=48000,apad=pad_dur={GAP}[a{i}];" for i in range(n))
    filt += "".join(f"[a{i}]" for i in range(n)) + f"concat=n={n}:v=0:a=1,aformat=channel_layouts=stereo[vo]"
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error"]
    for a in parts:
        cmd += ["-i", str(a)]
    mixes, idx = ["[vo]"], n
    music = _music(total, work)
    if music:
        loop = ["-stream_loop", "-1"] if music.suffix == ".mp3" else []
        cmd += [*loop, "-i", str(music)]
        filt += f";[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,volume={0.13 if loop else 0.24}[mu]"
        mixes.append("[mu]")
        idx += 1
    whoosh = work / "whoosh.wav"
    _whoosh(whoosh)
    if whoosh.exists() and cuts:
        for k, c in enumerate(cuts):
            cmd += ["-i", str(whoosh)]
            ms = max(0, int((c - 0.2) * 1000))
            filt += f";[{idx}:a]adelay={ms}|{ms},volume=0.35[w{k}]"
            mixes.append(f"[w{k}]")
            idx += 1
    filt += f";{''.join(mixes)}amix=inputs={len(mixes)}:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[out]"
    audio = work / "voice_all.m4a"
    cmd += ["-filter_complex", filt, "-map", "[out]", "-t", f"{total:.2f}", "-c:a", "aac", "-b:a", "160k", str(audio)]
    subprocess.run(cmd, check=True)
    return audio


def render(cfg: dict, story: IllustratedStory, images: list[Path], work: Path, out: Path, duration) -> Path:
    global MUSIC_BAR
    MUSIC_BAR = float(cfg["video"].get("music_bar", 2.5))
    voice = cfg["video"].get("story_voice") or cfg["video"]["voice"]
    scenes, parts, t = [], [], 0.0
    for i, (sc, img) in enumerate(zip(story.scenes, images)):
        mp3 = work / f"voice{i}.mp3"
        bounds = tts_words(sc.spoken, voice, mp3, rate=_settings(cfg)["voice_rate"] or cfg["video"].get("voice_rate", "+35%"))
        d = duration(mp3)
        words = time_words(sc.spoken, sc.highlight_words, bounds, d)
        scenes.append({"start": round(t, 3), "end": round(t + d + GAP, 3), "img": _data_uri(img),
                       "camera": sc.camera, "particles": sc.particles, "words": words})
        parts.append(mp3)
        t += d + GAP
    total = t + 0.6
    scenes[-1]["end"] = total

    audio = mix_audio(parts, [sc["start"] for sc in scenes[1:]], total, work)
    w, h = 1080, 1920
    frames = int(total * FPS)
    log(f"  Animating {frames} frames ({total:.1f}s)…")
    from playwright.sync_api import sync_playwright

    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS),
         "-i", "-", "-i", str(audio), "-vf", "scale=in_range=full:out_range=tv,format=yuv420p", "-color_range", "tv", "-c:v", "libx264", "-preset", "veryfast",
         "-crf", "20", "-c:a", "copy", "-shortest", "-movflags", "+faststart", str(out)],
        stdin=subprocess.PIPE)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": w, "height": h})
        page.goto(TEMPLATE.as_uri())
        try:
            page.wait_for_load_state("networkidle", timeout=15000)
        except Exception:
            pass
        page.evaluate("document.fonts.ready.then(() => true)")
        page.evaluate("d => init(d)", {"scenes": scenes, "brand": _settings(cfg)["brand"],
                                       "accent": cfg["video"].get("accent", "#ffd60a")})
        page.evaluate("() => window.ready")
        for f in range(frames):
            page.evaluate(f"renderAt({f / FPS:.4f})")
            ff.stdin.write(page.screenshot(type="jpeg", quality=90))
            if f and f % (FPS * 10) == 0:
                log(f"    {f / FPS:.0f}s / {total:.0f}s")
        browser.close()
    ff.stdin.close()
    if ff.wait() != 0:
        raise RuntimeError("ffmpeg failed while encoding the illustrated story")
    return out


# ---------------------------------------------------------------- create

def create(cfg: dict, post_notes, duration) -> dict:
    style = pick_style(cfg)
    log(f"Illustrated story, art style: {style[:60]}…")
    fmt = formats.next_format()
    story = write_story(cfg, style, fmt)
    log(f"Story: {story.title} ({len(story.scenes)} scenes)")
    qid = f"il{date.today().strftime('%m%d')}{random.randint(0, 9999):04d}"
    folder = QUEUE / qid
    work = folder / "work"
    work.mkdir(parents=True, exist_ok=True)
    write_json(folder / "story.json", {"style": style, **story.model_dump()})
    images = draw(cfg, story, style, work)
    video = render(cfg, story, images, work, folder / "video.mp4", duration)
    retention.polish(video, story.hook_text.strip() or retention.hook_from_title(story.title),
                     accent=cfg["video"].get("accent", "#ffd60a"), hook_top=330, trim=False)
    thumb = folder / "thumbnail.jpg"  # first scene picture, for the release page
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(images[0]), str(thumb)], check=False)
    shutil.rmtree(work, ignore_errors=True)

    meta = {"id": qid, "status": "ready", "created_at": now_iso(), "title": story.title[:100],
            "description": story.description, "tags": story.tags, "duration_seconds": round(duration(video), 1),
            "has_thumbnail": False, "style": "illustrated", "art_style": style, "audience": "general",
            "made_for_kids": False, "category": fmt["name"], "format": fmt["key"], "loop": fmt.get("loop")}
    meta = seo.polish(meta, {**cfg, "seo": {**cfg.get("seo", {}), **(cfg.get("story_time") or {}).get("seo", {})}})
    write_json(folder / "meta.json", meta)
    notes = folder / "post.md"
    notes.write_text(post_notes(cfg, meta), encoding="utf-8")
    store_video(qid, [video], meta["title"], notes)
    done = _done()
    done[qid] = {"title": story.title, "style": style[:40], "at": now_iso()}
    write_json(DONE_FILE, done)
    log(f"Illustrated story ready: {story.title} ({meta['duration_seconds']:.0f}s)")
    return meta
