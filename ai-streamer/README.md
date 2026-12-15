# Bittu Live: offline AI streamer for Video Vault

Bittu is a blocky 3D kid who goes live with you. He answers viewers' chat, tells "In this town..." style stories, asks paheliyan and shares fun facts, all in Hindi. When chat is quiet he keeps the show going by himself.

The AI brain, voice and ears run **on your own PC**. Nothing is paid for and nothing is sent to an AI company. Only the stream itself (OBS to YouTube) needs internet.

```
Viewer chat (YouTube/Twitch) ─┐
Your mic → Whisper (optional) ┼→ Safety filter → Local AI (Ollama) → Safety filter → Hindi voice (Piper)
Nobody talking → story/paheli ┘                                                       ↓
                                       OBS Browser Source: Bittu talks, lips move, subtitles → YouTube Live
```

## What you need

- A Windows, Mac or Linux PC. A graphics card with 8 GB (e.g. RTX 3060) makes answers fast. Without one it still works, just slower (5–15 s per answer).
- [Python 3.10+](https://www.python.org/downloads/) (on Windows tick "Add Python to PATH")
- [Ollama](https://ollama.com) (runs the AI)
- [OBS Studio](https://obsproject.com) (sends the stream to YouTube)

## Set up (one time)

1. Install Ollama, open it, then in a terminal run:
   ```
   ollama pull gemma3:4b
   ```
   (Got 12 GB+ graphics memory? `ollama pull gemma3:12b` speaks better Hindi. Then set `model: "gemma3:12b"` in `config.yaml`.)
2. Double-click **`start.bat`** (Windows) or run `./start.sh` (Mac/Linux). The first run installs everything and downloads the free Hindi voice (about 60 MB).

## Try it first (no AI needed)

```
start.bat --test
```
Open http://localhost:8765 in Chrome and click once. Type in the black window, for example `Riya: ek kahani sunao`, and see Bittu answer. Test mode uses canned lines and no voice.

## Go live with OBS

1. Run `start.bat`. You will see `Bittu is live!`.
2. In OBS: **Sources → + → Browser**
   - URL: `http://localhost:8765`
   - Width/Height: **1080 × 1920** for a vertical (Shorts) stream, or **1920 × 1080** for normal
   - Tick **"Control audio via OBS"** so Bittu's voice goes into the stream
3. In OBS **Settings → Stream** pick YouTube and connect your account, then **Start Streaming**.

Want Bittu on top of a game or a background video? Use `http://localhost:8765/?clear=1` for a see-through background.

## Ways to run the show

| Setting in `config.yaml` | What happens |
|---|---|
| `chat.source: youtube` + `youtube_video_id` | Bittu reads and answers your YouTube live chat (no API key needed) |
| `chat.source: twitch` + `twitch_channel` | Same for Twitch |
| `ears.mic: true` | You talk to Bittu on your mic and he answers like a co-host. Install the extras first: `pip install faster-whisper sounddevice numpy` |
| `chat.source: none` | A story and paheli show: Bittu tells stories from `idle.story_topics` by himself |

Viewers can type **`!story <topic>`**, for example `!story ek jadui pencil`, and Bittu makes up a story about it.

### Important: "Made for kids" and live chat

Your channel makes content for kids, so YouTube needs streams aimed at kids to be set as **Made for kids**, and **those streams have no live chat**. So on Video Vault the best shows are:

- **Story and paheli show** (`chat.source: none`): Bittu tells stories on his own. Kids answer paheliyan in their heads, or with mummy-papa.
- **Co-host show** (`ears.mic: true`): you talk with Bittu live, ask him for stories, and play games with him.

Use the chat modes only on a stream that is not aimed at kids (Twitch is 13+ only).

## Keeping it safe for kids

- Every viewer message is checked first. Abuse in English, Hindi and Hinglish (also written like `f u c k` or `sh1t`), links, phone numbers, emails, and questions about addresses or passwords are **ignored and never read out**. Bad usernames are replaced with "दोस्त".
- Bittu's instructions say his viewers are children. He avoids violence, romance, scary topics, money and personal details. If someone is sad or in trouble he tells them to talk to a parent or teacher.
- Every answer is checked again before he speaks. Anything unsafe is swapped for a friendly line.
- Each viewer is answered at most once every 45 s (`chat.user_cooldown_seconds`), and old messages are dropped.
- Add your own words to `safety.extra_blocked_words`.

No filter is perfect, and a local AI can still say something odd. **Watch your stream while it is live**, and do a private (unlisted) test stream before your first public one.

## Change Bittu

Everything is in `config.yaml`: his name, personality, language (`hindi`, `hinglish` or `english`), story topics, colours, and how soon he talks when chat is quiet.

**Voice options**
- `voice.engine: piper`: free and offline. Other Hindi voices: `python setup_voice.py --list`, then for example `python setup_voice.py hi_IN-priyamvada-medium`.
- `voice.engine: edge`: the **same Madhur voice as your videos** (`hi-IN-MadhurNeural`). It needs internet but sounds best.
- `voice.piper_speed` / `voice.edge_rate`: talking speed.

## Problems?

| You see | Fix |
|---|---|
| `Ollama is not running` | Open the Ollama app, or run `ollama serve` |
| `The AI model is not downloaded yet` | Run the `ollama pull ...` line it shows |
| `Voice file not found` | Run `python setup_voice.py` |
| Bittu talks but there is no sound in Chrome | Click the page once (browsers block sound until you click) |
| No sound in the stream | In the OBS Browser Source, tick "Control audio via OBS" |
| Answers are slow | Use a smaller model (`gemma3:1b`) or a PC with a graphics card |
| Bittu hears the fan (mic mode) | Raise `ears.loudness` to 0.03 |

## Files

| File | What it is |
|---|---|
| `streamer.py` | The main program |
| `config.yaml` | All settings |
| `live/brain.py` | Talks to the local AI, with the kid-safe instructions |
| `live/safety.py` | Filters chat and answers |
| `live/voice.py` | Piper (offline) or Edge (online) voice |
| `live/ears.py` | Microphone and Whisper (offline speech-to-text) |
| `live/chat.py` | Reads YouTube or Twitch chat and picks what to answer |
| `live/overlay.py`, `live/web/` | The animated Bittu page that OBS shows |
| `setup_voice.py` | Downloads a Hindi Piper voice |
| `tests/` | Checks: `python -m unittest discover tests` |
