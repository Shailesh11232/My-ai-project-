---
name: yt-retention
description: Improve audience retention: find where viewers drop off and fix hooks, pacing and payoffs. Use when the user asks why people stop watching or how to keep viewers longer.
---

# yt-retention

## Project context (read first)
- Channel settings: `youtube-agents/config/channel.yaml` (niche, audience, language, format, made_for_kids).
- Ideas backlog: `youtube-agents/data/ideas.json`. Made videos: `youtube-agents/data/queue/<id>/` (`script.json`, `meta.json`, `post.md`).
- Uploaded videos and stats: `youtube-agents/data/published.json`. Reports: `youtube-agents/data/reports/`. Lessons: `youtube-agents/data/insights.md`.
- Commands: `cd youtube-agents && python run.py research|create|upload|analyze|sync|status`.
- Channel public numbers (no login): `python -c "from agents.common import channel_feed, load_config; print(channel_feed(load_config()['channel']['youtube_channel_id']))"` from `youtube-agents/`.
- If `made_for_kids` is true: kid-safe only (ages 6-12, simple Hinglish, nothing scary, no links, no buying, no personal info). Comments are switched off by YouTube on made-for-kids videos.

## Steps
1. Get data: `python run.py analyze` (with the YouTube login it includes average view percentage per video), or the user's YouTube Studio retention screenshot.
2. Compare top and bottom videos: first 3 seconds, length, number of scenes, topic, title promise.
3. For a specific video, read its script and run a **Dopamine Loop audit**: tag every line S (stakes), Q (big question),
   F (head fake: they assume A, you reveal B), R (rehook: the next question in the same breath). Mark weak spots: a line
   with no tag, a question answered in the line that raises it, a head fake nobody could have predicted wrong, a reveal
   followed by a calm line (the swipe point), a last line that settles everything. Check its `loop` variant in meta.json.
4. Give concrete rewrites that cascade 2-3 loops (rules: `LOOP_RULES` in `youtube-agents/agents/formats.py`): a first line
   with stakes + question, cut every describe-only line, a rehook straight after each reveal, a final sting.
5. Write the lessons into `data/insights.md` so the research and script agents use them.
