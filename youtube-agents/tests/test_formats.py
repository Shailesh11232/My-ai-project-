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
    def test_every_rotation_entry_exists(self):
        self.assertTrue(set(formats.ROTATION) <= set(formats.BY_KEY))

    def test_rotation_keeps_only_the_formats_that_get_views_and_never_repeats_back_to_back(self):
        # Dec 19 review: only magic-rule (avg 1,120) and family comedy (avg 609) passed 1,000 views; whodunit,
        # spooky, clever trick, karma, underdog, plot twist and sacrifice averaged under 200, so they are out
        rot = formats.ROTATION
        self.assertEqual(set(rot), {"magic_rule", "comedy"})
        for key in ("mystery", "spooky", "clever", "karma", "underdog", "plot_twist", "sacrifice"):
            self.assertNotIn(key, rot)
        wrapped = rot + rot[:1]
        self.assertFalse(any(a == b for a, b in zip(wrapped, wrapped[1:])))

    def test_next_format_walks_the_rotation_and_wraps(self):
        with tempfile.TemporaryDirectory() as tmp, mock.patch.object(formats, "STATE_FILE", Path(tmp) / "state.json"):
            keys = [formats.next_format()["key"] for _ in range(len(formats.ROTATION) + 2)]
        self.assertEqual(keys, formats.ROTATION + formats.ROTATION[:2])

    def test_the_magic_rule_brief_asks_for_the_consequence_title(self):
        self.assertIn("वादा तोड़ा तो परछाई भागी", formats.BY_KEY["magic_rule"]["brief"])


class LoopTests(unittest.TestCase):
    def test_every_prompt_carries_the_dopamine_loop_and_its_experiment(self):
        with tempfile.TemporaryDirectory() as tmp, mock.patch.object(formats, "STATE_FILE", Path(tmp) / "state.json"), \
                mock.patch.object(formats, "recent_stories", return_value=[]):
            fmt = formats.next_format()
            block = formats.prompt_block(fmt)
        self.assertIn(fmt["loop"], formats.LOOP_BY_KEY)
        for step in ("STAKES", "BIG QUESTION", "HEAD FAKE", "REHOOK", "CASCADE"):
            self.assertIn(step, block)
        self.assertIn(f"LOOP EXPERIMENT FOR THIS VIDEO ({fmt['loop']})", block)

    def test_loop_variants_rotate_independently_and_meet_every_format(self):
        with tempfile.TemporaryDirectory() as tmp, mock.patch.object(formats, "STATE_FILE", Path(tmp) / "state.json"):
            picks = [formats.next_format() for _ in range(len(formats.ROTATION) * len(formats.LOOP_VARIANTS))]
        self.assertEqual([p["loop"] for p in picks[:len(formats.LOOP_VARIANTS)]], [v["key"] for v in formats.LOOP_VARIANTS])
        pairs = {(p["key"], p["loop"]) for p in picks}
        self.assertEqual(len(pairs), len(set(formats.ROTATION)) * len(formats.LOOP_VARIANTS))
        self.assertNotIn("loop", formats.BY_KEY["comedy"])   # the shared format dicts are not modified
        self.assertGreaterEqual(len(formats.LOOP_VARIANTS), 4)


class LoopReviewTests(unittest.TestCase):
    def _queue(self, tmp, reels):
        q = Path(tmp) / "queue"
        for i, (loop, views, watch, shares) in enumerate(reels):
            (q / str(i)).mkdir(parents=True)
            formats.write_json(q / str(i) / "meta.json", {"loop": loop, "duration_seconds": 40,
                               "instagram_stats": {"views": views, "avg_watch_s": watch, "shares": shares, "saves": 0}})
        return q

    def test_too_little_data_changes_nothing(self):
        with tempfile.TemporaryDirectory() as tmp, \
                mock.patch.object(formats, "QUEUE", self._queue(tmp, [("cascade", 500, 20, 1)] * 3)), \
                mock.patch.object(formats, "VARIANTS_FILE", Path(tmp) / "v.json"):
            note = formats.review_loops(lambda p, s: self.fail("must not ask"))
            self.assertIn("not enough data", note)
            self.assertFalse((Path(tmp) / "v.json").exists())

    def test_worst_variant_is_retired_and_a_new_one_rotates_in(self):
        reels = ([("cascade", 900, 25, 5)] * 3 + [("cold_open", 600, 18, 2)] * 3 + [("promise", 200, 6, 0)] * 3
                 + [("open_end", 10, 1, 0)] * 5)   # open_end: too few views to count
        with tempfile.TemporaryDirectory() as tmp, mock.patch.object(formats, "QUEUE", self._queue(tmp, reels)), \
                mock.patch.object(formats, "VARIANTS_FILE", Path(tmp) / "v.json"), \
                mock.patch.object(formats, "STATE_FILE", Path(tmp) / "state.json"):
            note = formats.review_loops(lambda p, s: formats.NewVariant(key="Liar Narrator", rule="The narrator lies."))
            keys = [v["key"] for v in formats.active_variants()]
            loops = {formats.next_format()["loop"] for _ in range(len(keys))}
            saved = formats.read_json(Path(tmp) / "v.json", {})
            new_block, retired_block = formats.loop_block("liar_narrator"), formats.loop_block("promise")
        self.assertIn("retired **promise**", note)
        self.assertNotIn("promise", keys)
        self.assertIn("liar_narrator", keys)
        self.assertEqual(len(keys), len(formats.LOOP_VARIANTS))
        self.assertEqual(loops, set(keys))
        self.assertEqual(saved["best_so_far"], "cascade")
        self.assertEqual(saved["retired"][0]["key"], "promise")
        self.assertIn("The narrator lies.", new_block)
        self.assertIn("LOOP EXPERIMENT FOR THIS VIDEO (promise)", retired_block)   # older videos' keys still resolve

    def test_likes_stand_in_for_views_without_the_insights_permission(self):
        q = Path(tempfile.mkdtemp()) / "queue"
        (q / "a").mkdir(parents=True)
        formats.write_json(q / "a" / "meta.json", {"loop": "cascade", "instagram_stats": {"likes": 4, "comments": 0}})
        with mock.patch.object(formats, "QUEUE", q):
            self.assertEqual(formats.loop_scores()["cascade"]["median_views"], 4 * formats.LIKES_TO_VIEWS)



class SpokenNamesTests(unittest.TestCase):
    def test_cast_ids_never_reach_the_narration(self):
        from agents.blocky import spoken_names
        self.assertEqual(spoken_names("डर के मारे बी1 ने झूठ बोला"), "डर के मारे मोंटी ने झूठ बोला")
        self.assertEqual(spoken_names("B1 ran, tf2 laughed"), "मोंटी ran, सोनू laughed")
        self.assertEqual(spoken_names("बी12 और ab1 वैसे ही"), "बी12 और ab1 वैसे ही")


if __name__ == "__main__":
    unittest.main()
