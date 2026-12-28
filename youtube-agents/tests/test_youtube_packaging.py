"""Checks for the YouTube packaging fix (28 Dec 2026): hook-only Shorts titles,
hook-first descriptions with a subscribe prompt, and idempotent re-polishing.

Run from the youtube-agents folder:   python -m unittest discover -s tests -v
"""
import copy
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from agents import seo  # noqa: E402

CFG = {
    "format": "shorts",
    "channel": {"handle": "@TheVideoVaultAi"},
    "seo": {
        "keyword": "Hindi Story",
        "keyword_variants": ["story", "kahani", "कहानी"],
        "description_intro": "शर्मा परिवार की एक नई कहानी ✨ Hindi Story।",
        "hashtags": ["#shorts", "#HindiStory", "#StoryTime"],
        "tags": ["hindi story", "इस शहर में"],
    },
}


def meta(**kw):
    base = {"title": "इस शहर में झूठ बोलो और पत्थर बन जाओ! 😱 | Hindi Story #shorts",
            "description": "रोहन ने झूठ बोला… फिर क्या हुआ?\nतुम सच बोलते या छुपाते?",
            "tags": ["सच बोलना", "sach bolna"]}
    base.update(kw)
    return base


class TitleTests(unittest.TestCase):
    def test_shorts_title_is_hook_only(self):
        out = seo.polish(meta(), copy.deepcopy(CFG))
        self.assertEqual(out["title"], "इस शहर में झूठ बोलो और पत्थर बन जाओ! 😱")
        self.assertNotIn("#shorts", out["title"])
        self.assertLessEqual(len(out["title"]), 60)

    def test_long_title_keeps_keyword_within_cap(self):
        out = seo.polish(meta(long_story=True), copy.deepcopy(CFG))
        self.assertTrue(out["title"].endswith("| Hindi Story"))
        self.assertLessEqual(len(out["title"]), 70)


class DescriptionTests(unittest.TestCase):
    def test_hook_first_then_subscribe_then_intro_then_hashtags(self):
        out = seo.polish(meta(), copy.deepcopy(CFG))
        lines = [ln for ln in out["description"].split("\n") if ln.strip()]
        self.assertTrue(lines[0].startswith("रोहन ने झूठ बोला"))
        self.assertIn("Subscribe करो @TheVideoVaultAi", out["description"])
        self.assertLess(out["description"].index("Subscribe करो"),
                        out["description"].index("#shorts"))

    def test_polish_is_idempotent(self):
        once = seo.polish(meta(), copy.deepcopy(CFG))
        twice = seo.polish(copy.deepcopy(once), copy.deepcopy(CFG))
        self.assertEqual(once["title"], twice["title"])
        self.assertEqual(once["description"], twice["description"])
        self.assertEqual(once["tags"], twice["tags"])


if __name__ == "__main__":
    unittest.main()
