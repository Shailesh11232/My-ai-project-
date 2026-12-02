---
name: yt-audit
description: Audit the whole channel: content focus, performance, packaging, consistency, policy risks, and a prioritised fix list. Use when the user asks to check or review the channel.
---

# yt-audit

## Project context (read first)
- Channel settings: `youtube-agents/config/channel.yaml` (niche, audience, language, format, made_for_kids).
- Ideas backlog: `youtube-agents/data/ideas.json`. Made videos: `youtube-agents/data/queue/<id>/` (`script.json`, `meta.json`, `post.md`).
- Uploaded videos and stats: `youtube-agents/data/published.json`. Reports: `youtube-agents/data/reports/`. Lessons: `youtube-agents/data/insights.md`.
- Commands: `cd youtube-agents && python run.py research|create|upload|analyze|sync|status`.
- Channel public numbers (no login): `python -c "from agents.common import channel_feed, load_config; print(channel_feed(load_config()['channel']['youtube_channel_id']))"` from `youtube-agents/`.
- If `made_for_kids` is true: kid-safe only (ages 6-12, simple Hinglish, nothing scary, no links, no buying, no personal info). Comments are switched off by YouTube on made-for-kids videos.

## Steps
1. Collect: `channel_feed` (latest uploads with views/likes), `data/published.json`, latest report in `data/reports/`, the config.
2. Check: one clear niche? titles and thumbnails consistent? upload consistency? which videos win and why? language consistency?
3. Policy risks: re-uploaded content from other creators (copyright strikes, no monetisation), made-for-kids setting, misleading titles, AI labelling.
4. Monetisation progress: subscribers vs 1,000 and watch hours / Shorts views needed.
5. Give a report: Summary, What works, What to stop, Top 5 actions (most impact first). Save as `data/reports/audit-<date>.md`.
