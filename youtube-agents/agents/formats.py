"""Story formats: the story type rotates on a fixed schedule so no two videos in a row feel the same.

Left to itself the AI copies our most successful video ("इस शहर में… good deed → something glows") every time.
Every story video (3D story time and illustrated) takes the next format from this list; the choice is saved in
data/story_formats.json and on each video's meta.json (category) so the analytics can compare formats.
"""
from __future__ import annotations

from .common import DATA, QUEUE, read_json, write_json

STATE_FILE = DATA / "story_formats.json"

FORMATS = [
    {"key": "magic_rule", "name": "Magic-rule town",
     "brief": "An 'इस शहर में…' story with a NEW, strange rule that has a funny or painful side effect, not a "
              "reward for being good. Think: lying steals your voice, every promise appears written on your hand, "
              "anger makes you shrink, each complaint turns the sky grey. The hero breaks or exploits the rule and "
              "pays for it, then finds a clever way out. Show the consequence on screen in the first second, and "
              "name the action AND its result in the title, like our best titles: 'वादा तोड़ा तो परछाई भागी 😱', "
              "'हर झूठे वादे से रंग उड़ जाता है'.",
     "hooks": ["इस शहर का *अजीब* नियम 😱", "यहाँ *झूठ* बोला तो… 🤐"], "magic": True},
    {"key": "comedy", "name": "Family comedy",
     "brief": "Everyday Indian family comedy that escalates: result day, relatives at a wedding, mummy's chappal, "
              "a cricket match in the gali, the WiFi going off. Each line makes it worse and funnier, and it ends "
              "on a punchline twist. Warm, never insulting. No magic.",
     "hooks": ["मम्मी को *पता* चल गया 😂", "शादी में *गड़बड़* हो गई 🤣"], "magic": False},
    {"key": "mystery", "name": "Whodunit mystery",
     "brief": "A small mystery: something precious vanishes (grandma's bangle, the school trophy, the last laddoo). "
              "Three suspects and 2-3 clues the viewer can spot. A turn in the middle, then a surprising but fair "
              "reveal. End by asking whether viewers guessed it. No magic.",
     "hooks": ["*कौन* था चोर? 🤔", "सबूत *सामने* था 🔍"], "magic": False},
    {"key": "sacrifice", "name": "Silent sacrifice",
     "brief": "Someone quietly sacrifices for a loved one (a father skipping meals, a sister selling her cycle, a "
              "grandmother hiding her illness). The hero misunderstands at first; the truth is revealed in the "
              "last lines and hits hard. No magic.",
     "hooks": ["पापा *झूठ* क्यों बोलते थे? 🥺", "आखिर में *रो* दोगे 🥺"], "magic": False},
    {"key": "spooky", "name": "Spooky with a safe twist",
     "brief": "A spooky suspense story (noises at midnight, a 'haunted' house, footsteps in the empty school), "
              "building real tension. The twist is safe and surprising: a lonely old man, a lost puppy, a hidden "
              "surprise party. No gore, no real ghosts at the end.",
     "hooks": ["रात *12* बजे की आवाज़ 👻", "उस घर में *कोई* था… 😨"], "magic": False},
    {"key": "clever", "name": "Clever trick",
     "brief": "A clever hero (a kid, a chaiwala, a grandmother) outsmarts a greedy shopkeeper, a cheat or a bully "
              "with a smart trick the viewer doesn't see coming, in the witty style of classic Indian folk tales "
              "but completely original. The trick is explained in the last lines. No magic.",
     "hooks": ["एक *चाल* और सब पलट गया 😏", "लालची दुकानदार *फँस* गया 😂"], "magic": False},
    {"key": "karma", "name": "Instant karma",
     "brief": "A rude, greedy or arrogant person mistreats someone kind, and within the story gets a perfectly "
              "fitting, satisfying payback (no violence). The payback is a twist that connects to the first scene.",
     "hooks": ["*घमंड* का अंजाम 😮", "उसे *उसी* दिन जवाब मिला 😳"], "magic": False},
    {"key": "riddle", "name": "Riddle story",
     "brief": "The first line challenges viewers with a puzzle hidden in a short story ('90% लोग इसका जवाब नहीं दे "
              "पाते'). The story gives the clues, the hero thinks it through, and the last line reveals the clever "
              "answer, then asks viewers if they got it.",
     "hooks": ["*90%* लोग फेल 🤯", "क्या आप *सुलझा* पाओगे? 🧠"], "magic": False},
    {"key": "what_if", "name": "What-if fantasy",
     "brief": "'अगर एक दिन के लिए…' The hero gets one strange wish or power for a day (invisible, everyone's "
              "thoughts audible, time stops at 5 pm). It starts fun, then goes wrong, and ends with a twist and a "
              "real-life lesson.",
     "hooks": ["अगर एक दिन *गायब* हो जाओ… 🫥", "*वक्त* रुक गया… ⏳"], "magic": True},
    {"key": "underdog", "name": "Underdog win",
     "brief": "The weakest or most mocked person (the slowest runner, the shy girl, the boy with a broken bat) "
              "faces a big competition. A setback in the middle, then a surprising win that comes from kindness or "
              "cleverness, not luck. No magic.",
     "hooks": ["सबने *मज़ाक* उड़ाया… 😢", "आखिरी *गेंद* पर… 🏏"], "magic": False},
    {"key": "dilemma", "name": "What would you do?",
     "brief": "The hero faces a hard moral choice (a found wallet when the family needs money, telling on a best "
              "friend, the last seat on the bus). Show both sides fast, the choice, and a surprising consequence. "
              "End by asking viewers what they would have done. No magic.",
     "hooks": ["आप *होते* तो क्या करते? 🤔", "*सही* या गलत? 😶"], "magic": False},
    {"key": "plot_twist", "name": "Plot twist",
     "brief": "Everything seems to be one story (a thief, a villain, a sad goodbye), and the final line flips its "
              "meaning completely so viewers want to rewatch it ('और तब पता चला कि…'). Plant small hints early.",
     "hooks": ["आखिरी *लाइन* सब बदल देगी 😳", "*सच* कुछ और था… 🤯"], "magic": False},
]

