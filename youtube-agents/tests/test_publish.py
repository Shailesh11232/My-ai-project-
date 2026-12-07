"""Checks for scheduled YouTube uploads (upload.privacy: scheduled): when a video goes public, what is sent to
YouTube, what is saved, and how the daily analysis reads it.

Run from the youtube-agents folder:   python -m unittest discover -s tests -v
(No network and no YouTube login needed: everything outside the code is faked.)
"""
import importlib.util
import json
import sys
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest import mock
from zoneinfo import ZoneInfo

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from agents import analyst, daily, uploader  # noqa: E402

IST = ZoneInfo("Asia/Kolkata")
UPLOAD = {"mode": "auto", "privacy": "scheduled", "category_id": 27, "made_for_kids": True,
          "contains_synthetic_media": True, "publish_times": ["11:30", "16:00", "20:30", "23:00"],
          "publish_min_lead_minutes": 20}
CFG = {"upload": UPLOAD, "channel": {"language": "hinglish"}}


def at(day, hour, minute=0):
    """A moment on the given day of December 2026, India time."""
    return datetime(2026, 12, day, hour, minute, tzinfo=IST)


class NextPublishTimeTests(unittest.TestCase):
    def next(self, now, taken=(), **upload):
        cfg = {"upload": {**UPLOAD, **upload}}
        published = [{"publish_at": t.astimezone(timezone.utc).isoformat(timespec="seconds")} for t in taken]
        return uploader.next_publish_time(cfg, published, now).astimezone(IST)

    def test_takes_the_next_time_of_the_day(self):
        self.assertEqual(self.next(at(8, 10, 51)), at(8, 11, 30))   # the 10:11 job finishing at 10:51

    def test_a_time_that_is_too_close_waits_for_the_next_one(self):
        self.assertEqual(self.next(at(8, 11, 15)), at(8, 16, 0))    # 15 minutes away, the lead is 20
        self.assertEqual(self.next(at(8, 11, 10)), at(8, 11, 30))   # exactly 20 minutes away is fine

    def test_after_the_last_time_it_is_tomorrow(self):
        self.assertEqual(self.next(at(8, 23, 0)), at(9, 11, 30))
        self.assertEqual(self.next(at(8, 22, 41)), at(9, 11, 30))   # 23:00 is only 19 minutes away

    def test_a_late_night_catch_up_job_goes_out_in_the_morning(self):
        self.assertEqual(self.next(at(8, 2, 59)), at(8, 11, 30))    # Dec 6's slot 2 ran at 02:59

    def test_times_that_already_have_a_video_are_skipped(self):
        self.assertEqual(self.next(at(8, 8, 0), taken=[at(8, 11, 30), at(8, 16, 0)]), at(8, 20, 30))

    def test_a_bunch_of_uploads_is_spread_over_the_times(self):
        published, got = [], []
        for _ in range(6):
            when = uploader.next_publish_time({"upload": UPLOAD}, published, at(8, 9, 0))
            published.append({"publish_at": when.isoformat(timespec="seconds")})
            got.append(when.astimezone(IST))
        self.assertEqual(got, [at(8, 11, 30), at(8, 16, 0), at(8, 20, 30), at(8, 23, 0), at(9, 11, 30), at(9, 16, 0)])

    def test_times_can_be_in_any_order_and_without_a_leading_zero(self):
        self.assertEqual(self.next(at(8, 7, 0), publish_times=["20:30", "9:15", "13:00"]), at(8, 9, 15))

    def test_default_times_are_used_when_none_are_set(self):
        got = uploader.next_publish_time({"upload": {}}, [], at(8, 9, 0)).astimezone(IST)
        self.assertEqual(got, at(8, 11, 30))

    def test_the_answer_is_in_utc_and_in_youtubes_format(self):
        when = uploader.next_publish_time({"upload": UPLOAD}, [], at(8, 9, 0))
        self.assertEqual(when.utcoffset(), timedelta(0))
        self.assertEqual(uploader.api_time(when), "2026-12-08T06:00:00.000Z")   # 11:30 India is 06:00 UTC


class StatusBodyTests(unittest.TestCase):
    def test_scheduled_is_private_with_a_publish_time(self):
        status = uploader.status_body(CFG, {}, datetime(2026, 12, 8, 6, 0, tzinfo=timezone.utc))
        self.assertEqual(status["privacyStatus"], "private")
        self.assertEqual(status["publishAt"], "2026-12-08T06:00:00.000Z")
        self.assertTrue(status["selfDeclaredMadeForKids"])
        self.assertTrue(status["containsSyntheticMedia"])

    def test_public_has_no_publish_time(self):
        cfg = {"upload": {**UPLOAD, "privacy": "public"}}
        status = uploader.status_body(cfg, {"made_for_kids": False}, None)
        self.assertEqual(status["privacyStatus"], "public")
        self.assertNotIn("publishAt", status)
        self.assertFalse(status["selfDeclaredMadeForKids"])   # a video can override the channel setting


