"""Blocky 3D story Shorts ("In this town..." kids' stories), rendered with the engine in youtube-agents/blocky/.

Two ways a story gets made:
  B. automatic: Gemini writes the story + simple shot descriptions; blocky/library.shots.js turns them into animation.
  C. hand-made: a story made with /make-short (its own shots.js) is listed in blocky/handmade_queue.txt;
     it is rendered first, before any automatic story.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
from datetime import date
from pathlib import Path
from typing import Literal

from pydantic import BaseModel

from . import formats, repetition, retention, seo
from .common import (PUBLISHED_FILE, QUEUE, ROOT, ask_structured, channel_brief, channel_feed, log, now_iso,
                     load_config, read_json, store_video, write_json)

ENGINE = ROOT / "blocky"
STORIES = ENGINE / "stories"
RUNS = ENGINE / "runs"
HANDMADE_QUEUE = ENGINE / "handmade_queue.txt"
DONE_FILE = ROOT / "data" / "blocky_done.json"

Who = Literal["kid", "mom", "leo", "mayor", "grandpa", "tf1", "tf2", "tf3", "b1", "b2", "b3"]
Action = Literal["idle", "walk", "run", "talk", "cheer", "wave", "point", "sad", "cry", "shock", "laugh", "fall",
                 "jump", "hug", "think", "dance"]
Mood = Literal["happy", "sad", "shock", "laugh", "cry", "determined", "neutral"]


class CastMember(BaseModel):
    who: Who
    action: Action
    mood: Mood


class StoryLine(BaseModel):
    text: str
    place: Literal["street", "home", "school", "stage", "road", "park"]
    time: Literal["day", "night"]
    camera: Literal["wide", "medium", "close", "low", "high", "orbit", "follow"]
    effect: Literal["none", "sparkle", "poof", "flash", "glow", "gray"]
    cast: list[CastMember]


class BlockyStory(BaseModel):
    slug: str
    title: str
    description: str
    tags: list[str]
    end_card: str
    hook_text: str = ""
    lines: list[StoryLine]


class LongChapter(BaseModel):
    title: str        # short Hindi chapter title for the YouTube description, no spoiler
    summary: str      # one sentence: what happens, and the re-hook it ends on


class LongOutline(BaseModel):
    slug: str
    title: str
    description: str
    tags: list[str]
    end_card: str
    hook_text: str = ""
    chapters: list[LongChapter]


class LongPart(BaseModel):
    lines: list[StoryLine]


KIDS_BRIEF = """Write ONE original short animated story for kids (a YouTube Short, 30-45 seconds), told by a narrator.
Style of our best videos: "In this town..." magic-rule stories (e.g. "In this town, every broken promise turns you gray")
and heart-touching school/family stories (e.g. the slowest kid who stops to help the fallen champion).
Hook in the first line (a surprising rule, a mystery or strong emotion), a problem, a twist, a warm ending with a
small moral, never preachy. Kid-safe, kind, nothing scary or violent, no brands or real game characters."""

STORY_TIME_BRIEF = """Write ONE original "story time" Short (30-45 seconds) told by a narrator, for EVERYONE: teens, adults,
parents and kids watching together. Animated with blocky 3D toy characters, but the story must hook grown-ups too.
Indian everyday settings. Hook in the FIRST line, build tension, a twist, then a payoff adults feel too, never
preachy. End on a line that makes people comment or share.
Topic (Dec 13 research of the top Hindi story Shorts): pick ONE of: family suspicion -> the wrong person is blamed ->
real culprit revealed; a light bhoot / spooky night with a funny or warm reveal; kids save papa's or the family's
problem with a clever idea; a 90s-style family memory with a twist. Real, specific home life (मिठाई, चाय, TV, बिजली
गई, मेहमान, शादी). Our recurring family: गोलू (kid), मम्मी (mom), दादाजी (grandpa). No "इस शहर में ..." magic rules.
Clean and family-friendly: no gore, no romance beyond family love, no politics or religion, no real people or brands,
no real game characters or game names."""


ENGLISH_FANTASY_BRIEF = """Write ONE original English fantasy part-series Short (35-50 seconds), first-person hero
narration, for a global audience. Blocky 3D characters in realistic scenes. Mocked weakest hero, secret
power, one public payoff, cliffhanger ending. Clean and family-friendly: fantasy danger is fine, no gore,
no romance, no politics or religion, no real people/brands/game characters or game names. Never copy any
existing series, hero, power or plot; genre mechanics only. Scene places map as: stage = arena / Ember
Court, park = ash pits / volcano edge, street = fantasy city, home = Ren's house, school = academy,
road = escape/chase. Use night + glow/sparkle/poof effects for cursed fire moments."""

ENGLISH_RULES = """WATCH-TIME RULES (English fantasy test):
1. LINE 1 = 6-8 word hook in the first 2 seconds, starts with 'They laughed…' / 'Wait…' / 'Look…', ends with !.
2. B-O-R-E: Build curiosity, Open a loop, Reveal slowly (secret power payoff after ~70%), End strong.
3. Re-hook every 15-20 seconds with a new question, twist or danger. No calm stretch.
4. Final spoken line: story-specific comment question + 'Follow for Part N+1!' tease naming the danger.
5. Short spoken sentences, … before reveals, ! and ? for pitch change. Fast, bright delivery."""


CHARACTERS = """Characters (blocky 3D toy people with fixed visual identity, use only these ids):
- kid: Golu/Aarav hero, RED CAP + yellow tee (blue hoodie + F-rank badge in the Hindi episodic series)
- leo: boy with a cap, orange shirt
- mom: Mummy, GREEN SAREE with gold border, bun hair   - grandpa: Dadaji, WHITE KURTA + walking stick
- mayor: man in a dark suit and top hat      - tf1: girl, red shirt, long hair
- tf2, tf3: other town kids/friends          - b1, b2, b3: three kids who can be the bullies or rivals"""

MOVES = """Each line is one shot. For every shot choose:
- place: street | home (in front of a house) | school | stage (town square stage) | road (good for races) | park
- time: day | night
- camera: wide | medium | close (close-up on the first cast member) | low (hero shot) | high | orbit | follow (for walking/running)
- effect: none | sparkle | poof | flash (camera flashes) | glow (first cast member starts glowing) | gray (first cast member turns gray)
- cast: 1-4 characters, each with an action (idle, walk, run, talk, cheer, wave, point, sad, cry, shock, laugh, fall,
  jump, hug, think, dance) and a mood (happy, sad, shock, laugh, cry, determined, neutral).
