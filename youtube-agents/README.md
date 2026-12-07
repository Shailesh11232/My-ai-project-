# YouTube Agents

AI agents that run your YouTube channel from GitHub, on a schedule, without your computer being on.

| Agent | What it does | When it runs |
|---|---|---|
| 🔎 **Research** | Looks at your channel's best videos and what's trending in your niche, then adds 10 video ideas | Every Monday |
| 🎬 **Video maker** | Picks the next idea, writes the script, records an AI voiceover, animates the scenes with word-by-word captions, and builds the MP4 (plus a thumbnail for long videos) | Once a day (5:11 PM India time) |
| 📤 **Uploader** | **Manual mode (default):** you post each video from your phone, with the title, description and tags ready to copy. **Auto mode:** uploads it for you | When you choose |
| 📸 **Instagram** | Posts every new video to Instagram as a Reel, right after it's made | Automatically, after each new video |
| 📊 **Analyst** | Checks views and likes (plus watch time and subscribers in auto mode), notices videos you posted, writes a report, and passes lessons to the research agent | Every Sunday |

The agents learn from each other: the analyst's lessons go into `data/insights.md`, and the research agent reads that file before it suggests new ideas.

---

## Daily schedule (5 videos a day on YouTube + Instagram)

| India time | What happens |
|---|---|
| 8:47 AM | **Trend research**: what's viral on YouTube Shorts and Instagram Reels today, plus how our own videos did. Writes `data/reports/trends-<date>.md` |
| 10:11 AM | Slot 0: **story time** (3D blocky story for everyone) |
| 12:41 PM | Slot 3: **illustrated story** (AI-drawn pictures, new art style each time), **Instagram only** |
| 2:41 PM | Slot 1: **trend video** (motion style, from today's best idea) |
| 7:11 PM | Slot 2: **illustrated story** |
| 9:41 PM | Slot 4: **story time** (3D) |

Instagram gets all 5 videos and YouTube gets 4. YouTube's free API quota is 10,000 units a day, and one upload costs 1,600. It resets at 1:30 PM India time, so slot 3 (`daily.instagram_only_slots`) posts to Instagram only. If YouTube ever refuses an upload because the quota is used up, the video still goes to Instagram. Run the `upload` task after 1:30 PM to add it to YouTube too.

Styles for `daily.slots` in `config/channel.yaml`:
- `illustrated`: an AI-drawn picture story for all ages, with emotional life lessons. The art style changes every video (2D cartoon, 3D film, anime, watercolour, paper cut-out, clay). It has slow camera moves, snow, rain or fireflies, and Hindi captions with highlighted words. Pictures come from the first image service that works:
  - Gemini, which needs billing on the key for images.
  - Cloudflare Workers AI, which is **free**. Create a free Cloudflare account, go to **AI → Workers AI → Use REST API**, and copy the Account ID and an API token. Add them as the secrets `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`.
  - Pollinations.ai, which is **free** and needs no account.

  If none of them can draw, that slot makes a 3D story instead. Optional quiet background music goes at `assets/story_music.mp3`.
- `story`: 3D story time for all ages (not made for kids)
- `motion`: trend video
- `blocky`: kids-only story (made for kids)

The times are in `.github/workflows/youtube-agents.yml`. To run a slot now: **Run workflow → `daily`**, then pick the slot.

## Video styles

Set `video.style` in `config/channel.yaml`:

- **`motion`** (default): fast explainer style. A dark background with a red glow, a headline and red label at the top, an animated card in the middle, and word-by-word captions at the bottom with key words in red. Claude picks a card for each scene:
  `app_flow` (two apps connected + checklist), `big_number` (counting number), `card_grid` (chips popping in), `line_chart`, `checklist`, `questions` (bouncing "?" tiles), `countdown` (ring timer), `bars` (growing bar chart), `profile_cta` (subscribe + "comment KEYWORD" ending) and `text_punch` (big statement).
- **`stock`**: AI voice over stock footage from Pexels, with captions.

**Language:** `channel.language: hinglish` uses a Hindi voice (it reads Devanagari, so the pronunciation is right) and shows the captions in Roman Hinglish. Use `en` with an English voice for English videos, or `hi` for pure Hindi.

**Music:** put a royalty-free track at `assets/music.mp3` (for example, from the YouTube Audio Library) and it's mixed in quietly under the voice.

**Colour:** change `video.accent` (for example `"#3b82f6"` for blue).

---

## Posting your videos

### Post it yourself (works right away, no Google setup)
1. Once a day the video agent makes a video and puts it under **Releases** in your repo.
   To get a phone notification: GitHub app → open the repo → **Watch → Custom → Releases**.
2. Open the release: download **video.mp4**, then copy the **title, description and tags**. They're in boxes with a copy button.
3. Post it from the YouTube app.

That's it. Within a day, the agents find your post on the channel by its title, start tracking its views, and remove the download from Releases. So **Releases always shows the videos still waiting for you.**

Make a video now: **Actions → YouTube agents → Run workflow → `create`**.

### Automatic upload (after the one-time YouTube login)
Do setup step 3. After that, **Run workflow → `upload`** posts the next ready video for you, and `auto` makes one and uploads it.
Until YouTube is connected, `upload` just reminds you to post from Releases. To always post yourself, set `upload.mode: manual`.
Note that Google keeps videos uploaded by a new self-made app **private** until it approves the app (its "API audit").

From a terminal: `gh workflow run youtube-agents.yml -f task=create` (or `upload`, `instagram`, `instagram-check`, `research`, `analyze`, `sync`, `status`).

---

## One-time setup (5 minutes for manual mode)

### 1. AI key (writes the ideas, scripts and reports)
Use **Gemini** (has a free tier) or **Claude**. In GitHub: **Settings → Secrets and variables → Actions → New repository secret**
- Gemini: name `GEMINI_API_KEY`, value: your key from https://aistudio.google.com/apikey
- Claude: name `ANTHROPIC_API_KEY`, value: your key from https://console.anthropic.com

`ai.provider` in `config/channel.yaml` picks which one is used (`gemini`, `claude` or `auto`).

> Never commit keys or a `.env` file to the repo, even a private one. Git keeps them in its history forever. Secrets are encrypted, and the agents read them automatically.

### 2. Pexels API key (free stock footage, optional but recommended)
1. Sign up at https://www.pexels.com/api/ and copy the key.
2. Add the secret `PEXELS_API_KEY`.

Without it, videos use animated colour backgrounds.

### 3. Connect your YouTube channel (only needed for automatic upload)
1. Go to https://console.cloud.google.com and create a project. You can also reuse the project your Gemini key belongs to.
2. **APIs & Services → Library**: enable **YouTube Data API v3** and **YouTube Analytics API**.
3. **OAuth consent screen**: choose *External*, fill in the app name and your email, and add your own Google account under **Test users**.
4. **Credentials → Create credentials → OAuth client ID → Desktop app**, then download the JSON file.
5. On your own computer, run:
   ```bash
   pip install google-auth-oauthlib
   python get_youtube_token.py path/to/client_secret.json
   ```
   A browser window opens. Sign in with the Google account that owns the channel and allow access.
6. Add the three printed values as GitHub secrets: `YT_CLIENT_ID`, `YT_CLIENT_SECRET` and `YT_REFRESH_TOKEN`.

**No computer? Use the browser method instead of steps 4–6:**
1. In step 4 choose **Web application**, and under **Authorized redirect URIs** add `https://developers.google.com/oauthplayground`. Copy the Client ID and Client secret.
2. Open https://developers.google.com/oauthplayground, tap the ⚙️ gear (top right), tick **Use your own OAuth credentials**, and paste the Client ID and secret.
3. In **Step 1**, paste these scopes into the box and tap **Authorize APIs**:
   `https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly`
4. Sign in with the Google account that owns the channel, pick the channel and allow access. If Google warns that the app isn't verified, tap **Advanced → Go to app**, since it's your own app.
5. In **Step 2**, tap **Exchange authorization code for tokens** and copy the **Refresh token**.
6. Add the secrets `YT_CLIENT_ID`, `YT_CLIENT_SECRET` and `YT_REFRESH_TOKEN`.

> **Important:** while the Google app is in "Testing" mode, the refresh token expires after 7 days. To stop that, go to **OAuth consent screen → Publish app**. Google may also keep videos uploaded through a new, unverified app private until you request an API audit. Upload a few test videos as `private` first.

### Instagram Reels (optional)
Every new video is also posted to Instagram as a Reel, straight after it's made. Reels are **public** as soon as they go up.
1. On developers.facebook.com, open your app → **Use cases → Customize → API setup with Unified login**.
2. Under **Generate access tokens**, add your Instagram professional account (Creator or Business), then tap **Generate token**.
3. Add two GitHub secrets: `IG_USER_ID` (the number under your username there) and `IG_ACCESS_TOKEN` (the token).
4. Test it: **Actions → YouTube agents → Run workflow → `instagram-check`**. The log shows `Instagram connected: @yourname`.

Settings are under `instagram:` in `config/channel.yaml`. Set `enabled: false` to stop posting. Only videos made on or after `since` are posted.
To post waiting videos by hand, run the `instagram` task (it posts right away, whatever the time). The video stays in Releases until it's on both YouTube and Instagram.

**What makes a Reel get seen** (all in `config/channel.yaml`, tests in `tests/test_reach.py`; run them with `python -m unittest discover -s tests`):
- **Caption.** Instagram gets its own caption, not the YouTube text: a hook line, a short teaser, the question people answer, a "send this / save this" line, a follow line and 3-5 hashtags (`hashtag_count`, `core_hashtags`). The YouTube search keyword ("| Hindi Story") and the generic channel intro are left out. A hand-made video can bring its own `instagram_caption` in its inbox `meta.json`.
- **When it goes out.** `post_window` (07:00-23:30 India time, so only the dead of night is held): a Reel finished outside it is held and the next daily or research job posts it first. `min_gap_minutes`: never two Reels back to back (it waits up to `max_wait_minutes`). Metricool's timestamps are UTC, so check them against India time.
- **Length.** Stories are limited to `video.story_max_seconds` (45 s, about 95 spoken words). A story over the limit is sent back to the AI once to be rewritten shorter.
- **Sends and saves.** The story rules (`agents/retention.py`) ask for a send-worthy moment and a closing question that invites a comment or a send.

**Extra Instagram-only Reels:** `instagram.extra_videos` makes extra Reels just for Instagram, on whatever gets the most views there (facts, money, motivation, and so on). The YouTube channel stays kids' stories only.
- Every Monday the research agent checks Instagram trends and how each of our Reels did (views, likes, shares, saves). It adds about 70% ideas in the best categories and 30% tests of new ones, and writes `data/reports/instagram-<date>.md`.
- Each daily `create` run makes `per_day` Reels in the motion style and posts them.
- Run it now with the `instagram-extra` or `instagram-research` tasks.
- Views, reach, shares, saves and watch time need the insights permission on the token. Its name depends on the kind of token, and `instagram-check` says which kind you have ("via graph.facebook.com" or "via graph.instagram.com").
  - **Facebook-login token** (graph.facebook.com): `instagram_manage_insights`, plus `pages_read_engagement`.
  - **Instagram-login token** (starts with `IG`, graph.instagram.com): `instagram_business_manage_insights`.
  - Add the permission on the Meta app (Use cases → Customize → Permissions and features), then generate a **new** token (an old token never gains it) and save it as `IG_ACCESS_TOKEN`.
  - Run `instagram-check`: it logs "Instagram insights: allowed" or "NOT allowed" with the permission name. Without the permission, likes and comments are used.

**Token expiry:** a token that starts with `IG` lasts about 60 days. Each run's log shows how many days are left, with a warning in the last 10 days. Then generate a new token and replace `IG_ACCESS_TOKEN`.
A Facebook-login token (graph.facebook.com) is not checked for expiry: a Page token made from a long-lived user token normally does not expire, while a plain user token lasts about 60 days. If posting stops with "token is invalid or expired", generate a new token and replace `IG_ACCESS_TOKEN`.
To renew an `IG` token automatically instead, add a secret `GH_SECRETS_TOKEN`: a GitHub fine-grained token for this repo with **Secrets: Read and write** permission.

### 4. Describe your channel
Edit `config/channel.yaml` with your niche, audience, tone, keywords and format (`shorts` or `long`). Also set `youtube_channel_id` (the `UC…` part of your YouTube Studio link) so the agents can read your channel's public numbers.

### 5. Turn it on
Merge this code into your default branch (`main`), because scheduled GitHub Actions only run from there. Then run `research`, followed by `create`, from the Actions tab to test it.

---

## Run on your own computer (optional)

```bash
cd youtube-agents
pip install -r requirements.txt   # also install ffmpeg
python -m playwright install chromium   # browser used to draw the motion-style frames
# put your keys in youtube-agents/.env (git ignores it), e.g.
#   GEMINI_API_KEY=...
#   YT_CLIENT_ID=...   YT_CLIENT_SECRET=...   YT_REFRESH_TOKEN=...
python run.py research
python run.py create
python run.py status
python run.py upload
python run.py instagram   # or: python run.py instagram --check
python run.py analyze
```

---

## On-time posting with cron-job.org (recommended)

**Do this: it is the most important setting for views.** GitHub's own timer starts jobs hours late on this repo (on Dec 6 every job was 6.6-9.3 hours late), so without cron-job.org the videos are made late and in a bunch, and posting depends on the catch-up described below. Views follow posting: the account got 4,531 views on a day with 3 Reels and 532 on the day with none. A free cron-job.org account starts each job on the minute instead:

| cron-job.org job | Time (India) | Request body |
|---|---|---|
| Research | 08:47 daily | `{"ref":"main","inputs":{"task":"research","scheduled":"yes"}}` |
| Slot 0 | 10:11 daily | `{"ref":"main","inputs":{"task":"daily","slot":"0","scheduled":"yes"}}` |
| Slot 1 | 14:41 daily | `{"ref":"main","inputs":{"task":"daily","slot":"1","scheduled":"yes"}}` |
| Slot 2 | 19:11 daily | `{"ref":"main","inputs":{"task":"daily","slot":"2","scheduled":"yes"}}` |
| Slot 3 | 12:41 daily | `{"ref":"main","inputs":{"task":"daily","slot":"3","scheduled":"yes"}}` |
| Slot 4 | 21:41 daily | `{"ref":"main","inputs":{"task":"daily","slot":"4","scheduled":"yes"}}` |

Every job uses the same settings:
- URL: `https://api.github.com/repos/Shailesh11232/My-ai-project-/actions/workflows/youtube-agents.yml/dispatches`
- Method: POST
- Headers:
  - `Authorization: Bearer <token>`
  - `Accept: application/vnd.github+json`
  - `X-GitHub-Api-Version: 2022-11-28`
  - `Content-Type: application/json`

The token is a GitHub fine-grained token for this repo with **Actions: Read and write**.

GitHub's own timer stays on as a backup. Each job runs once a day (see `data/slots_done.json`), so you never get duplicate posts. A late backup run is **not** skipped any more: it makes the video as long as it is at most `daily.max_late_hours` (14) late, and a timer that fires after midnight makes up the day before. Backup runs more than that late are skipped. If you change a time in cron-job.org, also change `daily.times` in `config/channel.yaml`.

You can see whether cron-job.org works: in GitHub → Actions, its runs show as "Run workflow" (event `workflow_dispatch`) at the minute you set. Runs that only say `schedule` are GitHub's own late timer.

## Why are my YouTube uploads private?

They were uploaded as private on purpose, and had to be made public by hand:
1. `upload.privacy` in `config/channel.yaml` was `private` (the safe start), so every upload waited until someone made it public in YouTube Studio. On Dec 7 the channel's public feed listed 8 of the first 9 agent uploads (they went public between 3 minutes and 14.5 hours after the upload), but `data/published.json` still says `private` for all of them: its `privacy` field is only what was asked for. It is now `scheduled`, YouTube's own Schedule option: each new video is uploaded with a publish time (`upload.publish_times`, India time, default 11:30, 16:00, 20:30 and 23:00; each video takes the next free time) and YouTube makes it public by itself then. In **YouTube Studio → Content** it shows as "Scheduled" with the date, and you can change the time or publish it at once there. Set `public` to go live the moment a video is uploaded.
2. Google can keep videos uploaded by a new self-made app private ("locked") until it approves the app (its "API audit"), whatever `privacy` says. That does not seem to apply here (the uploads could be made public), but a scheduled video would stay private after its time if it did. The daily analysis checks this: if a scheduled video is still private after its time, the report and the run log say "STILL private although it was due". Check it yourself: **YouTube Studio → Content**, look at the **Visibility** of the newest agent video. If it still says private or locked, either request the audit (Google's "YouTube API Services Audit and Quota Extension" form), or post the YouTube version yourself from Releases (`upload.mode: manual`), or schedule it through Metricool (the YouTube channel is connected there, and Metricool publishes through its own connection to YouTube, which this limit should not touch; not tested yet).

To make an old private video public, open it in YouTube Studio and change Visibility (Shorts that are older than a few days rarely get pushed, so new videos matter more).

## Running out of free GitHub minutes?

Private repos get 2,000 free minutes a month, and blocky renders are long. Ways to get more, cheapest first:
1. **Make the repo public** (Settings → General → Danger zone → Change visibility). Public repos get **unlimited free minutes**. Your secrets stay hidden, but the code, stories and Releases become visible to anyone.
2. **Use your own computer as the runner** (free). Go to Settings → Actions → Runners → **New self-hosted runner** and follow the steps. Then add a repository variable `RUNNER` = `self-hosted` (Settings → Secrets and variables → Actions → Variables). Jobs only run while the computer is on.
3. **A free cloud computer** that's always on, for example the Oracle Cloud "Always Free" Ampere VM (4 CPUs, 24 GB RAM). Install the self-hosted runner there the same way and set `RUNNER` = `self-hosted`.

Delete the `RUNNER` variable to go back to GitHub's machines.

## Costs (rough)

- **GitHub Actions:** free on public repos. Private repos get 2,000 free minutes a month, and one video takes about 3–6 minutes.
- **Gemini:** the free tier covers about one video a day. If you see "limit reached" errors often, turn on billing in Google AI Studio. The agents also switch to a backup Gemini model automatically.
- **Claude** (if you use it instead): a few cents per video script. A research run with web search costs roughly $0.10–$0.50. To cut costs, set `ai.claude_model` to `claude-sonnet-5-5` or `claude-haiku-5-5` in `config/channel.yaml`.
- **Pexels, the AI voice (Microsoft Edge TTS) and the YouTube API:** free. YouTube allows 10,000 API "units" a day, which covers a few uploads a day.

## Rules to stay safe on YouTube

- `contains_synthetic_media: true` labels videos as AI-made, as YouTube requires. Leave it on.
- YouTube won't pay channels whose videos are repetitive or mass-produced. Quality matters more than quantity, so 1 good video a day beats 10 weak ones.
- Look at your first scheduled videos in YouTube Studio → Content: they stay editable (time, title, delete) until they go public.
- Stock clips from Pexels are free to use. Don't add copyrighted music or clips.

## Files

```
config/channel.yaml     your channel settings
run.py                  command line (research | create | upload | analyze | auto | status)
agents/research.py      research agent
agents/video_maker.py   script + voice + video (stock style) and thumbnails
agents/motion.py        motion-graphics style: script, word-timed voice, frame renderer
agents/motion_template.html  the animated scene designs (edit to change the look)
agents/uploader.py      YouTube upload
agents/instagram.py     Instagram Reels posting
agents/analyst.py       stats + report
data/ideas.json         idea backlog
data/queue/<id>/        scripts and metadata for each video
data/published.json     everything uploaded, with stats
data/reports/           weekly analyst reports
data/insights.md        lessons the research agent reads
```

---

## Claude skills (11)

The repo also has 11 YouTube skills for Claude Code in `.claude/skills/`. Open this repo in a Claude Code session and type the command (for example `/yt-audit`), or just ask ("audit my channel"):

| Skill | What it does |
|---|---|
| `/yt-script` | Script with a strong hook, pacing and payoff |
| `/yt-package` | 5 title options, thumbnail text, description, hashtags |
| `/yt-edit` | Re-plan or re-render a video's edit and look |
| `/yt-comment` | Reply drafts, and viewer questions turned into ideas |
| `/yt-plan` | Weekly or monthly content calendar, added to the ideas list |
| `/yt-viral` | Find and score ideas with viral potential |
| `/yt-retention` | Find where viewers drop off and fix it |
| `/yt-shorts` | Shorts best practices; make one now |
| `/yt-seo` | Keywords, title, description and tags for search |
| `/yt-chapters` | Timestamps for long videos |
| `/yt-audit` | Full channel review with a top-5 fix list |

The four agents above do the daily work automatically. The skills are for when you want to do one job in depth with Claude.

---

## Blocky 3D story videos

`blocky/` holds the 3D engine from the blocky-shorts project. It makes "In this town…" kids' stories with blocky toy-style characters, a Hindi voice, sound effects and word-by-word captions.

With `video.style: mix` and `mix: [blocky, blocky, motion]`, the 3 daily videos are **2 blocky stories + 1 science explainer**.

There are two ways a blocky story is made:

| | How | Quality |
|---|---|---|
| **B. Automatic (free)** | Gemini writes the story and picks a place, camera, effect and actions for each shot. `blocky/library.shots.js` (the move library) turns that into animation | Simpler animation, fully automatic |
| **C. Hand-made** | In Claude Code, run `/make-short hindi` (story researcher → writer → shot director, who checks every frame). The story goes into `blocky/handmade_queue.txt` | Best, like the original channel videos |

Hand-made stories in `handmade_queue.txt` are always rendered first. When the list is empty, Gemini writes a new story.

Rendering runs on GitHub's CPU, so a 50–60 second story takes a while, and runs can last up to 150 minutes.

Moves in the library:
- Places: street, home, school, stage, road, park (day or night).
- Cameras: wide, medium, close, low, high, orbit, follow.
- Effects: sparkle, poof, flash, glow, gray.
- Actions: idle, walk, run, talk, cheer, wave, point, sad, cry, shock, laugh, fall, jump, hug, think, dance.


## Stickman style

Stick figures and scenes drawn in code (`agents/stickman_template.html`): free, no image API. The AI writes the
story (Hindi narration, scene settings, characters, speech bubbles); the engine draws it, adds the voice, captions,
score and sound effects.

- Short (vertical, 30-45 s): `python run.py stickman`, or put `stickman` in `daily.slots`.
- Long (horizontal, `video.long_minutes` = 5-10 min, real thumbnail, YouTube only): `python run.py stickman-long`.
  The story is written as an outline, then 10-14 scenes per part. Rendering ~10k frames takes a while.
- From GitHub Actions: run the workflow with task `stickman` or `stickman-long`.
- Settings: the `stickman:` section of `config/channel.yaml`. The daily slots and upload privacy are unchanged.
