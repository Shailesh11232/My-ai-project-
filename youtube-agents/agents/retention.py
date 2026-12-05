"""Watch-time rules and the final polish every video gets before it's posted.

Our Instagram analytics (data/retention.md) show viewers decide in the first 3 seconds and rarely stay past
30-40 seconds. So every story is written to these rules, and every finished video gets:
  - leading silence trimmed (the voice starts at once)
  - a big hook title on screen for the first ~2.6 seconds (also makes a strong cover frame)
  - an impact sound on the first frame
"""
from __future__ import annotations

import re
import shutil
import subprocess
from pathlib import Path

from .common import DATA, log

LESSONS_FILE = DATA / "retention.md"
HOOK_TEMPLATE = Path(__file__).with_name("hook_template.html")

RULES = """WATCH-TIME RULES (most important: our analytics show viewers decide in the first 3 seconds):
1. The FIRST line is the hook, spoken in the first second: the strange rule, the shocking moment or the big
   question. Never open with scene-setting ("बहुत ठंड थी", "एक गाँव में एक लड़का रहता था"...).
2. Start in the middle of the action and explain later. One clear hero the viewer cares about.
3. FAST PACE: every line is an event, a reveal or a line of dialogue, 6-12 words. No description of weather,
   places or feelings, no "एक दिन…", no slow build-up. Jump straight between moments (skip travel, waiting and
   explanations). Use dialogue in quotes, questions and exclamations; it feels quicker than narration.
4. Around the middle, a turn that re-hooks ("लेकिन तभी…", "फिर जो हुआ…", "पर उसे नहीं पता था…").
5. Show big visual moments: transformations, reveals, faces reacting.
6. The payoff is a twist in the last 2 lines, and the final line ties back to the hook so the video loops.
7. hook_text: 3-6 words shown huge on screen during the first 2.5 seconds. It creates a curiosity gap and is
   different from the first spoken line, e.g. "*कौन* था चोर? 🤔", "मम्मी को *पता* चल गया 😂",
   "रात *12* बजे की आवाज़ 👻", "आखिर में *रो* दोगे 🥺". Put *stars* around the one most important word. At most
   one emoji. Match it to this story's format, not to our older videos."""


def lessons() -> str:
    """What our own analytics say keeps viewers watching (updated from Metricool / Instagram data)."""
    return LESSONS_FILE.read_text(encoding="utf-8").strip() if LESSONS_FILE.exists() else ""


def rules() -> str:
    les = lessons()
    return RULES + (f"\n\nLessons from our own Reels' analytics:\n{les}" if les else "")


def hook_from_title(title: str) -> str:
    """Fallback hook: the title without hashtags / keyword tail, max ~7 words."""
    t = re.sub(r"#\S+", "", title).split("|")[0].strip()
    words = t.split()
    return " ".join(words[:7]) + ("…" if len(words) > 7 else "")


# ---------------------------------------------------------------- polish

def _run(args: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(args, capture_output=True, text=True)


def _voice_start(video: Path) -> float:
    """Seconds of silence at the start (capped at 1.5s)."""
    r = _run(["ffmpeg", "-hide_banner", "-t", "3", "-i", str(video), "-af", "silencedetect=noise=-38dB:d=0.12",
              "-f", "null", "-"])
    starts = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", r.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    if starts and ends and starts[0] <= 0.05:
        return max(0.0, min(1.5, ends[0] - 0.08))
    return 0.0


def _hook_frames(hook: str, out_dir: Path, seconds: float, fps: int, accent: str, top: int) -> int:
    """Render the animated hook title as transparent PNG frames (Chrome draws Hindi text correctly)."""
    from playwright.sync_api import sync_playwright

    out_dir.mkdir(parents=True, exist_ok=True)
    n = int(seconds * fps)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": 1080, "height": 1920})
        page.goto(HOOK_TEMPLATE.as_uri())
        try:
            page.wait_for_load_state("networkidle", timeout=10000)
        except Exception:
            pass
        page.evaluate("document.fonts.ready.then(() => true)")
        page.evaluate("d => init(d)", {"text": hook, "accent": accent, "top": top, "seconds": seconds})
        for f in range(n):
            page.evaluate(f"renderAt({f / fps:.4f})")
            page.screenshot(path=str(out_dir / f"{f:04d}.png"), omit_background=True)
        browser.close()
    return n


def _impact(path: Path) -> None:
    """A short cinematic 'boom' (low sweep + soft noise), generated so there's no copyright."""
    _run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i",
          "aevalsrc='0.85*sin(2*PI*(70-45*t)*t)*exp(-5.5*t)+0.18*(random(0)-0.5)*exp(-14*t)':s=48000:d=1.1",
          "-af", "lowpass=f=900,aecho=0.6:0.4:60:0.25", "-ac", "2", str(path)])


def polish(video: Path, hook: str | None = None, *, accent: str = "#ffd60a", hook_top: int = 300,
           hook_seconds: float = 2.6, boom: bool = True, trim: bool = True) -> Path:
    """Trim leading silence, add the hook title and the opening impact. Replaces `video` in place.
    Never fails the run: if anything goes wrong the original video is kept."""
    try:
        work = video.parent / "polish_work"
        shutil.rmtree(work, ignore_errors=True)
        work.mkdir(parents=True)
        start = _voice_start(video) if trim else 0.0
        args = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error"]
        args += ["-ss", f"{start:.3f}"] if start > 0.05 else []
        args += ["-i", str(video)]
        base = "[0:v]scale=in_range=auto:out_range=tv,format=yuv420p"
        vf, af, inputs = f"{base}[v0]", "[0:a]anull[a0]", 1
        if hook:
            n = _hook_frames(hook, work / "hook", hook_seconds, 30, accent, hook_top)
            if n:
                args += ["-framerate", "30", "-i", str(work / "hook" / "%04d.png")]
                vf = f"{base}[bg];[bg][{inputs}:v]overlay=0:0:eof_action=pass,format=yuv420p[v0]"
                inputs += 1
        if boom:
            _impact(work / "boom.wav")
            if (work / "boom.wav").exists():
                args += ["-i", str(work / "boom.wav")]
                af = f"[0:a]aresample=48000[va];[{inputs}:a]volume=0.55[bm];[va][bm]amix=inputs=2:duration=first:normalize=0[a0]"
                inputs += 1
        out = work / "polished.mp4"
        args += ["-filter_complex", f"{vf};{af}", "-map", "[v0]", "-map", "[a0]",
                 "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", "-color_range", "tv",
                 "-c:a", "aac", "-ar", "48000", "-ac", "2", "-b:a", "160k", "-movflags", "+faststart", str(out)]
        r = _run(args)
        if r.returncode != 0 or not out.exists():
            raise RuntimeError(r.stderr.strip()[-300:])
        shutil.move(str(out), video)
        log(f"  Polished: hook title{' + ' + str(round(start, 2)) + 's silence trimmed' if start > 0.05 else ''}"
            f"{' + impact sound' if boom else ''}")
    except Exception as e:
        log(f"  (polish skipped, keeping the plain video: {str(e)[:200]})")
    finally:
        shutil.rmtree(video.parent / "polish_work", ignore_errors=True)
    return video
