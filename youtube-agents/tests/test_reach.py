"""Checks for the reach fixes: Instagram caption, posting window, gap between Reels, held Reels, story length.

Run from the youtube-agents folder:   python -m unittest discover -s tests -v
(No network, no API keys and no Instagram account needed: everything outside the code is mocked.)
"""
import sys
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from types import SimpleNamespace
from unittest import mock
from zoneinfo import ZoneInfo

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from agents import formats, instagram, retention, seo  # noqa: E402

IST = ZoneInfo("Asia/Kolkata")

YOUTUBE_META = {
    "id": "b1205test",
    "title": "इस शहर में चुपके से मदद करने पर जादू होता है! ✨ | Hindi Story #shorts",
    "description": ("इस शहर में एक नई कहानी ✨ हर उम्र के लिए Hindi Story, 3D animation में।\n\n"
                    "जब बंटी ने मेरा टिफिन छीना, तब एक अनोखा चमत्कार हुआ। जानिए कैसे एक छोटे से बिस्कुट ने सबका दिल "
                    "जीत लिया। क्या आपने कभी किसी की चुपके से मदद की है?\n\n"
                    "#shorts #HindiStory #StoryTime #HindiKahani #3DAnimation"),
    "tags": ["hindistories", "moral stories", "magic town", "hindi story"],
}
CFG = {"channel": {"language": "hinglish"},
       "seo": {"description_intro": "इस शहर में एक नई जादुई कहानी ✨ बच्चों के लिए Hindi Moral Story, 3D animation में।"},
       "story_time": {"seo": {"description_intro": "इस शहर में एक नई कहानी ✨ हर उम्र के लिए Hindi Story, 3D animation में।"}},
       "instagram": {}}


def cfg(**instagram_settings):
    return {**CFG, "instagram": instagram_settings}


class CaptionTests(unittest.TestCase):
    def setUp(self):
        self.text = instagram.caption(YOUTUBE_META, CFG)
        self.lines = self.text.splitlines()

    def test_first_line_is_the_hook_without_the_youtube_keyword_tail(self):
        self.assertEqual(self.lines[0], "इस शहर में चुपके से मदद करने पर जादू होता है! ✨")
        self.assertNotIn("Hindi Story", self.lines[0])
        self.assertNotIn("#shorts", self.text.lower())

    def test_generic_channel_intro_is_dropped(self):
        self.assertNotIn("हर उम्र के लिए", self.text)

    def test_has_the_comment_question_a_send_or_save_line_and_a_follow_line(self):
        self.assertIn("👇 क्या आपने कभी किसी की चुपके से मदद की है?", self.text)
        self.assertTrue(any(s in self.text for s in instagram.CTA["hi"]["share"]))
        self.assertIn("@thevideovaultai", self.text)

    def test_three_to_five_hashtags_and_never_duplicates(self):
        tags = [w for w in self.text.split() if w.startswith("#")]
        self.assertTrue(3 <= len(tags) <= 5, tags)
        self.assertEqual(len(tags), len({t.lower() for t in tags}))
        self.assertIn("#Hindistories", tags)   # the video's own topic tag comes first

    def test_hashtag_count_is_configurable(self):
        text = instagram.caption(YOUTUBE_META, cfg(hashtag_count=3))
        self.assertEqual(len([w for w in text.split() if w.startswith("#")]), 3)

    def test_the_same_video_always_gets_the_same_caption(self):
        self.assertEqual(self.text, instagram.caption(YOUTUBE_META, CFG))

    def test_a_video_can_bring_its_own_caption(self):
        own = {**YOUTUBE_META, "instagram_caption": "मेरा अपना कैप्शन #shorts #HindiStory"}
        self.assertEqual(instagram.caption(own, CFG), "मेरा अपना कैप्शन #reels #HindiStory")

    def test_english_channel_gets_english_lines(self):
        text = instagram.caption({**YOUTUBE_META, "title": "The slowest boy won", "description": "A race. Who won?"},
                                 {**CFG, "channel": {"language": "en"}})
        self.assertIn("Follow @thevideovaultai", text)
        self.assertIn("👇 Who won?", text)

    def test_no_question_in_the_description_falls_back_to_the_end_card(self):
        meta = {**YOUTUBE_META, "description": "एक पोते की नादानी की कहानी।", "end_card": "किसे भेजोगे ये?"}
        self.assertIn("👇 किसे भेजोगे ये?", instagram.caption(meta, CFG))

    def test_never_longer_than_instagram_allows(self):
        long = {**YOUTUBE_META, "description": "बहुत लंबी कहानी। " * 400 + "क्या आप सहमत हैं?"}
        self.assertLessEqual(len(instagram.caption(long, CFG)), instagram.CAPTION_LIMIT)


