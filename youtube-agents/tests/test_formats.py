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

# Tests must not depend on the calendar or on what the agents last wrote:
# - next_format() gives some dates a special story (EPISODE_TEST, UTTARAYAN_2027), so the tests run on a plain day;
# - the weekly loop review rewrites data/loop_variants.json, so the tests start from the built-in LOOP_VARIANTS.
ORDINARY_DAY = "2026-12-01"


def isolate(test: unittest.TestCase, day: str = ORDINARY_DAY) -> None:
    tmp = tempfile.TemporaryDirectory()
    test.addCleanup(tmp.cleanup)
    for patcher in (mock.patch.object(formats, "_today", return_value=day),
                    mock.patch.object(formats, "VARIANTS_FILE", Path(tmp.name) / "no_variants.json")):
        patcher.start()
        test.addCleanup(patcher.stop)


class RotationTests(unittest.TestCase):
    def setUp(self):
        isolate(self)

    def test_the_test_day_is_an_ordinary_day(self):
        self.assertNotIn(ORDINARY_DAY, formats.EPISODE_TEST)
        self.assertNotIn(ORDINARY_DAY, formats.UTTARAYAN_2027)

    def test_every_rotation_entry_exists(self):
        self.assertTrue(set(formats.ROTATION) <= set(formats.BY_KEY))

    def test_rotation_follows_the_dec_13_research_and_never_repeats_back_to_back(self):
        # magic-rule stories fell below 150 views; the winners are mystery, spooky, clever, comedy, family emotion
        rot = formats.ROTATION
        self.assertEqual(Counter(rot)["magic_rule"], 1)   # a control, no longer every third story
        for key in ("mystery", "spooky", "clever", "comedy"):
            self.assertGreaterEqual(Counter(rot)[key], 2, key)
        wrapped = rot + rot[:1]
        self.assertFalse(any(a == b for a, b in zip(wrapped, wrapped[1:])))

    def test_next_format_walks_the_rotation_and_wraps(self):
        with tempfile.TemporaryDirectory() as tmp, mock.patch.object(formats, "STATE_FILE", Path(tmp) / "state.json"):
            keys = [formats.next_format()["key"] for _ in range(len(formats.ROTATION) + 2)]
        self.assertEqual(keys, formats.ROTATION + formats.ROTATION[:2])

    def test_the_magic_rule_brief_asks_for_the_consequence_title(self):
        self.assertIn("वादा तोड़ा तो परछाई भागी", formats.BY_KEY["magic_rule"]["brief"])


class SpecialDayTests(unittest.TestCase):
    def _first_two(self, day):
        isolate(self, day)
        with tempfile.TemporaryDirectory() as tmp, mock.patch.object(formats, "STATE_FILE", Path(tmp) / "state.json"):
            return formats.next_format(), formats.next_format()

    def test_the_episode_test_day_runs_once_then_the_rotation_resumes(self):
        day = next(iter(formats.EPISODE_TEST))
        first, second = self._first_two(day)
        self.assertEqual(first["key"], "episodic_fantasy")
        self.assertTrue(first["episodic"])
        self.assertEqual(first["loop"], "open_end")
        self.assertIn(formats.EPISODE_TEST[day], first["brief"])
        self.assertEqual(second["key"], formats.ROTATION[0])
        self.assertNotIn("episodic", second)

    def test_an_uttarayan_day_gets_its_seasonal_story_once(self):
        day = next(iter(formats.UTTARAYAN_2027))
        first, second = self._first_two(day)
        self.assertEqual((first["key"], first["seasonal"]), ("magic_rule", day))
        self.assertIn(formats.UTTARAYAN_2027[day], first["brief"])
        self.assertEqual(second["key"], formats.ROTATION[0])   # the seasonal story doesn't use up a rotation slot
        self.assertNotIn("seasonal", second)


class LoopTests(unittest.TestCase):
    def setUp(self):
        isolate(self)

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
    def setUp(self):
        isolate(self)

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
