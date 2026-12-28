"""Story formats: the story type rotates on a fixed schedule so no two videos in a row feel the same.

Left to itself the AI copies our most successful video ("इस शहर में… good deed → something glows") every time.
Every story video (3D story time and illustrated) takes the next format from this list; the choice is saved in
data/story_formats.json and on each video's meta.json (category) so the analytics can compare formats.
"""
from __future__ import annotations

from datetime import datetime
from statistics import mean, median
from zoneinfo import ZoneInfo

from pydantic import BaseModel

from .common import DATA, QUEUE, log, read_json, write_json

STATE_FILE = DATA / "story_formats.json"
VARIANTS_FILE = DATA / "loop_variants.json"   # written by review_loops(); overrides LOOP_VARIANTS when present
MIN_REELS = 3          # a variant is judged only after this many Reels with numbers
MIN_VIEWS = 30         # Reels with fewer views are too new to count
LIKES_TO_VIEWS = 30    # rough views per like, used only when Instagram gives no views (no insights permission)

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
# Dec 13 update: magic-rule stories then fell below 150 views, and research of the top Hindi story Shorts
# (data/reports/niche-research-2026-12-13.md) found the winners are family suspicion / whodunit, light bhoot nights,
# kids' clever ideas, family comedy and emotional family stories. Growth review the same day: magic-rule was still our
# best format while the account was healthy (Dec 2-5: ~1,090 views per Reel), so it stays once per round as a control.
ROTATION = ["mystery", "spooky", "clever", "comedy", "magic_rule", "sacrifice", "mystery", "underdog", "spooky",
            "plot_twist", "comedy", "clever", "karma"]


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
B-O-R-E TIMING: build curiosity in L1, keep the main loop open, reveal slowly with clues/head fakes only -
the full answer must not land before ~70% (about L6 of 8); end strong with payoff + comment/follow sting.
TRAP RE-HOOK + PUSH: re-hook about every 3 lines / 15-20s with a NEW question, twist or clue (L3-4, L6-7) that
changes what the viewer waits for; right after the payoff, push to the specific next part/tomorrow story by name.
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



# ---------------------------------------------------------------------------------------------------------------
# Structural variation axes (Dec 20 audit vs YouTube inauthentic-content guidance): format + loop rotation alone
# still leaves every video with the same narrator stance, opening shape and moral payoff, which is exactly what
# "templated / mass-produced" reviews look at. Three more axes rotate on coprime-ish steps so neighbours differ
# in HOW the story is told, not only what it is about. The magical-rule format itself is unchanged.
VOICES = [
    "third-person narrator, warm and quick (our usual voice)",
    "मम्मी tells it herself in first person, as if it happened in her house",
    "दादाजी narrates it as an old memory, with one detail only he would remember",
    "mostly dialogue between two characters; the narrator only bridges the jumps",
    "the hero narrates in first person and admits the mistake early",
    "told as the family's dinner-table retelling, with interruptions and corrections",
]
OPENINGS = [
    "open on the consequence already happening, explain the cause after",
    "open on a line of dialogue mid-argument, no introduction",
    "open on a small everyday object that turns out to matter (a tiffin, a key, a kite string)",
    "open with a countdown or deadline the hero cannot miss",
    "open on the wrong person being blamed, then rewind one day",
    "open on a sound or announcement everyone in the gali hears",
    "open in the middle of a celebration that is about to go wrong",
]
PAYOFFS = [
    "the payoff is a clever workaround, not a moral speech",
    "the payoff is someone quietly forgiving, shown not said",
    "the payoff flips who was right all along",
    "the payoff is a small sacrifice nobody notices except the viewer",
    "the payoff is comic: the rule backfires on the person who exploited it",
    "the payoff leaves one warm unanswered question for the comments",
    "the payoff repeats line 1 with its meaning changed",
]