@unittest.skipUnless(importlib.util.find_spec("googleapiclient"), "the Google client is not installed")
class UploadTests(unittest.TestCase):
    """upload() with a fake YouTube: what is sent and what is written down."""
    FIXED = datetime(2026, 12, 8, 6, 0, tzinfo=timezone.utc)   # 11:30 India time

    def upload(self, privacy):
        cfg = {**CFG, "upload": {**UPLOAD, "privacy": privacy}}
        meta = {"id": "v1", "title": "वादा तोड़ा तो परछाई भागी 😱", "description": "d", "tags": ["a"], "status": "ready",
                "created_at": "2026-12-08T01:00:00+00:00", "audience": "general"}
        sent = {}
        yt = mock.MagicMock()

        def insert(**kwargs):
            sent.update(kwargs)
            request = mock.MagicMock()
            request.next_chunk.return_value = (None, {"id": "yt1", "snippet": {"channelId": "UCx"}})
            return request

        yt.videos.return_value.insert.side_effect = insert
        with tempfile.TemporaryDirectory() as tmp:
            queue = Path(tmp) / "queue"
            (queue / "v1").mkdir(parents=True)
            (queue / "v1" / "video.mp4").write_bytes(b"x")
            published_file = Path(tmp) / "published.json"
            with mock.patch.object(uploader, "load_config", return_value=cfg), \
                    mock.patch.object(uploader, "youtube_ready", return_value=True), \
                    mock.patch.object(uploader, "youtube_can", return_value=True), \
                    mock.patch.object(uploader, "ready_videos", return_value=[meta]), \
                    mock.patch.object(uploader, "fetch_video"), mock.patch.object(uploader, "drop_video"), \
                    mock.patch.object(uploader, "lang_code", return_value="hi"), \
                    mock.patch.object(uploader, "youtube", return_value=yt), \
                    mock.patch.object(uploader, "QUEUE", queue), \
                    mock.patch.object(uploader, "PUBLISHED_FILE", published_file), \
                    mock.patch.object(uploader, "next_publish_time", return_value=self.FIXED), \
                    mock.patch.object(uploader.instagram, "post_pending"), \
                    mock.patch.object(uploader.instagram, "release_still_needed", return_value=False):
                record = uploader.upload("v1")
            saved = json.loads(published_file.read_text(encoding="utf-8"))
            saved_meta = json.loads((queue / "v1" / "meta.json").read_text(encoding="utf-8"))
        return sent, record, saved, saved_meta

    def test_scheduled_upload_sends_a_publish_time_and_records_it(self):
        sent, record, saved, saved_meta = self.upload("scheduled")
        self.assertEqual(sent["body"]["status"]["privacyStatus"], "private")
        self.assertEqual(sent["body"]["status"]["publishAt"], "2026-12-08T06:00:00.000Z")
        self.assertEqual(record["privacy"], "scheduled")
        self.assertEqual(record["publish_at"], "2026-12-08T06:00:00+00:00")
        self.assertEqual(saved, [record])
        self.assertEqual(saved_meta["publish_at"], "2026-12-08T06:00:00+00:00")

    def test_public_upload_has_no_publish_time(self):
        sent, record, _, saved_meta = self.upload("public")
        self.assertEqual(sent["body"]["status"]["privacyStatus"], "public")
        self.assertNotIn("publishAt", sent["body"]["status"])
        self.assertEqual(record["privacy"], "public")
        self.assertNotIn("publish_at", record)
        self.assertNotIn("publish_at", saved_meta)

    def test_a_misspelt_setting_stops_before_anything_is_downloaded(self):
        with self.assertRaises(RuntimeError) as caught:
            self.upload("scheduld")
        self.assertIn("scheduled, public, unlisted or private", str(caught.exception))


class VisibilityTests(unittest.TestCase):
    NOW = datetime(2026, 12, 8, 12, 0, tzinfo=timezone.utc)

    def video(self, **fields):
        return {"title": "t", "youtube_id": "a", "privacy": "scheduled", "publish_at": "2026-12-08T06:00:00+00:00", **fields}

    def test_before_its_time_it_is_private_and_not_stuck(self):
        p = self.video(publish_at="2026-12-08T15:00:00+00:00", youtube_status="private")
        self.assertIn("scheduled, private until 08 Dec 20:30 India time", analyst.visibility(p, self.NOW))
        self.assertFalse(analyst.is_stuck(p, self.NOW))

    def test_live_on_schedule(self):
        p = self.video(youtube_status="public")
        self.assertIn("public (went live on schedule, 08 Dec 11:30 India time)", analyst.visibility(p, self.NOW))
        self.assertFalse(analyst.is_stuck(p, self.NOW))

    def test_still_private_after_its_time_is_called_out(self):
        p = self.video(youtube_status="private")
        self.assertTrue(analyst.is_stuck(p, self.NOW))
        self.assertIn("STILL private although it was due 08 Dec 11:30 India time", analyst.visibility(p, self.NOW))

    def test_an_unknown_status_is_not_called_locked(self):
        p = self.video()
        self.assertFalse(analyst.is_stuck(p, self.NOW))
        self.assertIn("status unknown", analyst.visibility(p, self.NOW))

    def test_older_records_and_other_modes(self):
        self.assertEqual(analyst.visibility({"privacy": "private"}, self.NOW), "private")
        self.assertEqual(analyst.visibility({"privacy": "public", "youtube_status": "private"}, self.NOW),
                         "private (we asked for public)")
        self.assertEqual(analyst.visibility({}, self.NOW), "")


