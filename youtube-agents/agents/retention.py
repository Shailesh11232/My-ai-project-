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

from .common import DATA, ask_structured, log

LESSONS_FILE = DATA / "retention.md"
HOOK_TEMPLATE = Path(__file__).with_name("hook_template.html")

# Length budget. Our own renders (data/queue) run 0.44-0.48 seconds per spoken Hindi word, final video included.
# The AI kept writing 9-12 lines / 100-146 words (45-68 s) when asked for "30-45 seconds", so the length is now
# checked in code (ask_within_budget) instead of only being asked for.
STORY_MAX_SECONDS = 45
SECONDS_PER_WORD = 0.47
MAX_WORDS = int(STORY_MAX_SECONDS / SECONDS_PER_WORD)   # 95


def max_words(cfg: dict | None = None) -> int:
    """Most spoken words a story may have (video.story_max_seconds in the config, default 45 s)."""
    secs = float(((cfg or {}).get("video") or {}).get("story_max_seconds", STORY_MAX_SECONDS))
    return int(secs / SECONDS_PER_WORD)


RULES = f"""WATCH-TIME RULES (most important: our analytics show viewers decide in the first 3 seconds):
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
   one emoji. Match it to this story's format, not to our older videos.
8. LENGTH IS CHECKED BY A PROGRAM: at most {MAX_WORDS} spoken words in TOTAL (about 8 lines of 8-12 words, 30-45
   seconds). Our last stories had 100-146 words (45-68 s) and viewers left before the end. Count your words.
9. MAKE IT WORTH SENDING: Instagram shows a Reel to new people when it is sent to friends and saved. Give viewers a
   reason to send it: a moment every Indian family knows ("ये तो बिल्कुल मेरे पापा/दादी जैसा है"), a twist that makes
   people say "इसे उसे भेजना है", or a two-sided question. The closing question (end card or last spoken line)
   must invite a comment or a send ("किसे भेजोगे ये?", "आप होते तो क्या करते?"), never "like and subscribe".
10. TITLE AND DESCRIPTION: title in Hindi only, one emoji, no "| keyword" and no hashtags. Lead with the CONFLICT: name
   the action and what happened ("वादा तोड़ा तो परछाई भागी 😱" got 1,527 views, while another grandmother-and-shadow
   story titled "दादी की जादुई परछाई 🥹" got 136).
   description = 1-2 short teaser lines that do NOT reveal the twist, then ONE question ending with "?" that
   viewers will answer in the comments. The question must name THIS story's character or rule and be answerable
   in one word or a short phrase (e.g. "रोहन की जगह होते तो सच बोलते या छुपाते?"), never a generic
   "आपको कहानी कैसी लगी?". No hashtags (they are added automatically).
11. CONVERT VIEWERS INTO FOLLOWERS: almost all our viewers are non-followers, so the ending must give them a
   reason to follow. The final spoken line or end card pairs (a) the story-specific comment question above with
   (b) a follow hook that teases TOMORROW's new rule or the next Sharma-family trouble, tied to this story
   (e.g. "कल इस शहर में झूठ बोलने पर नाक लंबी होगी… Follow कर लो!"). Vary the wording every video; never use
   identical boilerplate, and never end with only "like and subscribe".
12. B-O-R-E RETENTION (owner approved 23 Dec 2026, applies to normal stories AND Hindi episodes):
   B - BUILD CURIOSITY: line 1 raises a specific unanswered question (who/why/what happens next), not just a
       strange rule stated flatly. The viewer must need the answer.
   O - OPEN A LOOP: that question stays open. Never answer it in the line that raises it, and never explain the
       full rule/secret/culprit early. If a small answer lands, a bigger question opens in the same/next line.
   R - REVEAL SLOWLY: middle lines give clues, wrong guesses and partial reveals only. The full answer, twist
       or secret power reveal must NOT land before about 70% of the story (roughly line 6 of 8, line 7 of 10).
       Before that point, every line either deepens the mystery or raises the stakes.
   E - END STRONG: last 2 lines deliver the biggest payoff/twist, then the story-specific comment question +
       follow cliffhanger/tease (rule 11). No moral speech after the payoff; end on the sting.
13. TRAP ADDITIONS (owner approved 23 Dec 2026; tease/answer-late already covered by rule 12, do not repeat):
   R - RE-HOOK EVERY 15-20 SECONDS: about every 3 lines (roughly line 3-4 and again line 6-7), drop a NEW
       question, twist or clue that resets curiosity ("पर असली बात तो ये थी…", a new character enters, the
       rule hits someone unexpected). A re-hook must change what the viewer is waiting for, not just repeat
       the first question louder. No 15-second stretch may feel settled or predictable.
   P - PUSH TO NEXT: the instant the payoff lands, push to the NEXT video specifically: end card / final line
       and caption tease the exact next part or tomorrow's story (its rule, hero or trouble by name), never a
       generic "follow for more". Episodes name part N+1's danger; normal stories name tomorrow's rule/trouble.
14. VOICE DELIVERY (owner picked Voice E sample, 25 Dec 2026: bright male, fast hook): write lines to be SPOKEN with energy, not read. Line 1 max 6-8 words starting सुनो! / रुको! / देखो! with !. Every line short; … before reveals for pause, ! and ? for pitch change; dialogue in quotes. No long flat narration sentence anywhere."""


