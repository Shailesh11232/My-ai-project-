---
name: yt-edit
description: Plan or adjust the edit of a video: scene order, pacing, visuals, captions, music and the motion-graphics cards. Use when the user wants a video re-edited, re-rendered, or the look changed.
---

# yt-edit

## Project context (read first)
- Channel settings: `youtube-agents/config/channel.yaml` (niche, audience, language, format, made_for_kids).
- Ideas backlog: `youtube-agents/data/ideas.json`. Made videos: `youtube-agents/data/queue/<id>/` (`script.json`, `meta.json`, `post.md`).
- Uploaded videos and stats: `youtube-agents/data/published.json`. Reports: `youtube-agents/data/reports/`. Lessons: `youtube-agents/data/insights.md`.
- Commands: `cd youtube-agents && python run.py research|create|upload|analyze|sync|status`.
- Channel public numbers (no login): `python -c "from agents.common import channel_feed, load_config; print(channel_feed(load_config()['channel']['youtube_channel_id']))"` from `youtube-agents/`.
- If `made_for_kids` is true: kid-safe only (ages 6-12, simple Hinglish, nothing scary, no links, no buying, no personal info). Comments are switched off by YouTube on made-for-kids videos.

## Steps
1. Read `data/queue/<id>/script.json` and watch frames: `ffmpeg -ss <t> -i video.mp4 -frames:v 1 frame.jpg`.
2. Check pacing: a visual change every 2-4 s, no scene longer than 7 s, captions readable (3 words at a time), key words highlighted.
3. Suggest card changes per scene (types in `agents/motion.py`: app_flow, big_number, card_grid, line_chart, checklist, questions, countdown, bars, profile_cta, text_punch).
4. Colours and look: `video.accent`, `video.background` in the config; layout in `agents/motion_template.html`.
5. Music: put a royalty-free track at `youtube-agents/assets/music.mp3`.
6. To re-render a queued video from its edited script, use `motion.render(...)` as in `agents/video_maker.py`.