# Uttarayan batch (queued Dec 20): one magical-rule Sharma-family story on the first story slot of each date in
# the run-up to 14 Jan 2027, inside the existing 4-a-day slots (no extra volume). Each angle is used once;
# state["seasonal_used"] remembers which dates already ran so retries do not repeat a festival story.
UTTARAYAN_2027 = {
    "2027-01-08": "इस शहर में उत्तरायण से पहले छत पर झूठ बोलो तो तुम्हारी पतंग खुद कट जाती है — गोलू पड़ोसी से "
                  "झूठ बोलकर सबसे ऊँची पतंग उड़ाना चाहता है, और हर झूठ पर मांझा ढीला पड़ता जाता है।",
    "2027-01-09": "इस शहर में उंधियू छुपाकर खाने वाले के पेट से ढोल बजने लगता है — पापा रसोई से छुपकर खाते हैं "
                  "और पूरी छत को पता चल जाता है; शर्मा परिवार को मेहमानों के सामने सच संभालना पड़ता है।",
    "2027-01-10": "इस शहर में गुस्सा करने पर जलेबी सीधी हो जाती है और मिठास चली जाती है — मम्मी की जलेबियाँ "
                  "पड़ोस की छत तक जाती हैं, इसलिए पूरे परिवार को एक दिन गुस्सा रोके रखना पड़ता है।",
    "2027-01-11": "इस शहर में किसी की पतंग काटकर हँसने वाले की अपनी पतंग उसी आवाज़ में जवाब देती है — मोंटी की "
                  "हँसी पूरी वडोदरा की छतों पर गूँजती है और गोलू को उसे बचाना पड़ता है।",
    "2027-01-12": "इस शहर में दादाजी की पुरानी पतंग सिर्फ़ वादा निभाने वाले के हाथ में उड़ती है — गोलू ने छोटी "
                  "बहन से वादा किया था; पतंग तब तक नहीं उठती जब तक वह वादा पूरा नहीं करता।",
    "2027-01-13": "उत्तरायण की पूर्व-संध्या पर इस शहर में जो कल का वादा आज तोड़ता है, उसका मांझा खुद उलझ जाता "
                  "है — शर्मा परिवार की छत, तिल के लड्डू और कल की तैयारी के बीच एक वादा सबको जोड़ देता है।",
}



