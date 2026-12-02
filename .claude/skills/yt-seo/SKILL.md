---
name: yt-seo
description: Optimise a video for YouTube search: keywords, title, description, tags and hashtags. Use when the user asks about SEO, tags, keywords or getting found in search.
---

# yt-seo

## Project context (read first)
- Channel settings: `youtube-agents/config/channel.yaml` (niche, audience, language, format, made_for_kids).
- Ideas backlog: `youtube-agents/data/ideas.json`. Made videos: `youtube-agents/data/queue/<id>/` (`script.json`, `meta.json`, `post.md`).
- Uploaded videos and stats: `youtube-agents/data/published.json`. Reports: `youtube-agents/data/reports/`. Lessons: `youtube-agents/data/insights.md`.
- Commands: `cd youtube-agents && python run.py research|create|upload|analyze|sync|status`.
- Channel public numbers (no login): `python -c "from agents.common import channel_feed, load_config; print(channel_feed(load_config()['channel']['youtube_channel_id']))"` from `youtube-agents/`.
- If `made_for_kids` is true: kid-safe only (ages 6-12, simple Hinglish, nothing scary, no links, no buying, no personal info). Comments are switched off by YouTube on made-for-kids videos.

## Steps
1. Find the main keyword and 5-10 related ones people actually search (YouTube search suggestions, trending titles from `agents/research.py`, the niche).
2. Title: main keyword near the start, under 60 characters, still curiosity-driven.
3. Description: main keyword in the first sentence, related keywords naturally in 2 short paragraphs, 3-5 hashtags.
4. Tags: 8-15, from specific to broad, include Hindi/Hinglish spellings for Indian audiences.
5. Update `data/queue/<id>/meta.json` and `post.md` for queued videos; never keyword-stuff.