Vary places and cameras: at least 3 places; use "close" for shock/reveal lines, "low" for villain/door/danger lines, at most 3 "close" shots. Camera punches in and shakes automatically on effect/shock shots.
The FIRST shot is the hook moment: a "close", "low" or "medium" shot of the hero in the middle of the magic or the
shock (with an effect if it fits). Never open on a slow wide view of the town. Keep the same main character.
Use effects (glow, sparkle, gray, poof, flash) only on a shot where something magical or surprising really happens;
many formats need none, and never use glow/sparkle just to show that someone was good."""


# Cast ids that leaked into narration -> names a viewer understands.
_ID_NAMES = {"b1": "मोंटी", "b2": "चिंटू", "b3": "गोलू", "tf1": "पिंकी", "tf2": "सोनू", "tf3": "मीना",
             "बी1": "मोंटी", "बी2": "चिंटू", "बी3": "गोलू", "टीएफ1": "पिंकी", "टीएफ2": "सोनू", "टीएफ3": "मीना"}
_ID_RE = re.compile(r"(?<![\w\u0900-\u097F])(" + "|".join(sorted(map(re.escape, _ID_NAMES), key=len, reverse=True))
                    + r")(?![\w\u0900-\u097F])", re.IGNORECASE)


def spoken_names(text: str) -> str:
    """Replace cast ids (b1, बी1, tf2…) in a narration line with real names."""
    return _ID_RE.sub(lambda m: _ID_NAMES[m.group(1).lower()], text)


def _done() -> dict:
    return read_json(DONE_FILE, {})


def _slug(s: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "_", s.lower()).strip("_")
    return (s or "story")[:40]


def _past_titles() -> list[str]:
    titles = [v.get("title", "") for v in _done().values()]
    titles += [p["title"] for p in read_json(PUBLISHED_FILE, [])]
    return [t for t in titles if t][-60:]


def research_trends() -> str:
    from .research import latest_trends
    return latest_trends() or "none today"


LONG_BRIEF = """Write ONE complete long Hindi story (8-15 minutes) for YouTube/Facebook, told by a narrator over
blocky 3D characters in realistic scenes. Sharma family magical-rule episode: "इस शहर में..." one strange rule
hits the Sharma family (गोलू, मम्मी, दादाजी and neighbours) and keeps escalating chapter by chapter. The main
story must fully resolve (rule understood, family saved/changed, warm payoff), then a final cliffhanger sting
opens the next long episode. Indian everyday settings, clean and family-friendly, no gore, no politics or
religion, no real people/brands/game characters. Never preachy; the moral is shown by what happens."""


def _long_settings(cfg: dict) -> dict:
    st = cfg.get("long_story") or {}
    return {"target_minutes": min(15, max(8, float(st.get("target_minutes", 9)))),
            "chapters": min(10, max(6, int(st.get("chapters", 8)))),
            "lines_per_chapter": min(16, max(10, int(st.get("lines_per_chapter", 13)))),
            "fps": min(30, max(12, int(st.get("fps", 15))))}


def chapter_timestamps(chapters: list[dict], duration_seconds: float) -> list[str]:
    """Description chapter lines from each chapter's word fraction (voice pace is near-constant)."""
    out = []
    for i, ch in enumerate(chapters):
        secs = 0 if i == 0 else int(float(ch.get("word_fraction", 0)) * duration_seconds)
        out.append(f"{secs // 60}:{secs % 60:02d} {ch.get('title', '').strip()}")
    return out


