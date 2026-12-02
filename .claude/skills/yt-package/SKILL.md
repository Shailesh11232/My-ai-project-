---
name: yt-package
description: Create the video's packaging: title options, thumbnail text and concept, description and hashtags. Use when the user asks for titles, thumbnails, or 'packaging' for a video.
---

# yt-package

## Project context (read first)
- Channel settings: `youtube-agents/config/channel.yaml` (niche, audience, language, format, made_for_kids).
- Ideas backlog: `youtube-agents/data/ideas.json`. Made videos: `youtube-agents/data/queue/<id>/` (`script.json`, `meta.json`, `post.md`).
- Uploaded videos and stats: `youtube-agents/data/published.json`. Reports: `youtube-agents/data/reports/`. Lessons: `youtube-agents/data/insights.md`.
- Commands: `cd youtube-agents && python run.py research|create|upload|analyze|sync|status`.
- Channel public numbers (no login): `python -c "from agents.common import channel_feed, load_config; print(channel_feed(load_config()['channel']['youtube_channel_id']))"` from `youtube-agents/`.
- If `made_for_kids` is true: kid-safe only (ages 6-12, simple Hinglish, nothing scary, no links, no buying, no personal info). Comments are switched off by YouTube on made-for-kids videos.

## Steps
1. Read the script/idea and the channel's best-performing titles (`channel_feed`, sorted by views).
2. Write 5 title options under 60 characters: curiosity, benefit, number, question, emotion. Mark the best one and say why.
3. Thumbnail: 2-4 words of text, the single image idea, colours (match `video.accent`), what the face/character shows.
4. Description: first line repeats the promise with the main keyword, 2 short paragraphs, 3-5 hashtags (Shorts: include #shorts).
5. Check that title, thumbnail and first 3 seconds make the same promise.
6. If updating a queued video, edit `data/queue/<id>/meta.json` and `post.md`.
