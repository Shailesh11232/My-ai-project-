"""Reads viewer messages (YouTube live chat, Twitch chat, or typed in the console)."""

import queue
import random
import socket
import sys
import threading
import time
from dataclasses import dataclass, field


@dataclass
class Message:
    author: str
    text: str
    source: str            # youtube | twitch | console | mic
    at: float = field(default_factory=time.time)


class ChatReader:
    def __init__(self, cfg, inbox: "queue.Queue[Message]"):
        self.cfg = cfg
        self.inbox = inbox
        self.source = cfg.get("source", "none")

    def start(self):
        target = {"console": self._console, "youtube": self._youtube, "twitch": self._twitch}.get(self.source)
        if target:
            threading.Thread(target=target, daemon=True, name="chat").start()

    # --- console: type a message to test, like  Riya: tell me a story ---
    def _console(self):
        print("\nType a chat message and press Enter (for example:  Riya: ek kahani sunao)\n")
        for line in sys.stdin:
            line = line.strip()
            if not line:
                continue
            author, _, text = line.partition(":") if ":" in line else ("Tester", "", line)
            self.inbox.put(Message(author.strip() or "Tester", text.strip(), "console"))

    # --- YouTube: reads the public live chat, no API key needed ---
    def _youtube(self):
        video_id = (self.cfg.get("youtube_video_id") or "").strip()
        if "v=" in video_id:
            video_id = video_id.split("v=")[1].split("&")[0]
        if "/live/" in video_id:
            video_id = video_id.split("/live/")[1].split("?")[0]
        if not video_id:
            print("[chat] Set chat.youtube_video_id in config.yaml to read YouTube chat.")
            return
        try:
            import pytchat
        except ImportError:
            print("[chat] pytchat is not installed. Run:  pip install pytchat")
            return
        while True:
            try:
                chat = pytchat.create(video_id=video_id, interruptable=False)
                print(f"[chat] Reading YouTube live chat of {video_id}")
                while chat.is_alive():
                    for c in chat.get().sync_items():
                        self.inbox.put(Message(c.author.name, c.message, "youtube"))
                    time.sleep(1)
                print("[chat] YouTube chat ended or is off (Made for kids streams have no chat). Retrying in 30 s.")
            except Exception as e:  # network hiccups, stream not live yet
                print(f"[chat] YouTube chat error: {e}. Retrying in 30 s.")
            time.sleep(30)

    # --- Twitch: anonymous read-only connection, no login needed ---
    def _twitch(self):
        channel = (self.cfg.get("twitch_channel") or "").strip().lower().lstrip("#")
        if not channel:
            print("[chat] Set chat.twitch_channel in config.yaml to read Twitch chat.")
            return
        while True:
            try:
                sock = socket.create_connection(("irc.chat.twitch.tv", 6667), timeout=330)
                nick = "justinfan%d" % random.randint(10000, 99999)
                sock.sendall(f"PASS SCHMOOPIIE\r\nNICK {nick}\r\nJOIN #{channel}\r\n".encode())
                print(f"[chat] Reading Twitch chat of #{channel}")
                buf = ""
                while True:
                    data = sock.recv(4096).decode("utf-8", "ignore")
                    if not data:
                        break
                    buf += data
                    *lines, buf = buf.split("\r\n")
                    for line in lines:
                        if line.startswith("PING"):
                            sock.sendall(b"PONG :tmi.twitch.tv\r\n")
                        elif " PRIVMSG " in line:
                            author = line[1:].split("!", 1)[0]
                            text = line.split(" PRIVMSG ", 1)[1].split(" :", 1)[1]
                            self.inbox.put(Message(author, text, "twitch"))
            except OSError as e:
                print(f"[chat] Twitch connection lost ({e}). Reconnecting in 10 s.")
            time.sleep(10)


class ChatPicker:
    """Chooses which waiting message Bittu answers next."""

    def __init__(self, safety, cooldown=45, keep=25):
        self.safety = safety
        self.cooldown = cooldown
        self.keep = keep
        self.waiting = []
        self.last_answered = {}
        self.story_requests = []

    def add(self, msg: Message):
        reason = self.safety.check_viewer(msg.author, msg.text)
        if reason:
            print(f"[skip] {msg.author}: ({reason})")
            return
        text = msg.text.strip()
        if text.lower().startswith("!story"):
            topic = text[6:].strip()
            if topic:
                self.story_requests.append((msg.author, topic))
                self.story_requests = self.story_requests[-5:]
            return
        if text.startswith("!"):
            return  # other bot commands
        self.waiting.append(msg)
        self.waiting = self.waiting[-self.keep:]

    def next(self):
        now = time.time()
        # Drop messages older than 90 s: the viewer has moved on.
        self.waiting = [m for m in self.waiting if now - m.at < 90]
        ready = [m for m in self.waiting
                 if m.source in ("mic", "console") or now - self.last_answered.get(m.author, 0) > self.cooldown]
        if not ready:
            return None
        # Owner on the mic first, then questions, then the newest message.
        ready.sort(key=lambda m: (m.source == "mic", "?" in m.text, m.at), reverse=True)
        pick = ready[0]
        self.waiting.remove(pick)
        self.last_answered[pick.author] = now
        return pick

    def next_story_topic(self):
        return self.story_requests.pop(0) if self.story_requests else None