def write_long_story(cfg: dict) -> str:
    """Manual long-story mode (owner approved 28 Dec 2026): outline first, then one chapter at a time so the
    AI's JSON stays small (same shape as stickman-long). Landscape 1920x1080, YouTube/Facebook full video;
    Instagram gets parts later, never this file as a Reel. Daily slots never call this."""
    from .common import ask_structured
    st = _long_settings(cfg)
    history = repetition.recent_history(QUEUE, DONE_FILE, PUBLISHED_FILE, STORIES)
    log(f"Long story: writing the outline for about {st['target_minutes']:.0f} minutes, {st['chapters']} chapters...")
    outline: LongOutline = ask_structured(cfg, f"""{channel_brief(cfg)}

{LONG_BRIEF}

Do NOT repeat these stories:
{chr(10).join('- ' + t for t in _past_titles()) or '- none'}

{repetition.prompt_block(history, episodic=False)}

Plan exactly {st['chapters']} chapters. Chapter 1 opens in the middle of the magical trouble (no slow intro).
Every chapter ends on a NEW question, twist or danger (re-hook every 60-90 seconds of video). The full rule
is explained only after 70% of the story. The last chapter pays off the main story, then ends on a cliffhanger
sting for the next long episode.
Give: slug (2-4 English words), title (Hindi hook under 70 characters with 1 emoji, naming the rule/conflict,
no hashtags), description (2-3 teaser lines that do NOT reveal the twist, then one viewer question ending
with "?"), tags (5 specific Hindi/Hinglish tags), end_card (story-specific comment question + follow tease
for the next long episode), hook_text (3-6 words, one *starred* word), and the chapters.""",
        LongOutline, max_tokens=6000)
    if len(outline.chapters) < 6:
        raise RuntimeError("The AI wrote a long-story outline with too few chapters.")
    outline.chapters = outline.chapters[:st["chapters"]]

    all_lines: list[StoryLine] = []
    chapter_marks: list[dict] = []
    for n, chapter in enumerate(outline.chapters, 1):
        log(f"  Writing chapter {n}/{len(outline.chapters)}: {chapter.title}")
        recap = " / ".join(ln.text for ln in all_lines[-3:]) or "(this is the start)"
        first = n == 1
        last = n == len(outline.chapters)
        part: LongPart = ask_structured(cfg, f"""{channel_brief(cfg)}

{LONG_BRIEF}

Title: {outline.title}
Whole plan: {' | '.join(f'{i + 1}. {c.title}: {c.summary}' for i, c in enumerate(outline.chapters))}
Last narration so far: {recap}

Write ONLY chapter {n} of {len(outline.chapters)}: {chapter.summary}
Write exactly {st['lines_per_chapter']} lines. Each line is one narrator sentence of 9-13 words, simple spoken
Hindi in Devanagari, dialogue in quotes, ... before reveals, ! and ? for pitch change. No line may only
describe or recap: every line raises, twists or re-hooks.
{'FIRST LINE = VOICE HOOK: max 6-8 words, starts with सुनो! / रुको! / देखो!, ends with !, the magical trouble already happening.' if first else 'First line re-hooks at once: answer nothing from the last chapter without opening a bigger question.'}
{'Middle of this chapter: one SPOKEN comment prompt inside the story (ask viewers what Sharma family should do, answerable in one word).' if n == len(outline.chapters) // 2 else ''}
{'Last 3 lines: full payoff of the main story, then a SPOKEN comment question + follow prompt naming the next long episode danger, then the cliffhanger sting as the final line.' if last else 'Last line is a cliffhanger: a new danger, visitor or discovery that makes stopping impossible.'}
In the narration call people by real names or relations (गोलू, मम्मी, दादाजी, पिंकी, मोंटी), NEVER by cast ids.

{CHARACTERS}

{MOVES}
Long override: the 'at most 3 close shots' rule above is for Shorts; here at most 1 in 4 shots may be close, and vary place/camera across the chapter.""", LongPart, max_tokens=12000)
        if len(part.lines) < 8:
            raise RuntimeError(f"The AI wrote chapter {n} too short ({len(part.lines)} lines).")
        chapter_marks.append({"title": chapter.title, "line_index": len(all_lines)})
        all_lines += part.lines

    words = sum(len(ln.text.split()) for ln in all_lines)
    log(f"Long story script: {len(all_lines)} lines, {words} words (about {words * 0.47 / 60:.1f} minutes spoken)")
    if len(all_lines) < 70 or words < 800:
        raise RuntimeError("The AI wrote a long story that is too short to render.")
    for ln in all_lines:
        ln.text = spoken_names(ln.text)
    total_words = max(words, 1)
    line_words = [len(ln.text.split()) for ln in all_lines]
    for mark in chapter_marks:
        mark["word_fraction"] = round(sum(line_words[:mark["line_index"]]) / total_words, 4)

    name = f"long_{_slug(outline.slug)}_{date.today().strftime('%m%d')}"
    while (STORIES / f"{name}.mjs").exists():
        name += "x"
    voice = cfg["video"].get("story_voice") or "hi-IN-MadhurNeural"
    lines = [{"shot": f"s{i + 1:02d}", "text": ln.text.strip()} for i, ln in enumerate(all_lines)]
    sparkles = [ln["shot"] for ln, sl in zip(lines, all_lines) if sl.effect in ("sparkle", "glow")]
    poofs = [ln["shot"] for ln, sl in zip(lines, all_lines) if sl.effect == "poof" or any(c.action == "fall" for c in sl.cast)]
    hopeful = lines[max(0, int(len(lines) * 0.7) - 1)]["shot"]
    mjs = f"""// Long story written automatically by Gemini (agents/blocky.py write_long_story). Shots: {name}.shots.js.
export const STORY = {{
  name: {json.dumps(name)},
  out: {json.dumps(name + ".mp4")},
  format: "landscape",
  visual: {{"series": "sharma", "coverText": {json.dumps(outline.hook_text.strip(), ensure_ascii=False)}, "nextLabel": "कल का नया नियम!"}},
  fps: {st["fps"]},
  timing: {{ lead: 0.05, gap: 0.18, tail: 2.5 }},
  endCard: {json.dumps(outline.end_card.strip(), ensure_ascii=False)},
  voice: {{ engine: "edge", name: {json.dumps(voice)}, rate: {json.dumps(cfg["video"].get("voice_rate", "+25%"))}, pitch: {json.dumps(cfg["video"].get("voice_pitch", "+8Hz"))} }},
  music: {{ bar: {float(cfg["video"].get("music_bar", 2.0))} }},
  sound: (shots) => {{
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return {{ sparkles: {json.dumps(sparkles)}.map(at), poofs: {json.dumps(poofs)}.map(at), hopefulAt: at({json.dumps(hopeful)}) - 0.9 }};
  }},
  lines: {json.dumps(lines, ensure_ascii=False, indent=2)},
}};
"""
    (STORIES / f"{name}.mjs").write_text(mjs, encoding="utf-8")
    spec = {"shots": {ln["shot"]: {**sl.model_dump(exclude={"text"}), "seed": i * 7 + len(name)}
                      for i, (ln, sl) in enumerate(zip(lines, all_lines))}}
    (STORIES / f"{name}.shots.js").write_text(
        "window.SPEC = " + json.dumps(spec, ensure_ascii=False) + ";\n" + (ENGINE / "library.shots.js").read_text(encoding="utf-8"),
        encoding="utf-8")
    fp = repetition.fingerprint_from_lines(outline.title, [ln["text"] for ln in lines],
                                           end_card=outline.end_card.strip(), description=outline.description)
    write_json(RUNS / name / "upload.json", {"title": outline.title, "description": outline.description,
                                             "tags": outline.tags, "hook_text": outline.hook_text.strip(),
                                             "end_card": outline.end_card.strip(), "hook_line": fp["hook"],
                                             "twist_line": fp["twist"], "ending_line": fp["ending"],
                                             "category": "long story", "format": "long_story", "loop": None,
                                             "long_story": True, "platform": "youtube",
                                             "chapters": chapter_marks,
                                             "madeForKids": False, "made_by": "gemini"})
    log(f"Long story written: {name} - {outline.title} ({len(lines)} shots)")
    return name