# Hindi episodic series (owner approved 22 Dec 2026 after the English Episode 1 test: 113 views, 6 s average
# watch, 53.3% skip, 96.5% India audience; same-day Hindi reels reached 153 views / 10 s / 34% skip).
# One of the two daily story slots is a Hindi cliffhanger episode (35-50 s); since 25 Dec 2026 the other is a
# winner-pattern magical-rule story (old rotating Sharma formats retired at the owner's request).
# Continuity without parsing generated scripts: each arc has a fixed bible + 10 part beats below; state
# remembers the next part number, and the writer gets the bible, the previous beat and this part's beat.
# Uttarayan seasonal stories (8-13 Jan) take precedence and do not consume an episode part.
HINDI_SERIES = [
    {"title": "गूँज सुनने वाला आरव",
     "bible": "आरव, 18, शक्ति अकादमी का सबसे कमज़ोर छात्र। सबको S/A-रैंक आग, छाया और रोशनी की शक्ति मिली; "
              "आरव को F-रैंक मिली — पुरानी जगहों और चीज़ों में फँसी गूँज (आवाज़ें) सुनने की शक्ति, जिस पर सब हँसते हैं। "
              "उसका बड़ा भाई 10 साल पहले गायब हुआ था; घर पर छोटी बहन है जिसके लिए वह यह सब सहता है। "
              "रैंक/शक्ति कार्ड लाइन में बोलो, जैसे 'F-रैंक: गूँज सुनने की शक्ति'। असली नाम/कहानी ही, कोई गेम नाम नहीं।",
     "beats": [
        "रैंक समारोह में आरव की F-रैंक पर पूरी अकादमी हँसती है; रात को बंद पुरानी हवेली साफ़ करने भेजा जाता है, "
        "सैकड़ों गूँज उसका नाम पुकारती हैं और एक आवाज़ गायब भाई की है: 'मैं मरा नहीं हूँ।' वहीं कट।",
        "आरव हवेली में भाई की गूँज के पीछे जाता है; गूँज उसे एक छुपा दरवाज़ा दिखाती है, पर दरवाज़े के पीछे से "
        "किसी के कदमों की आवाज़ आती है — कोई ज़िंदा इंसान अंदर है। वहीं कट।",
        "छुपे कमरे में भाई की पुरानी वर्दी और एक अधूरा पत्र मिलता है; पत्र की आखिरी लाइन: 'अकादमी के सबसे "
        "बड़े गुरु पर भरोसा मत करना।' तभी गुरु की आवाज़ पीछे से आती है। वहीं कट।",
        "गुरु आरव को चेतावनी देकर छोड़ देता है; अगले दिन सार्वजनिक परीक्षा में आरव गूँज सुनकर छुपा ख़तरा "
        "पहले बता देता है और पहली बार सब चुप हो जाते हैं, पर स्क्रीन पर उसका रैंक खुद बदलने लगता है। वहीं कट।",
        "रैंक कार्ड F से E होता है; ईर्ष्या में साथी छात्र आरव को पुराने कुएँ के पास फँसाते हैं, कुएँ की गूँज "
        "10 साल पुरानी उस रात की आवाज़ सुनाती है जब भाई गायब हुआ था — और एक नाम साफ़ सुनाई देता है। वहीं कट।",
        "वह नाम अकादमी के सबसे सम्मानित छात्र का है; आरव सबके सामने चुनौती देता है, मुकाबले में गूँज उसकी "
        "हर चाल पहले बता देती है, वह जीतता है — पर हारने वाला फुसफुसाता है: 'तुम्हारा भाई अभी भी नीचे है।' वहीं कट।",
        "आरव अकादमी के नीचे के तहख़ाने में उतरता है; हर दीवार से अलग-अलग सालों की गूँज आती है और सबसे गहरी "
        "गूँज आज की है — भाई की साँसों की आवाज़। तभी पीछे दरवाज़ा बंद हो जाता है। वहीं कट।",
        "बंद तहख़ाने में आरव गूँजों को जोड़कर भाई तक पहुँचता है; भाई ज़िंदा है पर कहता है 'मुझे निकालने से "
        "पहले सच जान लो' और अकादमी की नींव के नीचे सोई शक्ति की ओर इशारा करता है। वहीं कट।",
        "भाई बताता है कि अकादमी हर साल सबसे कमज़ोर छात्र की शक्ति उस सोई शक्ति को देती है; इस साल नाम आरव का "
        "है। ऊपर समारोह की घंटी बजती है — आरव को सबके सामने बुलाया जा रहा है। वहीं कट।",
        "समारोह में आरव गूँजों को सबके सामने सुनवा देता है, सच बाहर आता है, भाई आज़ाद होता है; पर सोई शक्ति "
        "जागकर आरव का नाम पुकारती है और उसका रैंक कार्ड काला पड़ जाता है। सीज़न वहीं कट।",
     ]},
    {"title": "परछाई बुलाने वाला कबीर",
     "bible": "कबीर, 16, गाँव की शक्ति-परीक्षा में सबके सामने सबसे बेकार समझी जाने वाली शक्ति चुनता है — "
              "परछाई बुलाना। सब हँसते हैं, पर उसकी परछाई से एक छोटी लोमड़ी जैसी परछाई निकलती है जो दूसरों की "
              "छुपी बातें सूँघ लेती है। रैंक/शक्ति कार्ड लाइन में बोलो। असली नाम/कहानी ही, कोई गेम नाम नहीं।",
     "beats": [
        "शक्ति चुनने के दिन कबीर परछाई बुलाना चुनता है, पूरा गाँव हँसता है; रात को उसकी परछाई खुद चलकर "
        "उसे कुएँ के पास ले जाती है जहाँ कोई रो रहा है — पर वहाँ कोई नहीं है। वहीं कट।",
        "परछाई-लोमड़ी पहली बार दिखती है और सरपंच के घर की छुपी बात सूँघ लाती है; कबीर सच बोलने ही वाला है "
        "कि सरपंच का बेटा उसे धमकाता है। वहीं कट।",
        "कबीर सार्वजनिक पंचायत में परछाई से सच उगलवाता है, पहली जीत मिलती है; पर लोमड़ी की आँखें लाल हो "
        "जाती हैं और वह कबीर की ही परछाई खाने लगती है। वहीं कट।",
        "कबीर की परछाई छोटी होती जा रही है; बूढ़ी दादी बताती है कि परछाई-शक्ति की कीमत होती है — हर सच के "
        "बदले एक याद। कबीर को माँ का चेहरा याद आना बंद हो जाता है। वहीं कट।",
        "गाँव में बच्चे गायब होने लगते हैं; लोमड़ी गंध पकड़ती है और कबीर को जंगल के उस पेड़ तक ले जाती है "
        "जिस पर बच्चों के नाम खुदे हैं — आखिरी नाम कबीर का है। वहीं कट।",
        "पेड़ के नीचे छुपा कमरा मिलता है, बच्चे ज़िंदा हैं; उन्हें निकालते ही गाँव वाले कबीर को हीरो मानते हैं, "
        "पर कमरे की दीवार पर कबीर की तस्वीर पहले से लगी है, बूढ़े कबीर की। वहीं कट।",
        "बूढ़े कबीर की तस्वीर के नीचे लिखा है 'परछाई कभी झूठ नहीं बोलती, पर कीमत ज़रूर लेती है'; लोमड़ी अब "
        "कबीर की आवाज़ में बोलने लगती है। वहीं कट।",
        "लोमड़ी गाँव वालों को कबीर के ख़िलाफ़ भड़काती है; कबीर को अपनी ही परछाई से सार्वजनिक मुकाबला करना "
        "पड़ता है और वह हारने लगता है। वहीं कट।",
        "हारते कबीर को समझ आता है कि लोमड़ी उसकी डरी हुई यादों से ताकत लेती है; वह सबसे दर्दनाक याद खुद "
        "सबके सामने बोल देता है, लोमड़ी छोटी पड़ जाती है — पर आखिरी याद माँ की है। वहीं कट।",
        "कबीर माँ की याद छोड़ने के बजाय लोमड़ी को दोस्त बना लेता है, परछाई लौट आती है; उसी रात गाँव के "
        "बाहर सैकड़ों परछाइयाँ खड़ी दिखती हैं, सब कबीर की ओर देख रही हैं। सीज़न वहीं कट।",
     ]},
    {"title": "दस सेकंड वाला छोटू",
     "bible": "छोटू, 14, शर्मा परिवार का सबसे छोटा; स्कूल की शक्ति-परीक्षा में उसे सबसे छोटी शक्ति मिलती है — "
              "समय को सिर्फ़ 10 सेकंड पीछे करना। सब मज़ाक उड़ाते हैं, पर 10 सेकंड सही जगह पर सब बदल देते हैं। "
              "रैंक/शक्ति कार्ड लाइन में बोलो। असली नाम/कहानी ही, कोई गेम नाम नहीं।",
     "beats": [
        "परीक्षा में छोटू की 10-सेकंड शक्ति पर पूरी क्लास हँसती है; घर लौटते ही वह देखता है कि दादाजी गिरने "
        "वाले हैं — 10 सेकंड पीछे, दादाजी बच जाते हैं, पर दादाजी कहते हैं 'तूने भी देखा?' वहीं कट।",
        "दादाजी बताते हैं कि जवानी में उनके पास भी यही शक्ति थी और एक बार उन्होंने गलत 10 सेकंड बदले थे; "
        "उसी रात घर की घड़ी उल्टी चलने लगती है। वहीं कट।",
        "स्कूल की दौड़ में छोटू 10 सेकंड से जीतता है, सब हैरान; पर हर इस्तेमाल पर उसकी उम्र का एक दिन घटता "
        "है — आईने में वह एक दिन छोटा दिखता है। वहीं कट।",
        "मम्मी का पर्स चोरी होता है; छोटू 10-10 सेकंड जोड़कर चोर तक पहुँचता है, पर्स मिलता है, पर चोर उसका "
        "नाम पहले से जानता है। वहीं कट।",
        "चोर बताता है कि शहर में कोई 10-सेकंड वालों को ढूँढ रहा है; उसी शाम छोटू के कमरे में एक नोट मिलता "
        "है: 'कल 4 बजे, पुरानी घड़ी वाली दुकान। अकेले आना।' वहीं कट।",
        "दुकान पर बूढ़ा घड़ीसाज़ मिलता है जो छोटू की शक्ति को 1 मिनट तक बढ़ा सकता है, कीमत: एक याद; छोटू "
        "मानने ही वाला है कि दादाजी की आवाज़ आती है 'रुक जा!' वहीं कट।",
        "दादाजी और घड़ीसाज़ का पुराना हिसाब सामने आता है; छोटू को चुनना है — दादाजी की छुपी गलती सुधारे या "
        "अपनी शक्ति बचाए। घड़ी की सुई रुक जाती है। वहीं कट।",
        "छोटू दादाजी की गलती वाले दिन के 10 सेकंड बदल देता है; वर्तमान में सब ठीक लगता है, पर घर में एक "
        "नया सदस्य बैठा है जिसे कोई पहचानता नहीं — सिवाय छोटू के। वहीं कट।",
        "नया सदस्य छोटू का बड़ा भाई है जो पहले था ही नहीं; परिवार खुश है, पर घड़ीसाज़ कहता है 'समय अपना "
        "हिसाब ज़रूर लेता है' और छोटू की शक्ति 5 सेकंड रह जाती है। वहीं कट।",
        "शहर की बड़ी घड़ी गिरने वाली है, छोटू के पास सिर्फ़ 5 सेकंड हैं; वह सबको बचाता है, शक्ति चली जाती "
        "है — पर आखिरी फ्रेम में घड़ी की सुई एक सेकंड पीछे जाती है। सीज़न वहीं कट।",
     ]},
]


