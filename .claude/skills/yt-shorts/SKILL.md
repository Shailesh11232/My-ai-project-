---
name: yt-shorts
description: Make or improve YouTube Shorts: vertical format, length, hooks, captions and loopable endings. Use when the user talks about Shorts specifically.
---

# yt-shorts

## Project context (read first)
- Channel settings: `youtube-agents/config/channel.yaml` (niche, audience, language, format, made_for_kids).
- Ideas backlog: `youtube-agents/data/ideas.json`. Made videos: `youtube-agents/data/queue/<id>/` (`script.json`, `meta.json`, `post.md`).
- Uploaded videos and stats: `youtube-agents/data/published.json`. Reports: `youtube-agents/data/reports/`. Lessons: `youtube-agents/data/insights.md`.
- Commands: `cd youtube-agents && python run.py research|create|upload|analyze|sync|status`.
- Channel public numbers (no login): `python -c "from agents.common import channel_feed, load_config; print(channel_feed(load_config()['channel']['youtube_channel_id']))"` from `youtube-agents/`.
- If `made_for_kids` is true: kid-safe only (ages 6-12, simple Hinglish, nothing scary, no links, no buying, no personal info). Comments are switched off by YouTube on made-for-kids videos.

## Steps
1. Format: 9:16 (1080x1920), 20-60 s works best for new channels; `format: shorts` and `video.shorts_seconds` in the config.
2. Hook in the first 1-2 s with text on screen; no intro, no logo.
3. Big captions in the middle-lower area (not the bottom 20%, which YouTube's buttons cover).
4. End so it loops back into the start, or with a one-line call to action.
5. Title: short, curiosity, include #shorts in the description.
6. Make one now with `python run.py create` (or Actions → Run workflow → create).