def write_story(cfg: dict) -> str:
    """Gemini writes a new story; saves stories/<name>.mjs, stories/<name>.shots.js and runs/<name>/upload.json."""
    if cfg.get("long_story_mode"):
        return write_long_story(cfg)
    lang = cfg["channel"]["language"].lower()
    hindi = lang in ("hinglish", "hi", "hi-latn")
    own = []
    try:
        own = channel_feed(cfg["channel"]["youtube_channel_id"]) if cfg["channel"].get("youtube_channel_id") else []
    except Exception as e:
        log(f"Could not read our channel's feed ({e}).")
    best = "\n".join(f"- {v['title']} ({v['views']} views)" for v in sorted(own, key=lambda v: -v["views"])[:10]) or "none yet"
    example = "\n".join(f'  {{ shot: "{m.group(1)}", text: "{m.group(2)}" }}'
                        for m in re.finditer(r'shot: "(\w+)",\s*text: "([^"]+)"', (STORIES / "kachhua_race.mjs").read_text(encoding="utf-8")))
    for_all = cfg.get("story_audience") == "all"
    english = bool(cfg.get("english_fantasy_mode"))
    fmt = cfg.get("preset_format") or (formats.next_format() if for_all else None)
    brief = ((ENGLISH_FANTASY_BRIEF if english else STORY_TIME_BRIEF)
             + "\n\n" + formats.prompt_block(fmt)) if for_all else KIDS_BRIEF
    # Repetition check (26 Dec 2026): last 10 stories' hooks/twists/endings go into the prompt,
    # and the draft is re-checked against them in code below before anything is rendered.
    history = repetition.recent_history(QUEUE, DONE_FILE, PUBLISHED_FILE, STORIES)
    episodic = bool(fmt and fmt.get("episodic"))
    prompt = f"""{channel_brief(cfg)}

{brief}

Our channel's videos and views (learn what works):
{best}

Today's trend research (if one of the "kids' story themes" fits, build the story around it):
{research_trends()}

Do NOT repeat these stories:
{chr(10).join('- ' + t for t in _past_titles()) or '- none'}

{repetition.prompt_block(history, episodic=episodic)}

{ENGLISH_RULES if english else retention.rules()}

{CHARACTERS}

{MOVES}

Rules for the lines:
{"- In the narration call people by their story names (Ren and the other named characters), NEVER by the cast ids (kid, leo, mom, b1, tf1…): the ids are only for the cast field." if english else "- In the narration call people by real names or relations (रोहन, पिंकी, मोंटी, मम्मी, दादाजी), NEVER by the cast ids (kid, leo, mom, b1, tf1, बी1…): the ids are only for the cast field."}
{"- FIRST LINE = VOICE HOOK: max 6-8 words, starts with 'They laughed…' / 'Wait…' / 'Look…', ends with !, spoken fast and bright in the first 2 seconds, no slow intro. Example tone: 'They laughed at my tiny fox!'" if english else "- FIRST LINE = VOICE HOOK (owner picked Voice E, 25 Dec): max 6-8 words, starts with सुनो! / रुको! / देखो!, ends with !, spoken fast and bright in the first 2 seconds, no slow intro. Short sentences after that; use … for a suspense pause before a reveal and ! / ? to force pitch change. Example tone: \"सुनो! झूठ बोला तो परछाई गायब!\""}
- {"8-10 lines and at most 105 spoken words in TOTAL (35-50 seconds, a short English episode). Each line is one narrator sentence of 8-12 words, simple spoken English. Line 1 is the humiliation/danger hook in the first 3 seconds; middle gives one small public payoff; final line is the cliffhanger plus comment question and follow tease for the next part." if english else ("8-10 lines and at most 105 spoken words in TOTAL (35-50 seconds, a short Hindi episode). Each line is one narrator sentence of 8-12 words, simple everyday Hindi. Line 1 is the humiliation/consequence hook in the first 3 seconds; middle gives one small public payoff; final line is the cliffhanger plus comment question and follow tease for the next part." if (fmt and fmt.get("episodic")) else f"7-8 lines and at most {retention.max_words(cfg)} spoken words in TOTAL (30-45 seconds). Each line is one narrator sentence of 6-12 words, {'simple everyday words anyone understands' if for_all else 'simple words kids understand'}.")}
- Language: {"simple spoken English only (the English fantasy test series)" if english else ("Hindi in Devanagari script (simple spoken Hindi; the Hindi episodic series)" if (fmt and fmt.get("episodic")) else ("Hindi in Devanagari script (simple spoken Hindi, like the example)" if hindi else cfg["channel"]["language"]))}.
- slug: 2-4 English words for a file name (e.g. "honest_kite").
- title: {f"an English hook under 60 characters with 1 emoji, naming the humiliation or danger, ending with Part {fmt.get('series_part', 1)} (like 'They Laughed at My Fox 😱 Part 1')" if english else (f"a Hindi hook under 60 characters with 1 emoji, naming the humiliation or danger, ending with भाग {fmt.get('series_part', 1)} (like 'F-रैंक पर सब हँसे, फिर हवेली बोली 😱 भाग 1')" if (fmt and fmt.get("episodic")) else 'a Hindi hook under 55 characters with 1 emoji (like "इस शहर में झूठ बोलो और पत्थर बन जाओ! 😱")')}. No hashtags; the keyword is added automatically.
- description: 1-2 short teaser lines in the same language that do NOT reveal the twist, then ONE question for viewers that ends with "?". No hashtags.
- tags: {"5 specific English tags about THIS part, e.g. \"ash fox\", \"fantasy part 1\", \"underdog hero\"." if english else '5 specific tags about THIS story\'s topic (Hindi and Hinglish spellings), e.g. "सच बोलना", "sach bolna", "honesty story".'}
- end_card: a short question shown at the end (same language) that makes people comment, naming THIS story's
  character or magical rule so it could not fit any other video, and answerable in one word or a short phrase,
  e.g. "रोहन की जगह सच बोलते या छुपाते?" or "आपके घर में ये नियम होता तो?". Never a generic "किसे भेजोगे ये?".
  {("For this episode the end card MUST pair the comment question with the next-part follow tease, e.g. 'Should Ren run or fight? Follow for Part " + str((fmt.get("series_part", 1) + 1)) + "!'.") if english else ("For this episode the end card MUST pair the comment question with the next-part follow tease, e.g. 'आरव अंदर जाए या भागे? भाग " + str((fmt.get("series_part", 1) + 1)) + " के लिए Follow करो!'." if (fmt and fmt.get("episodic")) else "Where it fits, add tomorrow's-rule follow tease after the question, e.g. \"कल का नियम और भी अजीब है… Follow करो!\".")}
- hook_text: see the watch-time rules (3-6 words, one *starred* word, at most one emoji).

Example of the line style (a different story, for tone only):
{"They laughed at my tiny fox! / It had no flame at all. / Then it ate the cursed fire… / And showed me my sister's last memory." if english else example}"""
    budget_cfg = cfg
    if fmt and fmt.get("episodic"):
        budget_cfg = {**cfg, "video": {**cfg.get("video", {}), "story_max_seconds": 50}}
    story: BlockyStory = retention.ask_within_budget(budget_cfg, prompt, BlockyStory, lambda st: [ln.text for ln in st.lines])
    if len(story.lines) < 5:
        raise RuntimeError("Gemini wrote a story that is too short.")
    # Code-level repetition check: a draft whose hook/twist/ending repeats one of the previous
    # 10 stories gets ONE rewrite with a different premise/conflict/ending. The rewrite is used
    # only if it is less similar; any failure keeps the original draft (never lose the slot).
    draft_fp = repetition.fingerprint_from_lines(story.title, [ln.text for ln in story.lines],
                                                 end_card=story.end_card, description=story.description)
    score, matched, field = repetition.check(draft_fp, history, episodic=episodic)
    if matched is not None and score >= repetition.threshold(episodic):
        log(f"  Repetition check: draft repeats '{matched['title']}' ({field}, {score:.0%} overlap). "
            "Asking for a different premise/conflict/ending...")
        retry_prompt = f"""{prompt}

YOUR LAST DRAFT WAS REJECTED BY THE REPETITION CHECK: its {field} repeats our earlier story
"{matched['title']}" ({score:.0%} word overlap). This was the rejected draft:
- title: {story.title}
{chr(10).join('- ' + ln.text for ln in story.lines)}

Write a COMPLETELY different story: a new premise/hook, a different central conflict or twist
mechanism, and a different ending/payoff from every previous story listed above. Renaming the
characters, object or place does not count. Still follow every other rule above."""
        try:
            rewrite: BlockyStory = retention.ask_within_budget(
                budget_cfg, retry_prompt, BlockyStory, lambda st: [ln.text for ln in st.lines])
            rewrite_fp = repetition.fingerprint_from_lines(
                rewrite.title, [ln.text for ln in rewrite.lines],
                end_card=rewrite.end_card, description=rewrite.description)
            new_score, _, _ = repetition.check(rewrite_fp, history, episodic=episodic)
            log(f"  Repetition rewrite overlap: {new_score:.0%} (was {score:.0%}).")
            if len(rewrite.lines) >= 5 and new_score < score:
                story = rewrite
        except Exception as e:  # keep the first draft rather than lose the day's video
            log(f"  (repetition rewrite failed: {str(e)[:160]}; using the first draft)")
    if not english:
        for ln in story.lines:   # safety net: a cast id spoken aloud ("बी1") breaks the story for viewers
            ln.text = spoken_names(ln.text)

    name = f"{_slug(story.slug)}_{date.today().strftime('%m%d')}"
    while (STORIES / f"{name}.mjs").exists():
        name += "x"
    voice = cfg["video"].get("story_voice") or ("hi-IN-MadhurNeural" if hindi else cfg["video"]["voice"])
    lines = [{"shot": f"s{i + 1:02d}", "text": ln.text.strip()} for i, ln in enumerate(story.lines)]
    sparkles = [ln["shot"] for ln, sl in zip(lines, story.lines) if sl.effect in ("sparkle", "glow")]
    poofs = [ln["shot"] for ln, sl in zip(lines, story.lines) if sl.effect == "poof" or any(c.action == "fall" for c in sl.cast)]
    hopeful = lines[max(0, int(len(lines) * 0.7) - 1)]["shot"]
    # Visible series identity (29 Dec): colour world + cover words + end-card promise per series.
    series = "english_fantasy" if english else ("hindi_episodic" if episodic else "sharma")
    part = fmt.get("series_part", 1) if fmt else 1
    next_label = (f"Part {part + 1} tomorrow!" if english else
                  f"भाग {part + 1} कल 7:45!" if episodic else "कल का नया नियम!")
    visual = {"series": series, "coverText": story.hook_text.strip(), "nextLabel": next_label}
    mjs = f"""// Story written automatically by Gemini (agents/blocky.py). Shots: {name}.shots.js (move library).
export const STORY = {{
  name: {json.dumps(name)},
  out: {json.dumps(name + ".mp4")},
  visual: {json.dumps(visual, ensure_ascii=False)},
  endCard: {json.dumps(story.end_card.strip(), ensure_ascii=False)},
  voice: {{ engine: "edge", name: {json.dumps(voice)}, rate: {json.dumps(cfg["video"].get("voice_rate", "+25%"))}, pitch: {json.dumps(cfg["video"].get("voice_pitch", "+8Hz"))} }},
  music: {{ bar: {float(cfg["video"].get("music_bar", 2.5))} }},
  sound: (shots) => {{
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return {{ sparkles: {json.dumps(sparkles)}.map(at), poofs: {json.dumps(poofs)}.map(at), hopefulAt: at({json.dumps(hopeful)}) - 0.9 }};
  }},
  lines: {json.dumps(lines, ensure_ascii=False, indent=2)},
}};
"""
    (STORIES / f"{name}.mjs").write_text(mjs, encoding="utf-8")
    spec = {"shots": {ln["shot"]: {**sl.model_dump(exclude={"text"}), "seed": i * 7 + len(name)}
                      for i, (ln, sl) in enumerate(zip(lines, story.lines))}}
    (STORIES / f"{name}.shots.js").write_text(
        "window.SPEC = " + json.dumps(spec, ensure_ascii=False) + ";\n" + (ENGINE / "library.shots.js").read_text(encoding="utf-8"),
        encoding="utf-8")
    fp = repetition.fingerprint_from_lines(story.title, [ln["text"] for ln in lines],
                                           end_card=story.end_card.strip(), description=story.description)
    write_json(RUNS / name / "upload.json", {"title": story.title, "description": story.description, "tags": story.tags,
                                             "hook_text": story.hook_text.strip(), "end_card": story.end_card.strip(),
                                             "hook_line": fp["hook"], "twist_line": fp["twist"],
                                             "ending_line": fp["ending"],
                                             "category": fmt["name"] if fmt else "kids story", "format": fmt["key"] if fmt else "kids",
                                             "language": "en" if english else "hi",
                                             "series_part": fmt.get("series_part") if fmt else None,
                                             "loop": fmt.get("loop") if fmt else None,
                                             "madeForKids": bool(cfg["upload"].get("made_for_kids")), "made_by": "gemini"})
    log(f"Story written: {name} - {story.title} ({len(lines)} shots)")
    return name