def lessons() -> str:
    """What our own analytics say keeps viewers watching (updated from Metricool / Instagram data)."""
    return LESSONS_FILE.read_text(encoding="utf-8").strip() if LESSONS_FILE.exists() else ""


def rules() -> str:
    les = lessons()
    play = DATA.joinpath("playbook.md")   # written by `run.py study`: what the top videos we watched have in common
    play_txt = play.read_text(encoding="utf-8").strip() if play.exists() else ""
    return (RULES + (f"\n\n{play_txt}" if play_txt else "")
            + (f"\n\nLessons from our own Reels' analytics:\n{les}" if les else ""))


def narration_words(texts) -> int:
    """Spoken words in a list of narration lines."""
    return sum(len(str(t).split()) for t in texts)


def ask_within_budget(cfg: dict, prompt: str, schema, texts_of, **kwargs):
    """ask_structured(), then check the narration length. If it is over budget, ask once more for a shorter
    version of the same story. Never fails because of length: the shorter of the two drafts is used.
    `texts_of(story)` returns the narrated lines of a draft."""
    limit = max_words(cfg)
    story = ask_structured(cfg, prompt, schema, **kwargs)
    words = narration_words(texts_of(story))
    if words <= limit * 1.08:   # small tolerance: the final voice pace is a little faster than the calibration
        return story
    log(f"  Story is too long: {words} words (about {words * SECONDS_PER_WORD:.0f} s), limit {limit}. "
        "Asking for a shorter version…")
    draft = "\n".join(f"- {t}" for t in texts_of(story))
    retry = f"""{prompt}

YOUR LAST DRAFT WAS TOO LONG: {words} spoken words (about {words * SECONDS_PER_WORD:.0f} seconds). The limit is
{limit} words in TOTAL. This was its narration:
{draft}

Write the whole story again, shorter. Keep the hook as the first line, every head fake and rehook (the loops are
what keep people watching: cut description, never a twist), the final twist and the closing question. Delete every line that only describes, explains or repeats, and tighten the rest. Stay under
{limit} words in total and still follow every other rule above."""
    try:
        shorter = ask_structured(cfg, retry, schema, **kwargs)
    except Exception as e:  # keep the long draft rather than lose the day's video
        log(f"  (shorter draft failed: {str(e)[:160]}; using the long one)")
        return story
    w2 = narration_words(texts_of(shorter))
    log(f"  Shorter draft: {w2} words (about {w2 * SECONDS_PER_WORD:.0f} s).")
    return shorter if w2 < words else story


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
        vf, af, inputs = f"{base}[v0]", "[0:a]loudnorm=I=-14:TP=-1.5:LRA=11[a0]", 1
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
                af = f"[0:a]aresample=48000[va];[{inputs}:a]volume=0.55[bm];[va][bm]amix=inputs=2:duration=first:normalize=0[mx];[mx]loudnorm=I=-14:TP=-1.5:LRA=11[a0]"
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
