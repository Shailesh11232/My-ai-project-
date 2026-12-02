---
name: yt-viral
description: Find and score ideas with viral potential for the niche. Use when the user wants viral ideas, trends, or to judge whether an idea can go viral.
---

# yt-viral

## Project context (read first)
- Channel settings: `youtube-agents/config/channel.yaml` (niche, audience, language, format, made_for_kids).
- Ideas backlog: `youtube-agents/data/ideas.json`. Made videos: `youtube-agents/data/queue/<id>/` (`script.json`, `meta.json`, `post.md`).
- Uploaded videos and stats: `youtube-agents/data/published.json`. Reports: `youtube-agents/data/reports/`. Lessons: `youtube-agents/data/insights.md`.
- Commands: `cd youtube-agents && python run.py research|create|upload|analyze|sync|status`.
- Channel public numbers (no login): `python -c "from agents.common import channel_feed, load_config; print(channel_feed(load_config()['channel']['youtube_channel_id']))"` from `youtube-agents/`.
- If `made_for_kids` is true: kid-safe only (ages 6-12, simple Hinglish, nothing scary, no links, no buying, no personal info). Comments are switched off by YouTube on made-for-kids videos.

## Steps
1. Gather signals: channel top videos (`channel_feed`), trending niche videos (run `python run.py research` or the YouTube search in `agents/research.py`), and the user's input.
2. Score each idea 1-10 on: curiosity gap, emotion, shareability ("send this to a friend"), simplicity (explained in under 60 s), timeliness, fit with the audience.
3. Explain the top 5 and give each a hook and a title.
4. Reject ideas that are clickbait the video can't deliver, copied from another creator, or unsafe for the audience.
5. Add the chosen ideas to `data/ideas.json` at the front of the list.
