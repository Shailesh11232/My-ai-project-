"""Checks for the manual long-story mode: it must never be posted to Instagram as a Reel,
and description chapters must start at 0:00 and increase.

Run from the youtube-agents folder:   python -m unittest discover -s tests -v
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from agents import blocky, instagram  # noqa: E402


class LongStoryEligibilityTests(unittest.TestCase):
    def test_long_story_is_never_an_instagram_reel(self):
        meta = {"status": "ready", "platform": "youtube", "long_story": True,
                "created_at": "2026-12-28T12:00:00"}
        self.assertFalse(instagram._eligible(meta, ""))

    def test_youtube_only_video_is_never_an_instagram_reel(self):
        meta = {"status": "uploaded", "platform": "youtube", "created_at": "2026-12-28T12:00:00"}
        self.assertFalse(instagram._eligible(meta, ""))

    def test_normal_reel_stays_eligible(self):
        meta = {"status": "ready", "created_at": "2026-12-28T12:00:00"}
        self.assertTrue(instagram._eligible(meta, ""))


class ChapterTimestampTests(unittest.TestCase):
    def test_chapters_start_at_zero_and_increase(self):
        chapters = [{"title": "शुरुआत", "word_fraction": 0},
                    {"title": "मोड़", "word_fraction": 0.5},
                    {"title": "अंत", "word_fraction": 0.9}]
        lines = blocky.chapter_timestamps(chapters, 540)
        self.assertEqual(lines[0], "0:00 शुरुआत")
        self.assertEqual(lines[1], "4:30 मोड़")
        self.assertEqual(lines[2], "8:06 अंत")


if __name__ == "__main__":
    unittest.main()
