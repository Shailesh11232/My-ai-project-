"""Checks for the owner approval hold (29-30 Dec 2026).

A generated reel is held pending Shailesh's approval and must never auto-post
to YouTube/Instagram. Only an approved entry may post, once; rejected and
unknown videos never post.

Run from the youtube-agents folder:   python -m unittest discover -s tests -v
(No network, YouTube or Instagram login needed: outside code is faked.)
"""
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from agents import approval, daily, instagram, uploader  # noqa: E402

CFG = {"approval": {"enabled": True},
       "daily": {"slots": ["story", "story", "english-fantasy"]},
       "upload": {"mode": "auto"},
       "instagram": {"enabled": True, "since": "2026-12-04"}}
META = {"id": "v1", "status": "ready", "created_at": "2026-12-30T05:00:00+00:00",
        "title": "Chhota chuha, crore ka vaada", "description": "desc",
        "duration_seconds": 42, "style": "story"}


class ApprovalHoldTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.queue_file = Path(self.tmp.name) / "approval_queue.json"
        patcher = mock.patch.object(approval, "APPROVAL_FILE", self.queue_file)
        patcher.start()
        self.addCleanup(patcher.stop)

    def hold(self, **kw):
        return approval.hold(dict(META), slot=0, style="story",
                             caption="caption text", cfg=CFG, **kw)

    def test_generated_video_is_held_pending_with_preview_info(self):
        entry = self.hold()
        self.assertEqual(entry["status"], "pending")
        self.assertEqual(entry["title"], META["title"])
        self.assertEqual(entry["caption"], "caption text")
        self.assertEqual(entry["slot"], 0)
        self.assertEqual(entry["series"], "story")
        self.assertEqual(entry["video_path"], "data/queue/v1/video.mp4")
        self.assertEqual(entry["release_tag"], "video-v1")
        self.assertTrue(entry["created_at"])
        saved = json.loads(self.queue_file.read_text(encoding="utf-8"))
        self.assertEqual(saved[0]["status"], "pending")

    def test_only_approved_may_post(self):
        self.hold()
        self.assertFalse(approval.can_post(META, CFG))          # pending
        approval.set_status("v1", "rejected", reason="look same")
        self.assertFalse(approval.can_post(META, CFG))          # rejected never posts
        approval.set_status("v1", "approved")
        self.assertTrue(approval.can_post(META, CFG))           # approved posts
        approval.mark_posted("v1", youtube_url="https://youtu.be/x")
        self.assertFalse(approval.can_post(META, CFG))          # posted once only
        self.assertFalse(approval.can_post({"id": "unknown"}, CFG))  # no entry = held

    def test_reholding_never_resurrects_a_decision(self):
        self.hold()
        approval.set_status("v1", "rejected", reason="voice")
        self.assertEqual(self.hold()["status"], "rejected")

    def test_hold_off_is_a_noop_and_posting_is_unchanged(self):
        off = {"approval": {"enabled": False}}
        self.assertIsNone(approval.hold(dict(META), cfg=off))
        self.assertTrue(approval.can_post(META, off))

    def test_daily_run_generates_and_posts_nothing(self):
        with mock.patch.object(daily, "load_config", return_value=CFG), \
                mock.patch.object(daily, "make", return_value=dict(META)), \
                mock.patch.object(daily, "post_held_reel"), \
                mock.patch.object(daily, "check_scheduled"), \
                mock.patch.object(daily.instagram, "caption", return_value="cap"), \
                mock.patch.object(daily.uploader, "upload") as upload, \
                mock.patch.object(daily.instagram, "post_pending") as post_pending:
            daily.run(0)
        upload.assert_not_called()
        post_pending.assert_not_called()
        self.assertEqual(approval.status_for("v1"), "pending")

    def test_ready_videos_and_instagram_pending_skip_held(self):
        queue = Path(self.tmp.name) / "queue"
        for vid, created in [("v1", "2026-12-30T05:00:00+00:00"),
                             ("v2", "2026-12-30T06:00:00+00:00")]:
            (queue / vid).mkdir(parents=True)
            meta = {**META, "id": vid, "created_at": created}
            (queue / vid / "meta.json").write_text(json.dumps(meta), encoding="utf-8")
            approval.hold(meta, slot=0, style="story", caption="cap", cfg=CFG)
        approval.set_status("v2", "approved")  # v1 stays pending, older but held
        with mock.patch.object(uploader, "QUEUE", queue), \
                mock.patch.object(uploader, "load_config", return_value=CFG), \
                mock.patch.object(instagram, "QUEUE", queue):
            self.assertEqual([m["id"] for m in uploader.ready_videos()], ["v2"])
            self.assertEqual([m["id"] for m in instagram.pending(CFG)], ["v2"])


if __name__ == "__main__":
    unittest.main()
