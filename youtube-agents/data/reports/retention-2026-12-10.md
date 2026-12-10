# Retention audit — 2026-12-10 (Instagram Reels, live insights)

Share of the video watched = average watch time / length.

| Reel | Format | Length | Views | Watched | Share |
|---|---|---|---|---|---|
| मम्मी को पता चल गया 😂 (Wi-Fi) | comedy | 27 s | 1,378 | 11.5 s | **43%** |
| ट्रॉफी किसने चुराई? 🤔 | mystery | 35 s | 155 | 6.7 s | 19% |
| आखिरी गेंद पर (broken bat) | underdog | 32 s | 78 | 7.1 s | 22% |
| बहाना बनाया तो चेहरा नीला पड़ा | magic rule | 37 s | 60 | 8.3 s | 22% |
| घमंड का करारा जवाब (chocolate) | karma | 37 s | 137 | 7.3 s | 20% |

Every bottom Reel loses people at about 7 s = line 2-3. That is the setup zone: they all spend lines 2-4 describing.

## Dopamine Loop audit (S stakes, Q question, F head fake, R rehook, — nothing)

**Wi-Fi comedy (the winner):** L1 red Wi-Fi light S+Q (every family knows it) · L2 papa "recharged yesterday" pushes A (network
problem) · L3 — · L4 mom smiles F-hint · L5 "nobody talked for two days" F (it was mom!) · L6 "make tea first" R · L7 — · L8 sting R.
One clean loop with a real head fake and a rehook after the reveal. Weak: L3 and L7 are filler.

**Trophy mystery:** L1 S+Q good. L2-L4 are three lines of clue lists (—, —, —): the swipe point at 6.7 s. L6 "then I showed" is a
reveal the viewer could not make; no head fake was planted (nobody suspected Liao wrongly first). Fix: L2 accuse Reena hard
(A), L4 one odd detail, L5 reveal B, L6 rehook "पर धागा किसने दिया?".

**Broken bat:** L1 describes, no question. Stakes arrive in L2. L3-L5 predictable (we all expect the six) = no head fake.
L6 is a moral. Fix: L1 "आखिरी गेंद, छह रन चाहिए, और मेरा बल्ला टूटा हुआ था।", then the head fake: he misses / the ball goes
behind, and the twist is how the broken bat wins.

**Excuse → blue face:** L1 a rule but nobody at stake. L2 describes. L5 papa's syrup is a good head fake, but L7 settles calmly and
L8 is a generic question. Fix: open on Rohan's face turning blue in front of papa, end on papa's own face turning blue.

**Chocolate karma:** the narrator said "बी1" (a cast id) four times. Fixed in code. Structure is OK (karma flip at L7) but L1-L3
are setup with no question.

## What changed
- Writers already follow the cascaded Dopamine Loop (formats.py, from today's videos on).
- Cast ids in narration are now replaced by names (blocky.py `spoken_names`), and the prompt forbids them.
- The analyst can no longer write lessons that push back to "good deed -> glow" (owner decision).
