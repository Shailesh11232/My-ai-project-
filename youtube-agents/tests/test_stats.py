"""Instagram stats: each metric is asked for separately, so one refusal doesn't lose the rest, and a missing insights
permission is noticed once instead of failing for every metric of every Reel.

Run from the youtube-agents folder:   python -m unittest discover -s tests -v
"""
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from agents import analyst, instagram  # noqa: E402


def insight(name, value):
    return {"data": [{"name": name, "values": [{"value": value}]}]}


class RefreshStatsTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.queue = Path(self.tmp.name)
        for vid in ("v1", "v2"):
            (self.queue / vid).mkdir()
            (self.queue / vid / "meta.json").write_text(json.dumps(
                {"id": vid, "title": f"title {vid}", "instagram_id": f"m_{vid}", "instagram_posted_at": "2026-12-05T14:26:24+00:00",
                 "duration_seconds": 45.1}), encoding="utf-8")

    def refresh(self, get):
        with mock.patch.object(instagram, "QUEUE", self.queue), mock.patch.object(instagram, "ready", return_value=True), \
                mock.patch.object(instagram, "_get", side_effect=get) as g:
            return instagram.refresh_stats(), g

    def test_all_numbers_are_collected_and_watch_time_is_in_seconds(self):
        def get(path, **params):
            if params.get("fields"):
                return {"like_count": 30, "comments_count": 2}
            return insight(params["metric"], {"views": 1527, "reach": 1178, "shares": 1, "saved": 0,
                                              "total_interactions": 33, "ig_reels_avg_watch_time": 23591}[params["metric"]])
        rows, _ = self.refresh(get)
        top = rows[0]
        self.assertEqual((top["views"], top["reach"], top["likes"], top["comments"], top["shares"], top["saves"]),
                         (1527, 1178, 30, 2, 1, 0))
        self.assertEqual(top["avg_watch_s"], 23.6)
        saved = json.loads((self.queue / top["title"].split()[-1] / "meta.json").read_text(encoding="utf-8"))
        self.assertEqual(saved["instagram_stats"]["views"], 1527)

    def test_one_refused_metric_does_not_lose_the_others(self):
        def get(path, **params):
            if params.get("fields"):
                return {"like_count": 5, "comments_count": 0}
            if params["metric"] == "shares":
                raise instagram.InstagramError("Instagram API error 400 (code 100): metric not supported")
            return insight(params["metric"], 10)
        rows, _ = self.refresh(get)
        self.assertEqual((rows[0]["views"], rows[0]["reach"], rows[0]["saves"], rows[0]["shares"]), (10, 10, 10, 0))

    def test_a_missing_insights_permission_is_noticed_once(self):
        def get(path, **params):
            if params.get("fields"):
                return {"like_count": 7, "comments_count": 1}
            raise instagram.InstagramError("Instagram refused permission (needs instagram_business_manage_insights)")
        rows, g = self.refresh(get)
        self.assertEqual(g.call_count, 3)   # Reel 1: likes + one refused insights call; Reel 2: likes only
        self.assertEqual({r["likes"] for r in rows}, {7})
        self.assertEqual({r["views"] for r in rows}, {0})

    def test_not_connected_returns_nothing(self):
        with mock.patch.object(instagram, "ready", return_value=False):
            self.assertEqual(instagram.refresh_stats(), [])


class AnalystRowsTests(unittest.TestCase):
    REEL = {"title": "वादा तोड़ा तो परछाई भागी 😱", "category": "story time", "views": 1527, "reach": 1178, "likes": 30,
            "comments": 0, "shares": 1, "saves": 0, "avg_watch_s": 23.6, "duration_seconds": 38.8,
            "posted_at": "2026-12-05T19:27:52+00:00"}

    def test_a_line_per_reel_with_the_numbers(self):
        with mock.patch.object(instagram, "refresh_stats", return_value=[self.REEL]):
            (line,) = analyst.instagram_rows()
        for part in ("1527 views", "1178 reached", "1 shares", "watched 23.6 s", "39 s long", "2026-12-05"):
            self.assertIn(part, line)

    def test_instagram_trouble_never_stops_the_report(self):
        with mock.patch.object(instagram, "refresh_stats", side_effect=RuntimeError("network down")):
            self.assertEqual(analyst.instagram_rows(), [])

    def test_section_is_empty_without_reels(self):
        self.assertEqual(analyst.ig_section([]), "")
        self.assertIn("Instagram Reels", analyst.ig_section(["- x"]))


if __name__ == "__main__":
    unittest.main()