class StarTests(unittest.TestCase):
    """*Stars* mark the big word of the on-screen hook. The AI once copied the starred hook into the title
    ("मम्मी को *पता* चल गया 😂"), so the stars went to YouTube and into the Instagram caption."""
    META = {"id": "b12071514", "title": "मम्मी को *पता* चल गया 😂 | Hindi Story #shorts",
            "description": "इंटरनेट बंद होते ही घर का माहौल बदल गया।\n\nक्या मम्मी ने *सच में* पासवर्ड बदल दिया?",
            "tags": ["wifi", "*funny*"]}
    SEO_CFG = {"format": "shorts", "seo": {"keyword": "Hindi Story", "hashtags": ["#shorts"]}}

    def test_the_caption_has_no_stars(self):
        text = instagram.caption(self.META, CFG)
        self.assertNotIn("*", text)
        self.assertEqual(text.splitlines()[0], "मम्मी को पता चल गया 😂")

    def test_polish_removes_stars_from_title_description_and_tags(self):
        meta = seo.polish(dict(self.META), self.SEO_CFG)
        self.assertEqual(meta["title"], "मम्मी को पता चल गया 😂 | Hindi Story #shorts")
        self.assertNotIn("*", meta["description"])
        self.assertIn("funny", meta["tags"])
        self.assertFalse(any("*" in t for t in meta["tags"]))

    def test_stars_go_even_when_the_channel_has_no_seo_keyword(self):
        meta = seo.polish({"title": "मम्मी को *पता* चल गया", "description": "*x*", "tags": ["*a*"]}, {})
        self.assertEqual((meta["title"], meta["description"], meta["tags"]), ("मम्मी को पता चल गया", "x", ["a"]))

    def test_a_hand_made_caption_is_left_as_written(self):
        text = instagram.caption({**self.META, "instagram_caption": "own *caption*"}, CFG)
        self.assertEqual(text.splitlines()[0], "own *caption*")

    def test_the_story_prompt_says_where_stars_belong(self):
        self.assertIn("only in hook_text", formats.prompt_block(formats.FORMATS[1]))


class WindowTests(unittest.TestCase):
    def at(self, hour, minute=0):
        return datetime(2026, 12, 8, hour, minute, tzinfo=IST)

    def test_only_the_dead_of_night_is_outside(self):
        c = cfg()   # default window 07:00-23:30 India time
        for h, m, expected in [(10, 11, True), (12, 41, True), (19, 11, True), (20, 31, True), (21, 41, True),
                               (22, 5, True), (23, 30, True), (23, 31, False), (2, 40, False), (6, 59, False),
                               (7, 0, True)]:
            self.assertEqual(instagram.in_window(c, self.at(h, m)), expected, f"{h}:{m:02d}")

    def test_other_timezones_are_converted(self):
        c = cfg()
        utc_10 = datetime(2026, 12, 8, 10, 0, tzinfo=timezone.utc)      # 15:30 India
        utc_17_30 = datetime(2026, 12, 8, 17, 30, tzinfo=timezone.utc)  # 23:00 India (a Dec 5 post): fine
        utc_21_10 = datetime(2026, 12, 3, 21, 10, tzinfo=timezone.utc)  # 02:40 India (the weakest reel): held
        self.assertTrue(instagram.in_window(c, utc_10))
        self.assertTrue(instagram.in_window(c, utc_17_30))
        self.assertFalse(instagram.in_window(c, utc_21_10))

    def test_empty_window_means_always(self):
        self.assertTrue(instagram.in_window(cfg(post_window=[]), self.at(3)))

    def test_window_over_midnight(self):
        c = cfg(post_window=["22:00", "06:00"])
        self.assertTrue(instagram.in_window(c, self.at(23)))
        self.assertTrue(instagram.in_window(c, self.at(5)))
        self.assertFalse(instagram.in_window(c, self.at(12)))


class GapTests(unittest.TestCase):
    def wait(self, minutes_ago, **settings):
        last = None if minutes_ago is None else datetime.now(timezone.utc) - timedelta(minutes=minutes_ago)
        with mock.patch.object(instagram, "last_post_time", return_value=last), \
                mock.patch.object(instagram.time, "sleep") as sleep:
            instagram.wait_for_gap(cfg(**settings))
        return sleep

    def test_waits_when_the_last_reel_was_just_posted(self):
        sleep = self.wait(5, min_gap_minutes=30, max_wait_minutes=60)
        sleep.assert_called_once()
        self.assertAlmostEqual(sleep.call_args[0][0], 25 * 60, delta=5)

    def test_wait_is_capped(self):
        sleep = self.wait(2, min_gap_minutes=90, max_wait_minutes=20)
        self.assertAlmostEqual(sleep.call_args[0][0], 20 * 60, delta=1)

    def test_no_wait_when_enough_time_has_passed_or_nothing_was_posted(self):
        self.wait(180).assert_not_called()
        self.wait(None).assert_not_called()
        self.wait(1, min_gap_minutes=0).assert_not_called()

    def test_last_post_time_reads_the_saved_records(self):
        with tempfile.TemporaryDirectory() as tmp:
            queue = Path(tmp)
            for name, stamp in [("a", "2026-12-05T14:26:24+00:00"), ("b", "2026-12-05T17:31:18+00:00"), ("c", None)]:
                (queue / name).mkdir()
                (queue / name / "meta.json").write_text(
                    '{"instagram_posted_at": %s}' % (f'"{stamp}"' if stamp else "null"), encoding="utf-8")
            with mock.patch.object(instagram, "QUEUE", queue):
                self.assertEqual(instagram.last_post_time(), datetime(2026, 12, 5, 17, 31, 18, tzinfo=timezone.utc))