class RefreshVisibilityTests(unittest.TestCase):
    NOW = datetime(2026, 12, 8, 12, 0, tzinfo=timezone.utc)

    def video(self, youtube_id, title):
        return {"title": title, "youtube_id": youtube_id, "privacy": "scheduled",
                "publish_at": "2026-12-08T06:00:00+00:00"}

    def test_the_real_status_is_saved_and_a_stuck_video_is_warned_about(self):
        yt = mock.MagicMock()
        yt.videos.return_value.list.return_value.execute.return_value = {"items": [
            {"id": "a", "status": {"privacyStatus": "private"}}, {"id": "b", "status": {"privacyStatus": "public"}}]}
        published = [self.video("a", "stuck one"), self.video("b", "live one")]
        with tempfile.TemporaryDirectory() as tmp, \
                mock.patch.object(analyst, "youtube", return_value=yt), \
                mock.patch.object(analyst, "PUBLISHED_FILE", Path(tmp) / "published.json"), \
                mock.patch.object(analyst, "log") as log:
            analyst.refresh_visibility(published, now=self.NOW)
            saved = json.loads((Path(tmp) / "published.json").read_text(encoding="utf-8"))
        self.assertEqual([p["youtube_status"] for p in saved], ["private", "public"])
        warnings = [c.args[0] for c in log.call_args_list if c.args[0].startswith("WARNING")]
        self.assertEqual(len(warnings), 1)
        self.assertIn("'stuck one'", warnings[0])

    def test_a_failed_check_changes_nothing_and_does_not_stop_the_analysis(self):
        published = [self.video("a", "t")]
        with mock.patch.object(analyst, "youtube", side_effect=RuntimeError("no login")), \
                mock.patch.object(analyst, "log"):
            analyst.refresh_visibility(published, now=self.NOW)
        self.assertNotIn("youtube_status", published[0])


class CheckScheduledTests(unittest.TestCase):
    """daily.check_scheduled asks YouTube about scheduled videos at every daily job, and never stops the job."""

    def check(self, published, ready=True, refresh_error=None):
        with mock.patch.object(daily, "read_json", return_value=published), \
                mock.patch.object(daily, "youtube_ready", return_value=ready), \
                mock.patch.object(daily.analyst, "refresh_visibility", side_effect=refresh_error) as refresh, \
                mock.patch.object(daily, "log"):
            daily.check_scheduled()
        return refresh

    def test_asks_youtube_when_a_video_is_scheduled(self):
        published = [{"privacy": "private"}, {"privacy": "scheduled", "publish_at": "2026-12-08T06:00:00+00:00"}]
        self.check(published).assert_called_once_with(published)

    def test_does_nothing_without_scheduled_videos_or_without_a_youtube_login(self):
        self.check([{"privacy": "private"}]).assert_not_called()
        self.check([{"privacy": "scheduled"}], ready=False).assert_not_called()

    def test_a_failure_never_stops_the_daily_job(self):
        self.check([{"privacy": "scheduled"}], refresh_error=RuntimeError("quota"))


class DailyUploadFailureTests(unittest.TestCase):
    """A YouTube problem must not keep the Reel from going out."""

    def run_daily(self, upload_error):
        cfg = {"upload": {"mode": "auto"}, "daily": {"instagram_only_slots": []}}
        with mock.patch.object(daily, "load_config", return_value=cfg), \
                mock.patch.object(daily, "slot_style", return_value="story"), \
                mock.patch.object(daily, "post_held_reel"), mock.patch.object(daily, "check_scheduled"), \
                mock.patch.object(daily, "make", return_value={"id": "v1"}), \
                mock.patch.object(daily, "youtube_ready", return_value=True), \
                mock.patch.object(daily.uploader, "upload", side_effect=upload_error), \
                mock.patch.object(daily.instagram, "post_pending") as post, mock.patch.object(daily, "log"):
            try:
                daily.run(0)
                error = None
            except Exception as e:
                error = e
        return post, error

    def test_a_used_up_quota_still_posts_the_reel_and_the_job_succeeds(self):
        post, error = self.run_daily(daily.uploader.YouTubeQuotaError("quota"))
        post.assert_called_once_with("v1")
        self.assertIsNone(error)

    def test_any_other_youtube_error_posts_the_reel_and_then_fails_the_job(self):
        post, error = self.run_daily(RuntimeError("invalidPublishAt"))
        post.assert_called_once_with("v1")
        self.assertIsInstance(error, RuntimeError)


if __name__ == "__main__":
    unittest.main()