def _chrome() -> str:
    try:
        from playwright.sync_api import sync_playwright

        with sync_playwright() as p:
            return p.chromium.executable_path
    except Exception:
        return ""


def render(name: str) -> Path:
    """Render stories/<name> to blocky/<out>.mp4 with the 3D engine (several minutes)."""
    env = {**os.environ, "STORY": name, "GPU": os.environ.get("GPU", "0"), "WORKERS": os.environ.get("WORKERS", "4"),
           "VOICE_RATE": str(load_config()["video"].get("voice_rate", "+25%"))}   # one speed for every video
    chrome = _chrome()
    if chrome:
        env["CHROME"] = chrome
    log(f"Rendering blocky story '{name}' (this takes a while)…")
    res = subprocess.run(["node", "build.mjs"], cwd=ENGINE, env=env, capture_output=True, text=True)
    out_lines = (res.stdout + res.stderr).strip().splitlines()
    # the engine's own error line first (a raw Node error ends in byte dumps that say nothing)
    reason = [ln for ln in out_lines if "failed" in ln.lower() or "error" in ln.lower()][:4]
    tail = "\n".join(reason + out_lines[-6:])
    if res.returncode != 0:
        raise RuntimeError(f"Blocky render failed:\n{tail}")
    log(tail)
    out = re.search(r'out:\s*"([^"]+)"', (STORIES / f"{name}.mjs").read_text(encoding="utf-8"))
    video = ENGINE / (out.group(1) if out else f"{name}.mp4")
    if not video.exists():
        raise RuntimeError(f"Render finished but {video.name} is missing.")
    return video