BY_KEY = {f["key"]: f for f in FORMATS}

# Rotation order. Our Reels' numbers (Dec 2-5, 12 Reels, see data/retention.md): the 8 "In this town <rule>" stories averaged
# 1,084 views and the 4 other stories 447; the two whose rule has a bad consequence ("झूठे वादे से रंग उड़ जाता है",
# "वादा तोड़ा तो परछाई भागी") averaged 1,361 (a small sample). The six "be good -> something glows" stories fell from 1,575
# (first three) to 409 (the three on Dec 5), so the rule must be NEW each time. The magic-rule format (written as a new
# rule with a side effect, never "be good -> glow") therefore comes every third story, and the other formats fill the
# gaps, so no two neighbours feel alike.
ROTATION = ["magic_rule", "comedy", "sacrifice", "magic_rule", "mystery", "underdog", "magic_rule", "spooky", "karma",
            "magic_rule", "clever", "riddle", "magic_rule", "what_if", "dilemma", "magic_rule", "plot_twist"]


# ---------------------------------------------------------------------------------------------------------------
# The Dopamine Loop: every story is built from loops of Stakes -> Big Question -> Head Fake -> Rehook, and a good
# story CASCADES them (the rehook of one loop is the stakes of the next), so there is never a calm moment to swipe.
# On top of that base, each video tests ONE bolder structure (a "loop experiment"). The variant rotates on its own
# schedule (5 variants vs 17 formats, so every format meets every variant), is saved on meta.json as "loop" and
# shown next to the format in the analytics, so the weekly growth review can keep the winners and replace the
# losers with new, riskier ideas. Never settle on a safe default: there is always one experiment running.
# ---------------------------------------------------------------------------------------------------------------
LOOP_RULES = """THE DOPAMINE LOOP (how every line must earn the next one):
1. STAKES: a character the viewer feels for, something they can lose, and a clock or an audience. In line 1.
2. BIG QUESTION: a juicy, specific question pops into the viewer's head ("will mom find out?", "who ate it?").
   Never answer it in the same line that raises it.
3. HEAD FAKE: lead them to assume A, then reveal B. B must be surprising but fair: in hindsight the clues were there.
4. REHOOK: the instant a question is answered, deal the next one in the SAME line or the very next ("...but then
   the doorbell rang."). Never let a line end with everything settled.
CASCADE IT: a ~8-line story holds 2-3 loops. Rough line map: L1 stakes + question 1 | L2-3 push the wrong
assumption | L3-4 head fake 1 + rehook (question 2, bigger) | L5-6 head fake 2 | L7 the biggest reveal / payoff |
L8 the final rehook: a last twist, an open question or a sting that makes people replay, comment or send.
Ban every line that only describes, explains or recaps. Each line must raise, twist or rehook.
Use words that open loops: "पर", "तभी", "किसी को नहीं पता था", "असली बात तो ये थी", "और फिर…"."""

