"""Repetition check (owner approved 26 Dec 2026, after the SuccessZen demonetisation review).

Every new story is checked against the previous 10 stories before it is rendered:

1. Prompt level: the writer is shown the last 10 stories' titles, hooks, twists/conflicts and
   endings and told to change the premise, conflict or ending if any of them repeats.
2. Code level: the finished draft's title/hook/twist/ending are compared with the same fields of
   the last 10 stories (word overlap). A near-repeat gets ONE rewrite attempt; the rewrite is
   only used if it is actually less similar, and a failed rewrite never loses the day's video.

History source (no new subsystem): what the pipeline already commits --
  data/queue/*/meta.json   title, description, end_card, story name (richest)
  blocky/stories/<name>.mjs the narration lines (first = hook, ~70% line = twist, last = ending)
  data/blocky_done.json    title (+ hook/twist/ending lines, saved by blocky.create from now on)
  data/published.json      title only (fallback for older videos)

Honest limit: word overlap catches paraphrased repeats of the same hook/twist/ending, not a
deep semantic clone told with completely different words. The prompt rule is the first line of
defence for those; this module is the safety net, not a guarantee.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

HISTORY_SIZE = 10
# Containment overlap (shared content words / smaller side). 0.6 flags "झूठ बोला तो परछाई गायब"
# vs "झूठ बोलते ही परछाई भाग गई" while letting genuinely different stories through.
SIMILARITY_THRESHOLD = 0.6
# Episodes of one series share hero/power/setting by design (planned beats in formats.py), so
# only a near-identical hook/title/ending counts as a repeat there.
EPISODIC_THRESHOLD = 0.85

# Words that appear in almost every story and say nothing about its premise: channel boilerplate,
# the recurring family, series furniture and Hindi/English glue words.
_STOPWORDS = {
    "सुनो", "रुको", "देखो", "शर्मा", "परिवार", "गोलू", "मम्मी", "पापा", "दादाजी", "दादी", "आरव",
    "कबीर", "छोटू", "भाग", "follow", "करो", "कर", "hindi", "story", "shorts", "कहानी",
    "है", "हैं", "था", "थी", "थे", "हो", "होगा", "होगी", "गया", "गई", "गए", "तो", "ही", "भी",
    "और", "पर", "में", "से", "को", "का", "की", "के", "ने", "एक", "ये", "यह", "वो", "वह",
    "क्या", "जब", "तब", "अब", "फिर", "तभी", "लेकिन", "परंतु", "जो", "कि", "नहीं", "मत",
    "the", "a", "an", "in", "of", "to", "and", "is", "was",
}
_WORD_RE = re.compile(r"[0-9a-zA-Z\u0900-\u097F]+")
_LINE_RE = re.compile(r'text:\s*"((?:[^"\\]|\\.)*)"')


def _stem(word: str) -> str:
    """Crude Hindi verb-form folding: बोला/बोलते/बोलो -> बोल, so paraphrases still match."""
    return word[:3] if len(word) >= 5 else word


def content_words(text: str) -> set[str]:
    words = set()
    for raw in _WORD_RE.findall((text or "").lower()):
        if raw.isdigit() or raw in _STOPWORDS:
            continue
        words.add(_stem(raw))
    return words


def overlap(a: str, b: str) -> float:
    """Shared content words as a fraction of the smaller side (0..1)."""
    wa, wb = content_words(a), content_words(b)
    if not wa or not wb:
        return 0.0
    return len(wa & wb) / min(len(wa), len(wb))


def fingerprint(title: str = "", hook: str = "", twist: str = "", ending: str = "",
                description: str = "", end_card: str = "", at: str = "") -> dict:
    return {"title": (title or "").split("|")[0].strip(), "hook": hook or "", "twist": twist or "",
            "ending": ending or "", "description": description or "", "end_card": end_card or "",
            "at": at or ""}


def fingerprint_from_lines(title: str, lines: list[str], end_card: str = "",
                           description: str = "") -> dict:
    """Hook = first line, twist = the ~70% reveal line (B-O-R-E), ending = last line."""
    lines = [ln.strip() for ln in lines if ln and ln.strip()]
    if not lines:
        return fingerprint(title=title, end_card=end_card, description=description)
    twist_at = max(0, min(len(lines) - 1, round(len(lines) * 0.7) - 1))
    return fingerprint(title=title, hook=lines[0], twist=lines[twist_at], ending=lines[-1],
                       end_card=end_card, description=description)


# Which fields of a draft are compared with which fields of a past story. Description/end_card
# are the fallback twist/ending for older videos whose narration lines were never saved.
_FIELD_PAIRS = (("title", "title"), ("hook", "hook"), ("hook", "title"), ("title", "hook"),
                ("twist", "twist"), ("twist", "description"), ("ending", "ending"),
                ("ending", "end_card"))


def check(draft: dict, history: list[dict], episodic: bool = False) -> tuple[float, dict | None, str]:
    """Highest field overlap between the draft and the previous stories.

    Returns (score, matched_story_or_None, field_pair). A score at/above the threshold means
    the draft repeats that story's hook, twist or ending and must change before rendering.
    """
    best_score, best_match, best_field = 0.0, None, ""
    for past in history:
        for mine, theirs in _FIELD_PAIRS:
            score = overlap(draft.get(mine, ""), past.get(theirs, ""))
            if score > best_score:
                best_score, best_match, best_field = score, past, f"{mine} vs {theirs}"
    return best_score, best_match, best_field


def threshold(episodic: bool = False) -> float:
    return EPISODIC_THRESHOLD if episodic else SIMILARITY_THRESHOLD


def _read_json(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return default


def _story_lines(stories_dir: Path, name: str) -> list[str]:
    """Narration lines from a committed blocky/stories/<name>.mjs, [] if it is not there."""
    if not name:
        return []
    path = stories_dir / f"{name}.mjs"
    if not path.exists():
        return []
    try:
        raw = _LINE_RE.findall(path.read_text(encoding="utf-8"))
        return [json.loads(f'"{r}"') for r in raw]
    except Exception:
        return []


def _clean_description(text: str) -> str:
    """Drop the channel boilerplate line and hashtags; keep the story-specific teaser."""
    keep = [ln.strip() for ln in (text or "").splitlines()
            if ln.strip() and not ln.strip().startswith("#") and "नई कहानी" not in ln]
    return " ".join(keep)


def recent_history(queue_dir: Path, done_file: Path, published_file: Path,
                   stories_dir: Path, n: int = HISTORY_SIZE) -> list[dict]:
    """Fingerprints of the previous n stories, oldest first, from already-committed history."""
    by_key: dict[str, dict] = {}

    def add(fp: dict, richness: int) -> None:
        key = re.sub(r"[^0-9a-z\u0900-\u097F]+", " ", fp["title"].lower()).strip()
        if not key:
            return
        old = by_key.get(key)
        if old is None or richness > old["_richness"]:
            by_key[key] = {**fp, "_richness": richness}
        elif fp["at"] > old["at"]:
            old["at"] = fp["at"]

    for entry in _read_json(published_file, []):          # title only: oldest fallback
        if isinstance(entry, dict):
            add(fingerprint(title=entry.get("title", ""), at=entry.get("uploaded_at", "")), 1)
    done = _read_json(done_file, {})
    if isinstance(done, dict):
        for entry in done.values():
            if isinstance(entry, dict):
                add(fingerprint(title=entry.get("title", ""), hook=entry.get("hook_line", ""),
                                twist=entry.get("twist_line", ""), ending=entry.get("ending_line", ""),
                                at=entry.get("at", "")), 2)
    if queue_dir.exists():
        for meta_file in queue_dir.glob("*/meta.json"):
            meta = _read_json(meta_file, {})
            if not isinstance(meta, dict) or meta.get("style") not in ("blocky", "story", "illustrated", "handmade"):
                continue
            lines = _story_lines(stories_dir, meta.get("story", ""))
            fp = fingerprint_from_lines(meta.get("title", ""), lines,
                                        end_card=meta.get("end_card", ""),
                                        description=_clean_description(meta.get("description", "")))
            # Exact lines saved by blocky.create (from 26 Dec 2026) beat parsing the .mjs.
            for field, key in (("hook", "hook_line"), ("twist", "twist_line"), ("ending", "ending_line")):
                if meta.get(key):
                    fp[field] = meta[key]
            fp["at"] = meta.get("created_at", "")
            add(fp, 3)

    history = sorted(by_key.values(), key=lambda fp: fp["at"])
    for fp in history:
        fp.pop("_richness", None)
    return history[-n:]


def prompt_block(history: list[dict], episodic: bool = False) -> str:
    """The do-not-repeat block fed to the writer, listing the previous stories' moving parts."""
    if not history:
        return ""
    rows = []
    for i, fp in enumerate(history, 1):
        parts = [f"title: {fp['title']}"]
        if fp["hook"]:
            parts.append(f"hook: {fp['hook']}")
        twist = fp["twist"] or fp["description"]
        if twist:
            parts.append(f"twist/conflict: {twist[:160]}")
        ending = fp["ending"] or fp["end_card"]
        if ending:
            parts.append(f"ending: {ending[:160]}")
        rows.append(f"{i}. " + " | ".join(parts))
    series = (" This is one part of a continuing series: same hero, power and setting are REQUIRED, "
              "but this part's hook wording, twist and cliffhanger ending must still differ from the "
              "parts listed above." if episodic else "")
    return f"""REPETITION CHECK (owner rule, 26 Dec 2026 — repeated stories risk demonetisation):
These are our previous {len(history)} stories. Before writing, compare your planned story against
EVERY one of them on three things: (1) the hook/premise, (2) the central conflict or twist
mechanism, (3) the ending/payoff. If ANY of the three is the same as, or clearly similar to, a
story below, change the premise, conflict or ending first — renaming the characters, object or
place does NOT make it a new story. A program re-checks your draft against this list after you
write it, and a repeat is sent back for a rewrite.{series}
Previous stories (oldest first):
{chr(10).join(rows)}"""
