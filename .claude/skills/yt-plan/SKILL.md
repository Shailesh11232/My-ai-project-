---
name: yt-plan
description: Make a content plan: a weekly/monthly calendar of videos with topics, formats and series. Use when the user asks what to post, a schedule, or a content strategy.
---

# yt-plan

## Project context (read first)
- Channel settings: `youtube-agents/config/channel.yaml` (niche, audience, language, format, made_for_kids).
- Ideas backlog: `youtube-agents/data/ideas.json`. Made videos: `youtube-agents/data/queue/<id>/` (`script.json`, `meta.json`, `post.md`).
- Uploaded videos and stats: `youtube-agents/data/published.json`. Reports: `youtube-agents/data/reports/`. Lessons: `youtube-agents/data/insights.md`.
- Commands: `cd youtube-agents && python run.py research|create|upload|analyze|sync|status`.
- Channel public numbers (no login): `python -c "from agents.common import channel_feed, load_config; print(channel_feed(load_config()['channel']['youtube_channel_id']))"` from `youtube-agents/`.
- If `made_for_kids` is true: kid-safe only (ages 6-12, simple Hinglish, nothing scary, no links, no buying, no personal info). Comments are switched off by YouTube on made-for-kids videos.

## Steps
1. Read the config, `data/insights.md`, latest report and the channel's top videos.
2. Define 2-4 content pillars (series) for the niche and audience.
3. Build a calendar for the period asked (default 7 days x 3 videos, matching the 3 daily runs): day, time slot, pillar, working title, hook, format.
4. Mix proven topics (70%) with experiments (30%), and repeat winning formats as series.
5. Add the planned videos to `data/ideas.json` (status "new") so the video maker uses them in order.
6. Save the plan as `data/reports/plan-<date>.md`.
