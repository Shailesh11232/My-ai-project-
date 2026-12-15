"""Bittu's voice: turns text into an audio file the overlay plays.

piper = free offline voice (runs on your PC)
edge  = Microsoft online voice, the same one as your videos (needs internet)
none  = no audio, only subtitles
"""

import asyncio
import pathlib
import time
import uuid
import wave


class Voice:
    def __init__(self, cfg, base_dir, out_dir):
        self.engine = cfg.get("engine", "piper")
        self.cfg = cfg
        self.out = pathlib.Path(out_dir)
        self.out.mkdir(parents=True, exist_ok=True)
        self._piper = None
        if self.engine == "piper":
            model = pathlib.Path(cfg.get("piper_model", ""))
            if not model.is_absolute():
                model = pathlib.Path(base_dir) / model
            if not model.exists():
                raise SystemExit(f"Voice file not found: {model}\nRun once:  python setup_voice.py")
            try:
                from piper import PiperVoice
            except ImportError:
                raise SystemExit("Piper is not installed. Run:  pip install -r requirements.txt")
            self._piper = PiperVoice.load(str(model))
        elif self.engine == "edge":
            try:
                import edge_tts  # noqa: F401
            except ImportError:
                raise SystemExit("edge-tts is not installed. Run:  pip install edge-tts")

    def say(self, text):
        """Make the audio. Returns (file name or None, seconds)."""
        self._cleanup()
        name = uuid.uuid4().hex[:10]
        if self.engine == "piper":
            path = self.out / (name + ".wav")
            self._say_piper(text, path)
            with wave.open(str(path), "rb") as w:
                return path.name, w.getnframes() / float(w.getframerate())
        if self.engine == "edge":
            path = self.out / (name + ".mp3")
            import edge_tts
            comm = edge_tts.Communicate(text, self.cfg.get("edge_voice", "hi-IN-MadhurNeural"),
                                        rate=self.cfg.get("edge_rate", "+0%"))
            try:
                asyncio.run(comm.save(str(path)))
            except Exception:
                path.unlink(missing_ok=True)
                raise
            # edge-tts mp3 is 48 kbit/s = 6000 bytes a second
            return path.name, path.stat().st_size / 6000.0
        # none: about 0.4 s a word, so subtitles stay on screen long enough to read
        return None, max(2.5, 0.4 * len(text.split()))

    def _say_piper(self, text, path):
        speed = float(self.cfg.get("piper_speed", 1.0)) or 1.0
        with wave.open(str(path), "wb") as wav:
            if hasattr(self._piper, "synthesize_wav"):     # piper-tts 1.3 and newer
                from piper import SynthesisConfig
                self._piper.synthesize_wav(text, wav, syn_config=SynthesisConfig(length_scale=1.0 / speed))
            else:                                          # older piper-tts
                self._piper.synthesize(text, wav, length_scale=1.0 / speed)

    def _cleanup(self, keep_seconds=300):
        """Delete old audio files so the folder does not fill up during long streams."""
        now = time.time()
        for f in self.out.glob("*.*"):
            try:
                if now - f.stat().st_mtime > keep_seconds:
                    f.unlink()
            except OSError:
                pass
