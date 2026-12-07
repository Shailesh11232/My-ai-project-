"""The story-format rotation: every format is used, the proven magic-rule hook comes every third story, never twice in a row.

Run from the youtube-agents folder:   python -m unittest discover -s tests -v
"""
import sys
import tempfile
import unittest
from collections import Counter
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from agents import formats  # noqa: E402


class RotationTests(unittest.TestCase):
    def test_every_format_is_in_the_rotation_and_every_entry_exists(self):
        self.assertEqual(set(formats.ROTATION), set(formats.BY_KEY))

    def test_magic_rule_is_every_third_story_and_never_back_to_back(self):
        rot = formats.ROTATION
        self.assertEqual(Counter(rot)["magic_rule"], 6)
        self.assertEqual([i for i, k in enumerate(rot) if k == "magic_rule"], [0, 3, 6, 9, 12, 15])
        wrapped = rot + rot[:1]
        self.assertFalse(any(a == b for a, b in zip(wrapped, wrapped[1:])))

    def test_next_format_walks_the_rotation_and_wraps(self):
        with tempfile.TemporaryDirectory() as tmp, mock.patch.object(formats, "STATE_FILE", Path(tmp) / "state.json"):
            keys = [formats.next_format()["key"] for _ in range(len(formats.ROTATION) + 2)]
        self.assertEqual(keys, formats.ROTATION + formats.ROTATION[:2])

    def test_the_magic_rule_brief_asks_for_the_consequence_title(self):
        self.assertIn("वादा तोड़ा तो परछाई भागी", formats.BY_KEY["magic_rule"]["brief"])


if __name__ == "__main__":
    unittest.main()
