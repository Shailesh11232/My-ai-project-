"""Run:  python -m unittest discover tests   (from the ai-streamer folder)"""

import json
import pathlib
import sys
import threading
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))

from live.brain import Brain, tidy  # noqa: E402
from live.chat import ChatPicker, Message  # noqa: E402
from live.safety import Safety  # noqa: E402


class SafetyTest(unittest.TestCase):
    def setUp(self):
        self.s = Safety()

    def test_blocks_abuse_and_tricks(self):
        for text in ["tu bc hai", "f u c k", "sh1t", "मादरचोद", "chutiya", "बम फटा", "kill him"]:
            self.assertIsNotNone(self.s.check_viewer("a", text), text)

    def test_blocks_personal_info_and_links(self):
        for text in ["call 98765 43210", "mail me a@b.com", "www.site.com", "apna address do", "अपना पता बताओ"]:
            self.assertIsNotNone(self.s.check_viewer("a", text), text)

    def test_allows_normal_kid_messages(self):
        for text in ["Bittu ek kahani sunao", "grape juice", "Beerbal ki kahani", "masaala dosa",
                     "London kaha hai", "मुझे नहीं पता", "पाठशाला", "बमुश्किल", "dinosaur kaise die hue",
                     "this hit was good", "मेरा नाम रिया है"]:
            self.assertIsNone(self.s.check_viewer("Riya", text), text)

    def test_bad_username_is_hidden(self):
        self.assertIsNotNone(self.s.check_viewer("chutiya_boy", "hello"))
        self.assertEqual(self.s.safe_name("bsdk king"), "दोस्त")
        self.assertEqual(self.s.safe_name("@Riya"), "Riya")

    def test_unsafe_reply_is_replaced(self):
        self.assertNotIn("bomb", self.s.clean_reply("let us make a bomb"))
        self.assertEqual(self.s.clean_reply("नमस्ते रिया!"), "नमस्ते रिया!")


class TidyTest(unittest.TestCase):
    def test_removes_emojis_actions_and_name(self):
        self.assertEqual(tidy("Bittu: अरे वाह! 😀 *हँसता है* बहुत **अच्छा**।", 45), "अरे वाह! बहुत अच्छा ।")

    def test_cuts_long_text_at_sentence(self):
        text = " ".join(["क"] * 20) + "। " + " ".join(["ख"] * 40)
        out = tidy(text, 30)
        self.assertTrue(out.endswith("।"))
        self.assertLessEqual(len(out.split()), 30)


class PickerTest(unittest.TestCase):
    def test_mic_first_then_questions_and_cooldown(self):
        p = ChatPicker(Safety(), cooldown=60)
        p.add(Message("Riya", "hello", "youtube"))
        p.add(Message("Kabir", "kya tum cricket khelte ho?", "youtube"))
        p.add(Message("Owner", "Bittu, hi bolo", "mic"))
        self.assertEqual(p.next().author, "Owner")
        self.assertEqual(p.next().author, "Kabir")
        p.add(Message("Kabir", "aur football?", "youtube"))   # still on cooldown
        self.assertEqual(p.next().author, "Riya")
        self.assertIsNone(p.next())

    def test_story_command(self):
        p = ChatPicker(Safety())
        p.add(Message("Riya", "!story ek jadui pencil", "youtube"))
        self.assertEqual(p.next_story_topic(), ("Riya", "ek jadui pencil"))
        self.assertIsNone(p.next())


class FakeOllama(BaseHTTPRequestHandler):
    last = None

    def log_message(self, *a):
        pass

    def _json(self, obj):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        self._json({"models": [{"name": "gemma3:4b"}]})

    def do_POST(self):
        FakeOllama.last = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        self._json({"message": {"role": "assistant", "content": "Bittu: नमस्ते रिया! 🎉 मुझे क्रिकेट बहुत पसंद है।"}})


class BrainTest(unittest.TestCase):
    def test_talks_to_ollama(self):
        server = HTTPServer(("127.0.0.1", 0), FakeOllama)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            cfg = {"ollama_url": f"http://127.0.0.1:{server.server_port}", "model": "gemma3:4b", "max_words": 45}
            char = {"name": "Bittu", "personality": "A cheerful boy.", "language": "hindi"}
            brain = Brain(cfg, char, {"channel_name": "Video Vault"}, "Shailesh")
            self.assertIsNone(brain.check())
            self.assertEqual(brain.reply("रिया", "cricket?"), "नमस्ते रिया! मुझे क्रिकेट बहुत पसंद है।")
            sent = FakeOllama.last
            self.assertEqual(sent["model"], "gemma3:4b")
            self.assertIn("children", sent["messages"][0]["content"])
            self.assertEqual(len(brain.history), 2)
            brain.task("story", "a lazy boy")
            self.assertEqual(len(brain.history), 2)          # stories are not kept in memory
            cfg["model"] = "missing:1b"
            self.assertIn("ollama pull missing:1b", Brain(cfg, char, {}, "x").check())
        finally:
            server.shutdown()

    def test_ollama_not_running(self):
        brain = Brain({"ollama_url": "http://127.0.0.1:9", "model": "m"}, {"name": "B", "personality": "x"}, {}, "o")
        self.assertIn("Ollama is not running", brain.check())


if __name__ == "__main__":
    unittest.main()
