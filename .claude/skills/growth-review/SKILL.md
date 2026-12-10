---
name: growth-review
description: Weekly growth review with real numbers: pull Instagram Reels and account numbers from Metricool, check whether the agents are actually posting and whether YouTube uploads are public, rank the Reels, and update the lessons the story writers read. Use when the user asks why views are low, for "proper analysis", or for a weekly review.
---

# growth-review

Needs the Metricool connector (tools `mcp__Metricool_Social_Media_Management__*`; load them with ToolSearch if they are deferred).
Everything below was learned from our own data on 2026-12-07; check it still holds before relying on it.

## 1. Is the machine posting? (check this first: it was the biggest problem)
- `gh api -X GET "repos/Shailesh11232/My-ai-project-/actions/runs" -f per_page=40 --jq '.workflow_runs[] | [.created_at,.event,.conclusion,.run_started_at,.updated_at] | @tsv'`
- A run that lasts about one minute did NOT make a video. Read its log: `gh api repos/.../actions/jobs/<job_id>/logs | grep -E "Skipping|Running task|Instagram"`.
- Events: `workflow_dispatch` at the configured minutes (10:11, 12:41, 14:41, 19:11, 21:41 India time, plus 08:47 research) means cron-job.org works.
  Only `schedule` events, started hours late, means GitHub's own late timer is all there is (it started jobs 6.6-9.3 h late).
- Count Reels per day from the Metricool reel list below; views follow posting (4,531 views on a 3-Reel day, 532 on a 0-Reel day).
- `youtube-agents/data/published.json`: every record has `privacy` = what we ASKED for (`scheduled` with `publish_at`, `public`, `private`). Uploads were asked for `private`
  until Dec 7 and the user made most of them public by hand, so it is NOT the real state. After an analysis run each record also has `youtube_status` (what YouTube shows).
  To see what is public right now, without a login, read the channel's public feed (public videos only, with views and likes):
  `cd youtube-agents && python -c "from agents.common import channel_feed, load_config; [print(f['published'][:16], f['views'], f['title'][:50]) for f in channel_feed(load_config()['channel']['youtube_channel_id'])]"`
  `scheduled` + `youtube_status: private` after `publish_at` means the upload did not go live (see README, "Why are my YouTube uploads private?").

## 2. Instagram numbers from Metricool
- Brand id: `getBrandSettings` (the brand `thevideovaultai`, id 8601442 on 2026-12-07; timezone Asia/Kolkata).
- Reels, one row per Reel. Request exactly these metrics; **the row's columns come back in the order you asked**:
  `IGRE02` date and time, `IGRE03` caption, `IGRE06` url, `IGRE23` views, `IGRE11` reach, `IGRE10` likes, `IGRE07` comments,
  `IGRE12` saves, `IGRE21` shares, `IGRE24` average watch time (seconds), `IGRE26` duration (often empty), `IGRE27` retention (often empty),
  `IGRE28` view rate (% who watched more than 3 s), `IGRE30` skip rate (% who left within 3 s; = 100 - view rate).
  Do not use `IGRE13` / `IGRE15` (deprecated).
- **Metricool times are UTC.** India is +5:30: 14:26 in the data is 19:56 IST. Convert before talking about posting times.
- Account by day: `IGEV01` followers, `IGEV43`/`IGEV44` followers gained/lost, `IGEV05` views, `IGEV06` reach, `IGEV22` Reels posted,
  `IGEV23` Reels views, `IGEV42` accounts engaged. The columns come back in the order you asked, with the date (YYYYMMDD) as
  the last column; the rows are NOT in date order, so sort them. Reel numbers are filed under the day the Reel was published.
- Audience country/age/gender (`IGDP01-02`, `IGAG01-03`) stay empty until the account has 100 followers.
- YouTube is connected in Metricool (`getBrandSettings` -> `networksData.youtubeData`) but joined only on 2026-12-05. On 2026-12-07 the video LIST
  worked (`YTVP02` date, `YTVP04` video id, `YTVP17` title, connector "videos published in range") while every number (`YTVP06` views, `YTVP08`
  average view duration, `YTVP09` likes, `YTVP11` comments, `YTVP12` shares) and the all-videos connector (`YTVV*`) came back empty. Try again;
  until numbers appear, use the user's YouTube Studio summary (ask them to paste it).
- `getBestTimeToPostByNetwork` is generic for a small account: do not move the schedule because of it.

## 3. Analyse (be honest about small numbers)
1. Rank Reels by views, and compare skip rate, average watch time, saves, shares. Skip rate over 40% = a weak first 3 seconds.
2. Group by what the Reel is (consequence-rule hook, "good deed -> glow", underdog, illustrated, trend facts), by length (join with
   `youtube-agents/data/queue/*/meta.json` -> `duration_seconds`, `category`, `style`), and by posting day/hour (IST).
3. Look for pairs: same story, different title; same template repeated (views fall each time it repeats).
4. Followers vs views (conversion), saves + shares + comments per 1,000 views.
5. YouTube: compare views per video with Instagram's; check traffic split (channel page / external / Shorts feed) and stayed-to-watch.
6. Policy: re-uploaded or copyrighted content (anime edits, game clips) hurts a new channel; off-niche uploads blur what the channel is.

7. **Loop experiments** (the Sunday analyst run now does this by itself: `formats.review_loops()` retires the worst variant
   and has the AI write a new one into `youtube-agents/data/loop_variants.json`; check its choice and correct it if the numbers disagree): every story video records a `loop` in its meta.json (`cascade`, `cold_open`,
   `false_ending`, `promise`, `open_end`; see `LOOP_VARIANTS` in `youtube-agents/agents/formats.py`) and the analytics rows show
   it as `· loop:<key>`. Per variant compare skip rate (did the first line open a loop?), average watch time as a share of
   duration (did the rehooks hold?), and sends + saves + comments per 1,000 views (did the ending land?). With at least 3 Reels
   per variant: delete the clear loser from `LOOP_VARIANTS` and add ONE new, riskier variant in its place (ideas: two-timeline
   cross-cut, narrator lies and we catch it, viewer-as-detective clue in line 2, start with the answer and hide the question,
   reverse-chronology). Always keep 4-6 variants running, never only the safe winner: the winner's lesson goes into
   `LOOP_RULES` instead. Note in the report what was retired, what was added and why. Fewer than 3 Reels per variant = say so
   and change nothing.

## 4. Write it down
- Save the report as `youtube-agents/data/reports/growth-<date>.md`: what the numbers say, the 3 biggest causes, what changed since last time.
- Update `youtube-agents/data/retention.md`: add or replace short, verified lessons (it is injected into every story prompt, so keep it under
  ~4,000 characters and only put facts that came from numbers, with the numbers). Never write a claim the data does not show.
- If something needs the user (cron-job.org token, YouTube audit, Instagram insights permission, profile/bio), say it in the final message,
  one line each, and do not do it for them.
- Run `cd youtube-agents && python -m unittest discover -s tests` if you changed code. Commit on the working branch; open a pull request only if asked.