class HoldTests(unittest.TestCase):
    """post_pending holds a finished Reel outside the window and posts it when forced or when the window is open."""

    def run_post_pending(self, in_window, force=False):
        meta = {"id": "v1", "title": "t", "status": "uploaded", "created_at": "2026-12-08T01:00:00+00:00"}
        with tempfile.TemporaryDirectory() as tmp:
            queue = Path(tmp)
            (queue / "v1").mkdir()
            (queue / "v1" / "video.mp4").write_bytes(b"x")
            with mock.patch.object(instagram, "QUEUE", queue), \
                    mock.patch.object(instagram, "load_config", return_value=cfg()), \
                    mock.patch.object(instagram, "active", return_value=True), \
                    mock.patch.object(instagram, "pending", return_value=[meta]), \
                    mock.patch.object(instagram, "in_window", return_value=in_window), \
                    mock.patch.object(instagram, "fetch_video"), mock.patch.object(instagram, "drop_video"), \
                    mock.patch.object(instagram, "wait_for_gap") as gap, \
                    mock.patch.object(instagram, "post", return_value={"id": "ig1", "url": "u"}) as post:
                done = instagram.post_pending(force=force)
        return done, post, gap

    def test_held_outside_the_window(self):
        done, post, _ = self.run_post_pending(in_window=False)
        self.assertEqual(done, [])
        post.assert_not_called()

    def test_posted_inside_the_window_after_the_gap_check(self):
        done, post, gap = self.run_post_pending(in_window=True)
        self.assertEqual([m["instagram_id"] for m in done], ["ig1"])
        post.assert_called_once()
        gap.assert_called_once()

    def test_force_posts_at_any_time_without_waiting(self):
        done, post, gap = self.run_post_pending(in_window=False, force=True)
        self.assertEqual(len(done), 1)
        post.assert_called_once()
        gap.assert_not_called()


def story(words_per_line, lines):
    return SimpleNamespace(lines=[SimpleNamespace(text=" ".join(["शब्द"] * words_per_line)) for _ in range(lines)])


class BudgetTests(unittest.TestCase):
    texts_of = staticmethod(lambda s: [ln.text for ln in s.lines])

    def ask(self, drafts):
        with mock.patch.object(retention, "ask_structured", side_effect=drafts) as ask:
            result = retention.ask_within_budget({}, "PROMPT", object, self.texts_of)
        return result, ask

    def test_limits(self):
        self.assertEqual(retention.MAX_WORDS, 95)
        self.assertEqual(retention.max_words({"video": {"story_max_seconds": 30}}), 63)

    def test_a_story_within_budget_is_used_as_it_is(self):
        short = story(10, 8)   # 80 words
        result, ask = self.ask([short])
        self.assertIs(result, short)
        self.assertEqual(ask.call_count, 1)

    def test_a_long_story_is_sent_back_once_and_the_shorter_draft_is_used(self):
        long, short = story(12, 12), story(10, 8)   # 144 words (the 62 s story), then 80
        result, ask = self.ask([long, short])
        self.assertIs(result, short)
        self.assertEqual(ask.call_count, 2)
        retry_prompt = ask.call_args_list[1][0][1]
        self.assertIn("TOO LONG: 144 spoken words", retry_prompt)
        self.assertIn("95 words", retry_prompt)
        self.assertTrue(retry_prompt.startswith("PROMPT"))

    def test_if_the_retry_is_not_shorter_the_first_draft_is_kept(self):
        first, second = story(11, 11), story(13, 12)
        result, _ = self.ask([first, second])
        self.assertIs(result, first)

    def test_if_the_retry_fails_the_long_draft_is_kept_and_the_video_still_gets_made(self):
        long = story(12, 12)
        result, _ = self.ask([long, RuntimeError("quota")])
        self.assertIs(result, long)

    def test_the_rules_every_story_prompt_gets_mention_the_limit_and_sending(self):
        text = retention.rules()
        self.assertIn("95 spoken words", text)
        self.assertIn("किसे भेजोगे ये?", text)


if __name__ == "__main__":
    unittest.main()
