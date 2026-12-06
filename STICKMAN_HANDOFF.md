# Task: finish the stickman video style and add long (5-10 min) videos

Repo: Shailesh11232/My-ai-project-, branch `stickman-style`. Work in `youtube-agents/`.

## Already done
`agents/stickman_template.html` is a canvas renderer that draws everything in code (free, no image API).
- `init(data)` then `renderAt(t)` per frame, the same contract as `motion_template.html` and `illustrated_template.html`.
- `data = {scenes, brand, accent, landscape}`. `landscape: true` renders 1920x1080, otherwise 1080x1920.
- Each scene: `start`, `end`, `words` (same format as `motion.time_words`), `background`, `camera`, `particles`,
  `mood`, `focus`, `bubble` and `characters`.
  - `background`: park, street, night, home, bedroom, school, office, shop, village, stage
  - `camera`: zoom_in, zoom_out, close, shake, still
  - `particles`: none, rain, snow, fireflies, sparkle, leaves, confetti
  - `mood`: normal, dramatic, flashback
  - `focus`: a character name
  - `bubble`: `{who, text, thought}` or null
  - `characters`: list of `{name, look, color, x, from_x, action, face, emote, prop, facing, seed}`
    - `look`: man, woman, boy, girl, kid, old_man, old_woman
    - `x`, `from_x`: 0-1 across the frame. A walk or run moves the figure from `from_x` to `x`.
    - `action`: stand, walk, run, talk, wave, point, jump, celebrate, dance, sad, cry, angry, think, shocked,
      scared, laugh, give, hug, sit, fall, sleep
    - `face`: neutral, happy, laughing, sad, crying, angry, shocked, scared, sleepy
    - `emote`: none, exclaim, question, idea, heart, angry, sweat, zzz, music, sparkle
    - `prop`: none, phone, book, ball, money, gift, trophy, food, flower, chai, bag, umbrella, heart, letter
    - `facing`: auto, left, right
    - `seed`: any integer
- Tested in Playwright: no JS errors, and both vertical and horizontal frames look right.

## To do
1. **`agents/stickman.py`**, modelled on `agents/illustrated.py`:
   - A pydantic schema matching the scene fields above, using `Literal`s.
   - `write_story(cfg, fmt)` uses `channel_brief`, `formats.prompt_block`, `retention.rules()` and `ask_structured`.
     Hindi Devanagari narration of 6-12 words per scene. Bubble text of 6 words at most.
   - `render()`: per scene, voice with `motion.tts_words` (story_voice) and words with `motion.time_words`, audio
     with `illustrated.mix_audio`, then Playwright frames piped to ffmpeg, the same as `illustrated.render`.
     Clamp x to 0.12-0.88. Keep `from_x` equal to `x` unless the action is walk or run.
   - `create(cfg, post_notes, duration)` is the same flow as `illustrated.create`, with queue id prefix `st`,
     `data/stickman_done.json`, meta `style: "stickman"`, `retention.polish` with the hook, and `seo.polish` using
     the story_time seo settings. For the thumbnail, grab a frame at about 1.5 s.
2. **Long mode** (`cfg["format"] == "long"` or a `--long` flag):
   - `landscape: true`, length `video.long_minutes` (5-10 min).
   - Write the story in two steps so the JSON stays small. First an outline (title, description, tags,
     characters, 5-8 parts). Then 10-14 scenes per part, one `ask_structured` call per part.
   - No `#shorts`, `platform: "youtube"` (horizontal is not for Reels), and make a real thumbnail.jpg
     (frame + big title text) with `has_thumbnail: True`.
   - Log progress, because rendering about 10k frames is slow.
3. **Wiring**:
   - `daily.py`: add a `stickman` branch in `make()` that falls back to a story video if it fails.
   - `run.py`: add `stickman` to the `--style` choices, plus a `stickman-long` task (or `--long`).
   - `.github/workflows/youtube-agents.yml`: add the new task to the options.
   - `config/channel.yaml`: document the style and add a `stickman:` section (brand). Do NOT change
     `daily.slots` or the upload privacy without asking me.
   - `youtube-agents/README.md`: document the style.
4. **Test**: render one Short and one 5-min long video locally with a hand-written story if there is no AI key.
   Check frames and that audio and captions are in sync. Then commit to `stickman-style` and open a PR.
5. **Upload**: only after I watch the test video and say yes, run the upload with `privacy: private` first.

## Later (optional)
More code-drawn styles using the same template approach: chalkboard, line art, gold line art, comic book,
pixel art and flat vector (one CSS/canvas theme each).
