---
name: yt-chapters
description: Create timestamped chapters for long videos. Use when the user asks for chapters or timestamps.
---

# yt-chapters

## Project context (read first)
- Channel settings: `youtube-agents/config/channel.yaml` (niche, audience, language, format, made_for_kids).
- Ideas backlog: `youtube-agents/data/ideas.json`. Made videos: `youtube-agents/data/queue/<id>/` (`script.json`, `meta.json`, `post.md`).
- Uploaded videos and stats: `youtube-agents/data/published.json`. Reports: `youtube-agents/data/reports/`. Lessons: `youtube-agents/data/insights.md`.
- Commands: `cd youtube-agents && python run.py research|create|upload|analyze|sync|status`.
- Channel public numbers (no login): `python -c "from agents.common import channel_feed, load_config; print(channel_feed(load_config()['channel']['youtube_channel_id']))"` from `youtube-agents/`.
- If `made_for_kids` is true: kid-safe only (ages 6-12, simple Hinglish, nothing scary, no links, no buying, no personal info). Comments are switched off by YouTube on made-for-kids videos.

## Steps
1. Chapters only work on long videos (not Shorts). They need at least 3 chapters, each at least 10 s, starting at 0:00.
2. Use `data/queue/<id>/script.json`: add up the scene lengths (or read the video with ffprobe) to get each scene's start time.
3. Group scenes into 3-8 chapters with short, keyword-rich names.
4. Output as lines like `0:00 Intro` and add them to the description in `meta.json` / `post.md`.
