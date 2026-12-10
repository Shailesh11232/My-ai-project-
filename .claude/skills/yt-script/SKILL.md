---
name: yt-script
description: Write or rewrite a YouTube video script with a strong hook, tight pacing and a clear payoff. Use when the user asks for a script, a hook, or to improve a video's script.
---

# yt-script

## Project context (read first)
- Channel settings: `youtube-agents/config/channel.yaml` (niche, audience, language, format, made_for_kids).
- Ideas backlog: `youtube-agents/data/ideas.json`. Made videos: `youtube-agents/data/queue/<id>/` (`script.json`, `meta.json`, `post.md`).
- Uploaded videos and stats: `youtube-agents/data/published.json`. Reports: `youtube-agents/data/reports/`. Lessons: `youtube-agents/data/insights.md`.
- Commands: `cd youtube-agents && python run.py research|create|upload|analyze|sync|status`.
- Channel public numbers (no login): `python -c "from agents.common import channel_feed, load_config; print(channel_feed(load_config()['channel']['youtube_channel_id']))"` from `youtube-agents/`.
- If `made_for_kids` is true: kid-safe only (ages 6-12, simple Hinglish, nothing scary, no links, no buying, no personal info). Comments are switched off by YouTube on made-for-kids videos.

## Steps
1. Read the channel settings and the idea (from `data/ideas.json`, or the user's topic).
2. Pick a hook formula that fits: statistic, contrarian flip, mistake, reveal, question, before/after, challenge, "you won't believe", countdown.
3. Story scripts: build them as cascaded Dopamine Loops (Stakes -> Big Question -> Head Fake -> Rehook, 2-3 loops, the
   rehook of one is the stakes of the next; full rules and the bolder `LOOP_VARIANTS` to experiment with are in
   `youtube-agents/agents/formats.py`). Pick a variant that hasn't run recently rather than the safe straight line.
   Fact scripts: same loop, the "head fake" is the fact that contradicts what viewers assume.
   Then write the script in scenes: hook (0-3 s), setup (3-10 s), 3-5 value beats with a mini twist every 5-8 s, payoff, call to action (subscribe; for kids: "aur aise facts ke liye subscribe karo").
4. Keep sentences short and spoken. Shorts: 120-150 words. Long: about 150 words per minute.
5. For the motion style, give each scene: title (2-4 words), pill (2-5 words), visual type, spoken (Devanagari for Hinglish voice), caption (Roman Hinglish, same words), highlight words. Match `MotionScene` in `agents/motion.py`.
6. Offer 2 alternative hooks. Save to `data/queue/<id>/script.json` only if the user asks.
