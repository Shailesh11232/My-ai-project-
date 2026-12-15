# Social Hub

A simple social media manager that runs entirely in your browser. Plan, write, schedule and track posts for all your accounts in one place.

## Features

- **Accounts**: add X/Twitter, LinkedIn, Instagram, Facebook, Threads, TikTok, YouTube, Pinterest and Bluesky accounts
- **Compose**: write one post for several accounts at once, with live character limits and previews for each platform
- **Schedule**: pick a date and time; you get a browser notification when a post is due
- **Queue**: scheduled posts, drafts and published posts, filterable by account
- **Calendar**: month view of everything planned; click a day to schedule a post on it
- **Dashboard**: counts, what's coming up next, and posts per platform
- **Ideas**: a backlog of content ideas you can turn into posts
- **AI assistant**: optional. Paste an Anthropic API key and Claude will write posts, improve them, or suggest hashtags
- **Export / import**: back up all your data as a JSON file

## Run it

No install needed. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

To put it online for free, turn on GitHub Pages for this repository (Settings → Pages → deploy from branch).

## How posting works

"Post now" copies the text and opens each platform's composer (pre-filled where the platform allows it) so you can publish with one click. The post is then marked as published.

Posting to platforms automatically needs each platform's official API (OAuth sign-in, app review, and a server to run scheduled jobs). That's the natural next step if you want fully automatic publishing.

## Data and privacy

Everything is stored in your browser's local storage. Nothing is sent anywhere, except the AI requests, which go straight from your browser to Anthropic using your own key.

---

## YouTube Agents

The `youtube-agents/` folder holds an automated system that researches, makes, uploads and analyses YouTube videos using GitHub Actions. See [youtube-agents/README.md](youtube-agents/README.md).

---

## Bittu Live (AI live streamer)

An offline AI character that streams with you: answers chat, tells Hindi stories and paheliyan, with lip-synced voice in OBS. See [`ai-streamer/README.md`](ai-streamer/README.md).