LOOP_VARIANTS = [
    {"key": "cascade",
     "rule": "Three tight loops, each head fake bigger than the last; the third reveal flips how we see line 1."},
    {"key": "cold_open",
     "rule": "Open on the most shocking moment of the story (the climax frozen mid-action), then jump back "
             "(\"सुबह तक सब ठीक था…\") and race forward. Viewers stay to learn how we got there; the ending must "
             "add one detail that line 1 hid."},
    {"key": "false_ending",
     "rule": "The story seems to resolve at line 5-6 with a satisfying answer. Then one line breaks it "
             "(\"पर असली कहानी तो अब शुरू हुई…\") and the real, bigger twist lands in the last two lines."},
    {"key": "promise",
     "rule": "Line 1 makes an explicit payoff promise the viewer can count down to (\"तीसरी बार जो हुआ, उसने सब बदल "
             "दिया\", \"आखिरी लाइन सुनकर चौंक जाओगे\"), then delivers beats one, two and a much bigger three."},
    {"key": "open_end",
     "rule": "Keep the main question alive until the very last word: the final line reveals it AND opens a new "
             "question that is not answered (a cliffhanger or a 'part 2?' sting), so people replay and comment."},
]
LOOP_BY_KEY = {v["key"]: v for v in LOOP_VARIANTS}


def next_format() -> dict:
    """The next story format in the rotation (shared by every story video so neighbours differ), with this video's
    loop experiment attached as fmt["loop"]."""
    state = read_json(STATE_FILE, {"next": 0, "history": []})
    fmt = dict(BY_KEY[ROTATION[state["next"] % len(ROTATION)]])
    state["next"] = (state["next"] + 1) % len(ROTATION)
    li = state.get("loop_next", 0)
    fmt["loop"] = LOOP_VARIANTS[li % len(LOOP_VARIANTS)]["key"]
    state["loop_next"] = (li + 1) % len(LOOP_VARIANTS)
    state["history"] = (state.get("history", []) + [fmt["key"]])[-30:]
    state["loop_history"] = (state.get("loop_history", []) + [fmt["loop"]])[-30:]
    write_json(STATE_FILE, state)
    return fmt


def loop_block(loop_key: str | None) -> str:
    """The Dopamine Loop rules plus this video's loop experiment (if any)."""
    v = LOOP_BY_KEY.get(loop_key or "")
    return LOOP_RULES + (f"\n\nLOOP EXPERIMENT FOR THIS VIDEO ({v['key']}), take the risk, do not play it safe:\n{v['rule']}"
                         if v else "")


def recent_stories(n: int = 12) -> list[str]:
    """Titles (with their format) of the latest story videos, newest last."""
    metas = [read_json(f, {}) for f in QUEUE.glob("*/meta.json")]
    metas = [m for m in metas if m.get("style") in ("blocky", "story", "illustrated", "handmade")]
    metas.sort(key=lambda m: m.get("created_at", ""))
    return [f"{m.get('title', '').split('|')[0].strip()} [{m.get('category', '?')}"
            + (f" · loop:{m['loop']}" if m.get("loop") else "") + "]" for m in metas[-n:]]


def prompt_block(fmt: dict) -> str:
    recent = recent_stories()
    rec = "\n".join(f"- {t}" for t in recent) or "- none"
    magic = ("Magic is allowed in this format, but make it a fresh idea." if fmt["magic"] else
             "NO magic, glowing, sparkles or supernatural powers in this format: the story works through people, "
             "emotions and cleverness.")
    return f"""STORY FORMAT FOR THIS VIDEO (must follow): {fmt['name']}
{fmt['brief']}
{magic}
Hook-title ideas in this format's spirit (write your own, don't copy): {' | '.join(fmt['hooks'])}

{loop_block(fmt.get('loop'))}

VARIETY: our last story videos are below. Do NOT reuse their idea, moral, magic, setting or title pattern, and
only start the title with "इस शहर में" if the format is the magic-rule town. Avoid the words चमक / जादू unless the
format needs magic.
{rec}"""