def next_handmade() -> str | None:
    if not HANDMADE_QUEUE.exists():
        return None
    done = _done()
    for line in HANDMADE_QUEUE.read_text(encoding="utf-8").splitlines():
        name = line.split("#")[0].strip()
        if name and name not in done and (STORIES / f"{name}.mjs").exists():
            return name
    return None


def create(cfg: dict, post_notes) -> dict:
    """Make one blocky story video and put it in the queue (like video_maker.create)."""
    for_all = cfg.get("story_audience") == "all"
    long = bool(cfg.get("long_story_mode"))
    # hand-made stories (/make-short) go first in every blocky/story slot: on Dec 13 the daily slots were all
    # "story" style, so a kids-only check meant the queued mehmaan_mithai was never used.
    # Long-story mode never consumes the handmade queue: it always writes its own long episode.
    english = bool(cfg.get("english_fantasy_mode"))
    name = None if (long or english) else next_handmade()   # English test always writes its own part
    if name:
        log(f"Using hand-made story '{name}' from handmade_queue.txt")
    else:
        name = write_story(cfg)
    meta_in = read_json(RUNS / name / "upload.json", {})
    video_src = render(name)

    qid = f"b{date.today().strftime('%m%d')}{abs(hash(name)) % 10000:04d}"
    folder = QUEUE / qid
    folder.mkdir(parents=True, exist_ok=True)
    video = folder / "video.mp4"
    shutil.move(str(video_src), video)
    hook = (meta_in.get("hook_text") or "").strip() or retention.hook_from_title(meta_in.get("title") or "")
    if not long:
        retention.polish(video, hook or None, accent=cfg["video"].get("accent", "#ffd60a"))
    # long: skip polish - its hook overlay is vertical-sized and re-encoding 8-15 min on CPU wastes the
    # job timeout; the engine already loudnorms and starts the voice at once.
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video)],
                               capture_output=True, text=True).stdout.strip() or 0)
    title = meta_in.get("title") or name.replace("_", " ").title()
    tags = meta_in.get("tags") or [h.lstrip("#") for h in meta_in.get("hashtags", []) if h.lower() != "#shorts"]
    if meta_in.get("hashtags") and "#" not in meta_in.get("description", ""):  # hand-made stories keep hashtags separate
        meta_in["description"] = (meta_in.get("description", "") + "\n\n" + " ".join(meta_in["hashtags"])).strip()
    description = meta_in.get("description", "")
    if long and meta_in.get("chapters"):
        description = (description.rstrip() + "\n\nChapters:\n"
                       + "\n".join(chapter_timestamps(meta_in["chapters"], dur))).strip()
    thumbnail = folder / "thumbnail.jpg"
    if long:   # a long YouTube video needs a real thumbnail; the hook moment (~3 s in,
        # first line already spoken, characters on screen), not a random mid-chapter frame
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "3",
                        "-i", str(video), "-frames:v", "1", "-q:v", "3", str(thumbnail)],
                       capture_output=True, text=True)
    meta = {"id": qid, "status": "ready", "created_at": now_iso(), "title": title[:100],
            "description": description, "tags": tags,
            "duration_seconds": round(dur, 1), "has_thumbnail": bool(long and thumbnail.exists()),
            "style": "blocky", "story": name,
            "made_by": meta_in.get("made_by", "hand-made"), "end_card": meta_in.get("end_card", ""),
            "hook_line": meta_in.get("hook_line", ""), "twist_line": meta_in.get("twist_line", ""),
            "ending_line": meta_in.get("ending_line", "")}
    if for_all:  # story time for everyone: general audience, its own search keywords
        meta.update(audience="general", made_for_kids=False, style="story",
                    category=meta_in.get("category", "story time"), format=meta_in.get("format"),
                    loop=meta_in.get("loop"))
        if long:
            # YouTube long + Facebook full video. Never an Instagram Reel (parts are cut later by hand/Kuku).
            meta.update(platform="youtube", long_story=True, chapters=meta_in.get("chapters", []))
        seo_section = (cfg.get("english_fantasy") or {}).get("seo") if english else None
        meta = seo.polish(meta, {**cfg, "seo": {**cfg.get("seo", {}),
                                                **(seo_section or cfg.get("story_time", {}).get("seo", {}))}})
        if english:
            meta.update(language="en", series_part=meta_in.get("series_part"))
    else:
        meta = seo.polish(meta, cfg)
    write_json(folder / "meta.json", meta)
    notes = folder / "post.md"
    notes.write_text(post_notes(cfg, meta), encoding="utf-8")
    store_video(qid, [video] + ([thumbnail] if meta["has_thumbnail"] else []), meta["title"], notes)
    done = _done()
    done[name] = {"queue_id": qid, "title": title, "at": now_iso(),
                  "hook_line": meta_in.get("hook_line", ""), "twist_line": meta_in.get("twist_line", ""),
                  "ending_line": meta_in.get("ending_line", "")}
    write_json(DONE_FILE, done)
    shutil.rmtree(ENGINE / "work" / name, ignore_errors=True)
    log(f"Blocky video ready: {title} ({dur:.0f}s)")
    return meta
