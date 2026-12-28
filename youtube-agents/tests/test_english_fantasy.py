"""English fantasy test slot (28 Dec 2026): Part numbering, 7-part stop,
per-video 21:30 publish target, and Hindi slots untouched.

Run from the youtube-agents folder:   python -m unittest discover -s tests -v
"""
import copy
import sys
import unittest
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from agents import formats, instagram, seo, uploader  # noqa: E402

IST = ZoneInfo("Asia/Kolkata")
CFG = {"format": "shorts", "channel": {"handle": "@TheVideoVaultAi"},
       "upload": {"publish_times": ["12:45", "19:45"], "publish_min_lead_minutes": 15,
                  "publish_late_grace_minutes": 120},
       "english_fantasy": {"enabled": True, "test_parts": 7, "publish_time": "21:30",
                           "seo": {"keyword": "English Fantasy Story",
                                   "keyword_variants": ["fantasy story"],
                                   "subscribe_line": "New part every day — Subscribe @TheVideoVaultAi 🔔",
                                   "description_intro": "The Emberless Heir — original English fantasy.",
                                   "hashtags": ["#shorts", "#FantasyStory"],
                                   "tags": ["english fantasy story"]}}}


class PartTests(unittest.TestCase):
    def test_parts_advance_without_touching_hindi_state(self):
        state = {"episodic_next": False, "hindi_series_part": 7}
        fmt = formats._english_episode(state)
        self.assertEqual(fmt["series_part"], 1)
        self.assertIn("Part 1", fmt["name"])
        self.assertEqual(state["english_fantasy_part"], 2)
        self.assertEqual(state["hindi_series_part"], 7)
        self.assertFalse(state["episodic_next"])

    def test_seven_beats_original_arc(self):
        self.assertEqual(len(formats.ENGLISH_FANTASY["beats"]), 7)
        self.assertIn("ash fox", formats.ENGLISH_FANTASY["bible"])


class PublishTargetTests(unittest.TestCase):
    def test_english_waits_to_2130_hindi_never_held_there(self):
        now = datetime(2026, 12, 29, 20, 30, tzinfo=IST)
        self.assertEqual(instagram.publish_wait_seconds(["21:30"], now, 150), 3600)
        # Hindi evening Reel ready late: config targets only, both passed -> post now
        self.assertEqual(instagram.publish_wait_seconds(["12:45", "19:45"], now, 150), 0)

    def test_youtube_english_schedules_2130_not_hindi_time(self):
        now = datetime(2026, 12, 29, 20, 30, tzinfo=IST)
        at = uploader.next_publish_time(copy.deepcopy(CFG), [], now=now,
                                        meta={"publish_target": "21:30"})
        self.assertEqual(at.astimezone(IST).strftime("%H:%M"), "21:30")

    def test_youtube_hindi_times_unchanged(self):
        now = datetime(2026, 12, 29, 11, 0, tzinfo=IST)
        at = uploader.next_publish_time(copy.deepcopy(CFG), [], now=now)
        self.assertEqual(at.astimezone(IST).strftime("%H:%M"), "12:45")


class PackagingTests(unittest.TestCase):
    def test_english_seo_idempotent(self):
        meta = {"title": "They Laughed at My Fox 😱 Part 1",
                "description": "My fox had no flame… then it ate the cursed fire.\nShould Ren run or fight?",
                "tags": ["ash fox"]}
        cfg = {**copy.deepcopy(CFG), "seo": CFG["english_fantasy"]["seo"]}
        once = seo.polish(copy.deepcopy(meta), copy.deepcopy(cfg))
        twice = seo.polish(copy.deepcopy(once), copy.deepcopy(cfg))
        self.assertEqual(once["title"], "They Laughed at My Fox 😱 Part 1")
        self.assertEqual(once["description"], twice["description"])
        self.assertIn("Subscribe @TheVideoVaultAi", once["description"])
        self.assertNotIn("Hindi", once["description"])


if __name__ == "__main__":
    unittest.main()
