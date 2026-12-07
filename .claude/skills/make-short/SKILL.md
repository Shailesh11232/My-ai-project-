---
name: make-short
description: Make a hand-crafted blocky-3D "In this town..." kids' story Short (best quality) - research a topic, write the story (Hindi or English), direct and check every shot, then queue it so the GitHub agents render, post and track it. Use when the user types /make-short or asks for a new hand-made blocky story video.
argument-hint: "[hindi|english] [optional topic idea]"
---

# /make-short: hand-made blocky story (option C)

Arguments: `$ARGUMENTS`
- First word `hindi`/`hi`/`हिंदी` means Hindi; `english`/`en` means English. Missing means Hindi.
- Anything after it is a topic hint for the researcher (may be empty: the researcher picks).

All story work happens in `youtube-agents/blocky/` (the 3D engine: `build.mjs`, `scene.html`, `stories/`, `runs/`).
Run steps 1-4 automatically without asking the user anything. Post one short line per finished step. Keep a task list.

Automatic stories (option B) are written by Gemini on GitHub with the simpler move library (`library.shots.js`).
Hand-made stories from this skill get their own choreography and go to the front of the queue.

## 1. Research: subagent `story-researcher`
Prompt it with: language, topic hint (or "none, pick the best"), today's date, and "write runs/<name>/research.md".
Take the `name` it returns. Check that `runs/<name>/research.md` exists and that `stories/<name>.mjs` does NOT
already exist (if it does, ask the researcher for a different name).

## 2. Story: subagent `story-writer`
Prompt: name, language, path of the brief. Then validate it yourself (from `youtube-agents/blocky/`):
```
node --input-type=module -e "const {STORY}=await import('./stories/<name>.mjs'); console.log(STORY.lines.length, STORY.lines.map(l=>l.shot).join(','))"
```
and check `runs/<name>/upload.json` parses. The writer's validation also prints the word count: more than 95
spoken words means a video over 45 s, which our Reels data says viewers leave. If something is wrong, send the error
back to the same writer (SendMessage).

## 3. Direction: subagent `shot-director`
Prompt: name and "write stories/<name>.shots.js, render --shots stills, review every image, fix, max 4 rounds".
Afterwards look at 3-4 of the final `work/<name>/shot_*.jpg` yourself (hook, twist, magic moment, last shot).
If one is clearly broken, send that concrete problem back to the director once.

Rendering needs Node 22+, ffmpeg, Python with `edge-tts`, and Chrome/Edge (or Playwright's Chromium: set `CHROME`
to its path). On Linux the engine adds `--no-sandbox` and uses `python3` automatically.

## 4. Optional preview render
If the user wants to see the whole video first: run `STORY=<name> node build.mjs` in the background (several minutes),
then show 2-3 frames (`ffmpeg -ss <t> -i <out>.mp4 -frames:v 1 frame.jpg`). Delete the local mp4 afterwards
(renders are git-ignored; GitHub renders its own copy).

## 5. Queue it for GitHub
1. Add the story name on its own line to `youtube-agents/blocky/handmade_queue.txt`.
2. Commit `youtube-agents/blocky/stories/<name>.*`, `youtube-agents/blocky/runs/<name>/` and `handmade_queue.txt`,
   push the working branch, and (if the user asks) open a pull request for them to merge.
3. Once it's on `main`, the next blocky slot of the daily video runs renders it first (before any Gemini story),
   puts it in Releases with the title, description and tags, and `upload` posts it (as private until Google
   approves the app). To render it right away: GitHub → Actions → YouTube agents → Run workflow → `create`.

Never upload anything yourself from this skill: posting happens through the agents' `upload` command, which the
user starts (or schedules).

## Final report
Name, language, title, number of shots, director verdicts, and that it is queued (or the pull request link).
