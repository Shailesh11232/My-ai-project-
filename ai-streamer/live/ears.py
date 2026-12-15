"""Bittu's ears: listens to your microphone and writes down what you say (offline, Whisper)."""

import threading
import time

from .chat import Message


class Ears:
    RATE = 16000

    def __init__(self, cfg, inbox, speaking: threading.Event):
        self.cfg = cfg
        self.inbox = inbox
        self.speaking = speaking      # set while Bittu talks, so he does not hear himself
        self.name = cfg.get("your_name", "Owner")

    def start(self):
        try:
            import numpy  # noqa: F401
            import sounddevice  # noqa: F401
            from faster_whisper import WhisperModel
        except ImportError:
            raise SystemExit("Mic needs extra parts. Run:  pip install faster-whisper sounddevice numpy")
        print(f"[ears] Loading Whisper '{self.cfg.get('whisper_model', 'small')}' (first time downloads it)...")
        try:
            self.model = WhisperModel(self.cfg.get("whisper_model", "small"), device="auto", compute_type="int8")
        except Exception:
            self.model = WhisperModel(self.cfg.get("whisper_model", "small"), device="cpu", compute_type="int8")
        threading.Thread(target=self._listen, daemon=True, name="ears").start()

    def _listen(self):
        import numpy as np
        import sounddevice as sd

        level = float(self.cfg.get("loudness", 0.015))
        block = int(self.RATE * 0.1)          # 100 ms pieces
        voiced, quiet, talking = [], 0, False
        print(f"[ears] Listening. Talk to Bittu any time, {self.name}!")
        with sd.InputStream(samplerate=self.RATE, channels=1, dtype="float32", blocksize=block) as mic:
            while True:
                chunk, _ = mic.read(block)
                chunk = chunk[:, 0]
                if self.speaking.is_set():
                    voiced, quiet, talking = [], 0, False
                    continue
                loud = float(np.sqrt(np.mean(chunk ** 2))) > level
                if loud:
                    talking, quiet = True, 0
                if talking:
                    voiced.append(chunk)
                    quiet = 0 if loud else quiet + 1
                    long_enough = len(voiced) > 300            # 30 s max
                    if quiet >= 8 or long_enough:              # 0.8 s of silence = you finished
                        audio = np.concatenate(voiced)
                        voiced, quiet, talking = [], 0, False
                        if len(audio) > self.RATE * 0.6:
                            self._hear(audio)

    def _hear(self, audio):
        segments, _ = self.model.transcribe(audio, language=self.cfg.get("language", "hi"),
                                            vad_filter=True, beam_size=1)
        text = " ".join(s.text.strip() for s in segments).strip()
        if len(text) > 1:
            print(f"[ears] {self.name}: {text}")
            self.inbox.put(Message(self.name, text, "mic", time.time()))
