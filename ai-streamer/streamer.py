#!/usr/bin/env python3
"""Bittu Live: an offline AI voice character that streams with you.

    python streamer.py            normal run (uses config.yaml)
    python streamer.py --test     no AI or voice needed: checks the overlay and chat
"""

import argparse
import pathlib
import queue
import random
import sys
import threading
import time
import uuid

import yaml

from live.brain import make_brain, pick_idle
from live.chat import ChatPicker, ChatReader
from live.overlay import Overlay
from live.safety import Safety
from live.voice import Voice

HERE = pathlib.Path(__file__).resolve().parent


def load_config(path):
    with open(path, encoding="utf-8") as f:
        return yaml.safe_load(f)


class Streamer:
    def __init__(self, cfg):
        self.cfg = cfg
        char = cfg["character"]
        self.name = char["name"]
        self.lang = char.get("language", "hindi")
        self.owner = cfg.get("ears", {}).get("your_name", "Owner")
        self.safety = Safety(cfg.get("safety", {}).get("extra_blocked_words"), self.lang)
        self.brain = make_brain(cfg["brain"], char, cfg.get("overlay", {}), self.owner)
        audio_dir = HERE / "audio_cache"
        self.voice = Voice(cfg["voice"], HERE, audio_dir)
        self.overlay = Overlay(cfg.get("overlay", {}), audio_dir, self.name)
        self.inbox = queue.Queue()
        self.picker = ChatPicker(self.safety, cfg["chat"].get("user_cooldown_seconds", 45))
        self.speaking = threading.Event()
        self.idle_cfg = cfg.get("idle", {})
        self.last_spoke = time.time()
        self.last_idle = None
        self.topics = list(self.idle_cfg.get("story_topics") or ["a kind child in a small town"])
        random.shuffle(self.topics)

    def start(self):
        problem = self.brain.check()
        if problem:
            raise SystemExit(problem)
        url = self.overlay.start()
        ChatReader(self.cfg["chat"], self.inbox).start()
        if self.cfg.get("ears", {}).get("mic"):
            from live.ears import Ears
            Ears(self.cfg["ears"], self.inbox, self.speaking).start()
        print(f"\n{self.name} is live!")
        print(f"  OBS: add a Browser Source with URL {url}  (size 1080 x 1920 for Shorts, 1920 x 1080 for normal)")
        print(f"  Preview: open {url} in Chrome and click once to allow sound.")
        print("  Stop: press Ctrl+C\n")
        self.say(self._hello(), None)
        while True:
            try:
                self.step()
            except KeyboardInterrupt:
                raise
            except Exception as e:  # keep the stream going whatever happens
                print(f"[error] {type(e).__name__}: {e}")
                self.overlay.send({"type": "idle"})
                time.sleep(3)

    def _hello(self):
        return {
            "hindi": f"नमस्ते दोस्तों! मैं हूँ {self.name}, और आज हम करेंगे ढेर सारी मस्ती, कहानियाँ और पहेलियाँ!",
            "hinglish": f"Namaste doston! Main hoon {self.name}, aur aaj hum karenge dher saari masti, kahaniyan aur paheliyan!",
        }.get(self.lang, f"Hello friends! I am {self.name}, and today we will have stories, riddles and lots of fun!")

    def step(self):
        while True:
            try:
                self.picker.add(self.inbox.get_nowait())
            except queue.Empty:
                break

        msg = self.picker.next()
        if msg:
            name = self.owner if msg.source == "mic" else self.safety.safe_name(msg.author)
            shown = {"name": name, "text": msg.text}
            self.overlay.send({"type": "thinking", "from": shown})
            print(f"[{msg.source}] {name}: {msg.text}")
            text = self.brain.reply(name, msg.text, from_owner=msg.source == "mic")
            self.say(text, shown)
            return

        request = self.picker.next_story_topic()
        if request:
            author, topic = request
            name = self.safety.safe_name(author)
            shown = {"name": name, "text": f"!story {topic}"}
            self.overlay.send({"type": "thinking", "from": shown})
            self.say(self.brain.task("story", topic), shown)
            return

        if time.time() - self.last_spoke >= self.idle_cfg.get("after_seconds", 20):
            kind = pick_idle(self.idle_cfg.get("activities", ["story", "paheli"]), self.last_idle)
            self.last_idle = kind
            topic = ""
            if kind == "story":
                topic = self.topics.pop(0)
                self.topics.append(topic)
            self.overlay.send({"type": "thinking", "from": None})
            print(f"[idle] {kind} {topic}")
            self.say(self.brain.task(kind, topic), None)
            return

        time.sleep(0.2)

    def say(self, text, shown):
        text = self.safety.clean_reply(text)
        print(f"{self.name}: {text}\n")
        try:
            audio, seconds = self.voice.say(text)
        except Exception as e:  # e.g. no internet for the online voice: show subtitles only
            print(f"[voice] {type(e).__name__}: {e}")
            audio, seconds = None, max(2.5, 0.4 * len(text.split()))
        say_id = uuid.uuid4().hex[:8]
        self.speaking.set()
        try:
            self.overlay.send({"type": "say", "id": say_id, "text": text, "from": shown,
                               "audio": f"/audio/{audio}" if audio else None, "seconds": seconds})
            if audio and self.overlay.has_viewers():
                # wait for the page to finish playing (plus room for a slow start)
                self.overlay.wait_done(say_id, seconds + 6)
            else:
                time.sleep(seconds)
            time.sleep(0.4)
        finally:
            self.speaking.clear()
            self.overlay.send({"type": "idle"})
            self.last_spoke = time.time()


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")   # Hindi in the Windows console
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--config", default=str(HERE / "config.yaml"))
    ap.add_argument("--test", action="store_true", help="canned answers, no voice, chat typed in the console")
    args = ap.parse_args()
    cfg = load_config(args.config)
    if args.test:
        cfg["brain"]["engine"] = "mock"
        cfg["voice"]["engine"] = "none"
        cfg["chat"]["source"] = "console"
        cfg.setdefault("ears", {})["mic"] = False
    try:
        Streamer(cfg).start()
    except KeyboardInterrupt:
        print("\nBye! Stream stopped.")


if __name__ == "__main__":
    main()
