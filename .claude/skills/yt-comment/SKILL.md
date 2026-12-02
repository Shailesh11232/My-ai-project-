---
name: yt-comment
description: Draft replies to YouTube comments and pull out viewer questions as new video ideas. Use when the user shares comments or asks to handle comments.
---

# yt-comment

## Project context (read first)
- Channel settings: `youtube-agents/config/channel.yaml` (niche, audience, language, format, made_for_kids).
- Ideas backlog: `youtube-agents/data/ideas.json`. Made videos: `youtube-agents/data/queue/<id>/` (`script.json`, `meta.json`, `post.md`).
- Uploaded videos and stats: `youtube-agents/data/published.json`. Reports: `youtube-agents/data/reports/`. Lessons: `youtube-agents/data/insights.md`.
- Commands: `cd youtube-agents && python run.py research|create|upload|analyze|sync|status`.
- Channel public numbers (no login): `python -c "from agents.common import channel_feed, load_config; print(channel_feed(load_config()['channel']['youtube_channel_id']))"` from `youtube-agents/`.
- If `made_for_kids` is true: kid-safe only (ages 6-12, simple Hinglish, nothing scary, no links, no buying, no personal info). Comments are switched off by YouTube on made-for-kids videos.

## Steps
1. Note: made-for-kids videos have comments switched off by YouTube. This skill applies to videos that are not made for kids.
2. Get comments: from the user (pasted), or with the YouTube login via `commentThreads().list(part="snippet", videoId=...)` (needs read permission).
3. Group them: questions, praise, criticism, spam/abuse, video requests.
4. Draft short, friendly replies in the channel's language. Never argue; never share personal info; flag abuse for the user to hide.
5. Turn repeated questions and requests into ideas and add them to `data/ideas.json` with status "new".
6. Posting replies automatically needs the `youtube.force-ssl` permission, which the current login doesn't have. Give the replies to the user to post unless they set that up.