def _hindi_episode(state: dict) -> dict:
    """Next Hindi cliffhanger episode (alternates with normal stories; see next_format)."""
    part = int(state.get("hindi_series_part", 1))
    arc = HINDI_SERIES[((part - 1) // 10) % len(HINDI_SERIES)]
    beat_i = (part - 1) % 10
    prev = arc["beats"][beat_i - 1] if beat_i else "यह पहला भाग है; हीरो और उसकी सबसे कमज़ोर शक्ति का परिचय इसी भाग में दो।"
    fmt = dict(BY_KEY["magic_rule"])
    fmt["key"] = "hindi_episodic"
    fmt["name"] = f"Hindi episodic series: {arc['title']} भाग {beat_i + 1}"
    fmt["hooks"] = ["सबने *मज़ाक* उड़ाया… 😱", "F-रैंक वाला *हीरो*? 🔥"]
    fmt["brief"] = (
        f"HINDI EPISODIC CLIFFHANGER — {arc['title']}, भाग {beat_i + 1} (owner approved 22 Dec 2026: English "
        "episode failed with our India audience, Hindi reels won; same cliffhanger structure, now Hindi and "
        "short). OVERRIDE the story-time brief above for this video: no Sharma family, magic/power is allowed, "
        "this is a continuing series. SERIES BIBLE (same hero, same power, every part): " + arc["bible"] +
        f" PREVIOUS PART ended here (continue from it, do not repeat it): {prev} "
        f"THIS PART must tell exactly this beat, in your own words: {arc['beats'][beat_i]} "
        "RULES: Hindi in Devanagari, first-person hero narration. LINE 1 = humiliation or consequence already "
        "happening in the first 3 seconds (everyone laughing, the rank card, the voice calling) — no intro, no "
        "scene-setting. One small public payoff or reveal in the middle so viewers feel progress, then end "
        "EXACTLY on the cliffhanger in the beat: no resolution, no moral. Final spoken line = one short "
        "comment question about this part's choice/danger + follow tease for the next part, e.g. "
        f"'आरव अंदर जाए या भागे? भाग {beat_i + 2} के लिए Follow करो!' (vary the wording, name this hero). "
        "Continuity exception to the variety rule below: same hero/power/setting as previous parts is required; "
        "only the beat is new."
    )
    fmt["episodic"] = True
    fmt["series_part"] = beat_i + 1
    fmt["loop"] = "open_end"
    fmt["voice"] = "the hero narrates in first person and admits the mistake early"
    fmt["opening"] = "open on the consequence already happening, explain the cause after"
    fmt["payoff"] = "the payoff leaves one warm unanswered question for the comments"
    state["hindi_series_part"] = part + 1
    return fmt


# English fantasy part series TEST (owner approved 28 Dec 2026, 1 extra video/day, slot 2).
# Genre mechanics only from viral English fantasy part series (mocked weakest hero, secret power,
# arena payoff, FOLLOW FOR PART N cliffhanger); story, hero, power and beats below are original.
# Separate state keys (english_fantasy_part) so the Hindi rotation/episodic toggle is never touched.
ENGLISH_FANTASY = {
    "title": "The Emberless Heir",
    "bible": "Ren, 16, lives in a kingdom where every teenager bonds a flame beast at the Choosing: "
             "dragons, phoenixes, lava lions. Ren bonds a tiny ash fox with no flame at all, and the "
             "whole arena laughs and calls him Emberless. Secret: the fox does not make fire, it eats "
             "cursed fire and shows Ren the last memory burned into it. His older sister vanished at "
             "her Choosing three years ago. Say the rank/power card line out loud, e.g. 'Rank F: "
             "Ash Fox, no flame'. Original names/story only, no game names or real characters.",
    "beats": [
        "Choosing day: every teen bonds a blazing beast, Ren gets a tiny ash fox and the arena roars "
        "with laughter; that night the fox eats the cursed blue flame on his sister's old door and "
        "shows him her last memory: she was not taken, she walked into the fire smiling. Cut there.",
        "Ren follows the memory to the ash pits outside the city; the fox eats a cursed flame trap "
        "and grows a second tail, then a city guard sees it and whispers the forbidden name: "
        "'Ash Eater.' Cut there.",
        "The guard drags Ren to the Ember Court; the judges order the fox destroyed at sunrise, but "
        "the fox eats the court's truth flame and shows everyone a memory the head judge burned "
        "years ago. Cut there.",
        "Arena trial: Ren must survive one minute against the champion's lava lion or lose the fox; "
        "the fox eats the lion's cursed collar flame, the lion kneels to Ren, and the crowd goes "
        "silent. Cut there.",
        "The champion demands a rematch with no beasts, only blades; mid-fight Ren's own hands catch "
        "black fire for the first time, and the champion steps back and says: 'You are her brother.' "
        "Cut there.",
        "The champion reveals Ren's sister is alive inside the Cursed Volcano, feeding it her flame "
        "to keep the city safe; the volcano erupts early and a river of blue fire heads for the "
        "arena. Cut there.",
        "Ren and the ash fox stand alone before the blue fire river while every dragon flees; the "
        "fox opens its mouth, swallows the whole river, grows nine tails, and a girl's voice from "
        "inside the flames says: 'Ren, do not let me out.' Season cut there.",
    ],
}


def _english_episode(state: dict) -> dict:
    """Next English fantasy part (slot 2 only; Hindi state keys untouched)."""
    part = int(state.get("english_fantasy_part", 1))
    arc = ENGLISH_FANTASY
    beat_i = (part - 1) % len(arc["beats"])
    prev = arc["beats"][beat_i - 1] if beat_i else "This is Part 1; introduce the hero and his mocked power in this part."
    fmt = dict(BY_KEY["magic_rule"])
    fmt["key"] = "english_fantasy"
    fmt["name"] = f"English fantasy series: {arc['title']} Part {part}"
    fmt["hooks"] = ["Everyone *laughed* at him… 😱", "His power had *no flame* 🔥"]
    fmt["brief"] = (
        f"ENGLISH FANTASY CLIFFHANGER — {arc['title']}, Part {part} (owner-approved 7-part test, "
        "28 Dec 2026: 1 extra English video/day for a global audience; Hindi slots unchanged). "
        "OVERRIDE the story-time brief above for this video: no Sharma family, no Hindi, magic/power "
        "is the point, this is a continuing series. SERIES BIBLE (same hero, same power, every part): "
        + arc["bible"] +
        f" PREVIOUS PART ended here (continue from it, do not repeat it): {prev} "
        f"THIS PART must tell exactly this beat, in your own words: {arc['beats'][beat_i]} "
        "RULES: simple spoken English, first-person hero narration. LINE 1 = 6-8 word hook, starts "
        "with 'They laughed…' / 'Wait…' / 'Look…' and ends with !, humiliation or danger already "
        "happening in the first 3 seconds — no intro, no scene-setting. One small public payoff or "
        "reveal in the middle so viewers feel progress, then end EXACTLY on the cliffhanger in the "
        "beat: no resolution, no moral. Final spoken line = one short comment question about this "
        f"part's choice/danger + follow tease, e.g. 'Should Ren run or fight? Follow for Part {part + 1}!' "
        "(vary the wording, name this hero). Continuity exception to the variety rule below: same "
        "hero/power/setting as previous parts is required; only the beat is new."
    )
    fmt["episodic"] = True
    fmt["english"] = True
    fmt["series_part"] = part
    fmt["loop"] = "open_end"
    fmt["voice"] = "the hero narrates in first person, fast and bright, admitting the shame early"
    fmt["opening"] = "open on the humiliation already happening, explain the cause after"
    fmt["payoff"] = "the payoff leaves one burning unanswered question for the comments"
    state["english_fantasy_part"] = part + 1
    return fmt


def next_english_fantasy(cfg: dict) -> dict | None:
    """Next English test part, or None when the test is off / its parts are done.

    Config: english_fantasy.enabled / test_parts (default 7). After the last test
    part the slot skips by itself until the owner raises test_parts or disables it.
    """
    ef = cfg.get("english_fantasy") or {}
    if not ef.get("enabled", True):
        return None
    state = read_json(STATE_FILE, {"next": 0, "history": []})
    part = int(state.get("english_fantasy_part", 1))
    if part > int(ef.get("test_parts", 7)):
        return None
    fmt = _english_episode(state)
    state["history"] = (state.get("history", []) + [fmt["key"]])[-30:]
    state["loop_history"] = (state.get("loop_history", []) + [fmt["loop"]])[-30:]
    write_json(STATE_FILE, state)
    return fmt


def _seasonal_today(state: dict) -> tuple[str, str] | None:
    today = datetime.now(ZoneInfo("Asia/Kolkata")).date().isoformat()
    angle = UTTARAYAN_2027.get(today)
    if angle and today not in state.get("seasonal_used", []):
        return today, angle
    return None


def active_variants() -> list[dict]:
    """The loop experiments now running: the self-reviewed list in data/loop_variants.json, else the built-in one."""
    data = read_json(VARIANTS_FILE, {})
    act = [v for v in data.get("active", []) if v.get("key") and v.get("rule")]
    return act if len(act) >= 2 else LOOP_VARIANTS


def _variant(key: str | None) -> dict | None:
    for v in active_variants() + read_json(VARIANTS_FILE, {}).get("retired", []) + LOOP_VARIANTS:
        if v.get("key") == key:
            return v
    return None


def next_format() -> dict:
    """The next story format in the rotation (shared by every story video so neighbours differ), with this video's
    loop experiment attached as fmt["loop"]."""
    state = read_json(STATE_FILE, {"next": 0, "history": []})
    seasonal = _seasonal_today(state)
    if not seasonal and state.get("episodic_next", True):
        # Hindi episodic slot: alternate episode / normal story across the 2 daily slots. Seasonal
        # (Uttarayan 8-13 Jan) stories take precedence above and leave this toggle untouched, so the
        # series pauses for that slot only and resumes with the next part, never skipping one.
        fmt = _hindi_episode(state)
        state["episodic_next"] = False
        state["history"] = (state.get("history", []) + [fmt["key"]])[-30:]
        state["loop_history"] = (state.get("loop_history", []) + [fmt["loop"]])[-30:]
        write_json(STATE_FILE, state)
        return fmt
    if seasonal:
        day, angle = seasonal
        fmt = dict(BY_KEY["magic_rule"])
        fmt["brief"] = ("UTTARAYAN SEASONAL STORY (festival is 14 January; this posts in the run-up). "
                        "Sharma family, Vadodara rooftop setting, Hindi, magical-rule format. "
                        f"Use exactly this premise, in your own words: {angle} "
                        "Kites, undhiyu, jalebi or til laddoo must be part of the action, not decoration.")
        fmt["seasonal"] = day
        state["seasonal_used"] = (state.get("seasonal_used", []) + [day])[-10:]
    else:
        # Second daily slot (owner, 25 Dec 2026): NO old-fashioned rotating Sharma stories.
        # Both slots are new style now: Hindi episodic cliffhanger alternates with a WINNER-PATTERN
        # magical-rule story, modelled on our best reels (kind words make you taller 2,533 views,
        # anger shrinks you 1,639, lying lights a bulb 1,574, broken promise shadow runs 1,547):
        # "इस शहर में <everyday action> तो <visible magical consequence>" with a bad/funny side
        # effect, never a plain moral speech. B-O-R-E/TRAP loop rules below still apply.
        fmt = dict(BY_KEY["magic_rule"])
        fmt["key"] = "winner_magic_rule"
        fmt["brief"] = (
            "WINNER-PATTERN MAGICAL-RULE STORY (owner approved 25 Dec 2026; old rotating Sharma "
            "formats are retired). Copy the SHAPE of our best reels, never their words: title and "
            "line 1 name an everyday action AND its visible magical consequence in this town "
            "(e.g. 'गुस्सा करते ही कद छोटा हो गया', 'झूठ छुपाते ही बत्ती जल जाती है'). The rule "
            "must be NEW, physical and funny/scary to watch, with a side effect the hero tries to "
            "hide or exploit; reveal the full rule only after ~70%; end with the biggest payoff, a "
            "story-specific one-word comment question and a follow tease naming tomorrow's rule. "
            + fmt.get("brief", ""))
        state["next"] = (state["next"] + 1) % len(ROTATION)
        state["episodic_next"] = True
    variants = active_variants()
    li = state.get("loop_next", 0)
    fmt["loop"] = variants[li % len(variants)]["key"]
    state["loop_next"] = (li + 1) % len(variants)
    # Structural axes step by different amounts so the same combination rarely repeats.
    vi = state.get("voice_next", 0); oi = state.get("opening_next", 0); pi = state.get("payoff_next", 0)
    fmt["voice"] = VOICES[vi % len(VOICES)]
    fmt["opening"] = OPENINGS[oi % len(OPENINGS)]
    fmt["payoff"] = PAYOFFS[pi % len(PAYOFFS)]
    state["voice_next"] = (vi + 1) % len(VOICES)
    state["opening_next"] = (oi + 2) % len(OPENINGS)
    state["payoff_next"] = (pi + 3) % len(PAYOFFS)
    state["history"] = (state.get("history", []) + [fmt["key"]])[-30:]
    state["loop_history"] = (state.get("loop_history", []) + [fmt["loop"]])[-30:]
    write_json(STATE_FILE, state)
    return fmt


def loop_block(loop_key: str | None) -> str:
    """The Dopamine Loop rules plus this video's loop experiment (if any)."""
    v = _variant(loop_key)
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

STRUCTURE FOR THIS VIDEO (must follow, this is what keeps stories from feeling templated):
- Voice: {fmt.get('voice', VOICES[0])}
- Opening: {fmt.get('opening', OPENINGS[0])}
- Payoff: {fmt.get('payoff', PAYOFFS[0])}
Do not fall back to the default shape (rule announced -> hero breaks it -> moral line) unless this structure
genuinely needs it; the same premise told the same way twice is a failed video even if the topic is new.

{loop_block(fmt.get('loop'))}

VARIETY: our last story videos are below. Do NOT reuse their idea, moral, magic, setting or title pattern, and
only start the title with "इस शहर में" if the format is the magic-rule town. Avoid the words चमक / जादू unless the
format needs magic.
{rec}"""


# --------------------------------------------------------------------------------------------- self-improvement
class NewVariant(BaseModel):
    key: str     # short snake_case name, new
    rule: str    # 1-3 sentences: the structure the writer must follow


def loop_scores() -> dict[str, dict]:
    """Per loop variant, from the Instagram numbers saved on each video's meta.json."""
    by: dict[str, list[dict]] = {}
    for f in QUEUE.glob("*/meta.json"):
        m = read_json(f, {})
        st = m.get("instagram_stats") or {}
        # Without the Instagram insights permission only likes and comments come back: estimate views from likes
        # (our Reels with both got about 1 like per 30 views) so the weekly review still works, roughly.
        views = st.get("views") or (st.get("likes") or 0) * LIKES_TO_VIEWS
        if not m.get("loop") or views < MIN_VIEWS:
            continue
        watch = (st.get("avg_watch_s") or 0) / m["duration_seconds"] if m.get("duration_seconds") else None
        acts = ((st.get("shares") or 0) + (st.get("saves") or 0) + (st.get("comments") or 0)) * 1000 / views
        by.setdefault(m["loop"], []).append({"views": views, "watch": watch, "acts": acts})
    out = {}
    for k, rows in by.items():
        w = [r["watch"] for r in rows if r["watch"] is not None]
        out[k] = {"reels": len(rows), "median_views": median(r["views"] for r in rows),
                  "watch_share": round(mean(w), 3) if w else 0.0, "acts_per_1000": round(mean(r["acts"] for r in rows), 1)}
    return out


def _ranked(scores: dict[str, dict]) -> list[str]:
    """Best first: sum of the variant's rank on views, share of the video watched, and sends+saves+comments."""
    keys = list(scores)
    total = {k: 0 for k in keys}
    for metric in ("median_views", "watch_share", "acts_per_1000"):
        for i, k in enumerate(sorted(keys, key=lambda k: -scores[k][metric])):
            total[k] += i
    return sorted(keys, key=lambda k: (total[k], -scores[k]["median_views"]))


def scores_table(scores: dict[str, dict] | None = None) -> str:
    scores = loop_scores() if scores is None else scores
    if not scores:
        return "- no story Reel with a loop experiment has numbers yet"
    return "\n".join(f"- loop:{k} | {s['reels']} Reels | median {s['median_views']:.0f} views | watched "
                     f"{s['watch_share'] * 100:.0f}% of the video on average | {s['acts_per_1000']} sends+saves+comments "
                     f"per 1,000 views" for k, s in ((k, scores[k]) for k in _ranked(scores)))


def review_loops(ask) -> str:
    """Weekly: retire the worst loop experiment and replace it with a new, riskier one written by the AI.
    `ask(prompt, schema)` returns a parsed NewVariant. Returns a Markdown note for the report."""
    scores = loop_scores()
    active = active_variants()
    judged = {k: s for k, s in scores.items() if s["reels"] >= MIN_REELS and k in {v["key"] for v in active}}
    if len(judged) < 3:
        return (f"Loop experiments: not enough data to change anything yet (need {MIN_REELS}+ Reels for at least 3 "
                f"variants).\n{scores_table(scores)}")
    order = _ranked(judged)
    best, loser = order[0], order[-1]
    data = read_json(VARIANTS_FILE, {})
    retired = data.get("retired", [])
    taken = {v["key"] for v in active + retired + LOOP_VARIANTS}
    prompt = f"""You improve the story structure of short vertical story videos (Hindi, 30-45 s, ~8 narrated lines).
Every story already follows this base:
{LOOP_RULES}

On top of it each video tests one structure ("loop experiment"). Results so far, best first:
{scores_table(judged)}

Running experiments: {'; '.join(f"{v['key']}: {v['rule']}" for v in active)}
Already retired (do not bring back): {', '.join(v['key'] for v in retired) or 'none'}

We are retiring "{loser}" (the weakest). The best is "{best}". Invent ONE new experiment that is bolder and
different from every one above (not a small tweak), that still fits 8 lines and a family audience, and that keeps
viewers to the last line. Ideas to beat: two timelines cross-cut, the narrator lies and we catch it, a clue in line 2
the viewer can solve, start with the answer and hide the question, reverse chronology. Give a new snake_case key
(not {', '.join(sorted(taken))}) and a rule of 1-3 sentences written as an instruction to the writer."""
    new = ask(prompt, NewVariant)
    key = "".join(c for c in new.key.lower().replace(" ", "_") if c.isalnum() or c == "_")[:30] or "experiment"
    while key in taken:
        key += "_2"
    retired_v = next(v for v in active if v["key"] == loser)
    active = [v for v in active if v["key"] != loser] + [{"key": key, "rule": new.rule.strip()}]
    write_json(VARIANTS_FILE, {"active": active, "retired": retired + [{**retired_v, "scores": judged[loser]}],
                               "best_so_far": best})
    log(f"Loop experiments: retired {loser}, added {key}.")
    return (f"Loop experiments: retired **{loser}** (weakest), kept the rest, best so far **{best}**. New experiment "
            f"**{key}**: {new.rule.strip()}\n{scores_table(scores)}")
