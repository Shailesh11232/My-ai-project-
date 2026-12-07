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


class InsightsCheckTests(unittest.TestCase):
    """`instagram-check` says whether the token may read views and saves, with the permission name for its kind."""
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.queue = Path(self.tmp.name)
        for vid, posted in (("old", "2026-12-04T16:20:00+00:00"), ("new", "2026-12-07T11:13:38+00:00")):
            (self.queue / vid).mkdir()
            (self.queue / vid / "meta.json").write_text(json.dumps(
                {"id": vid, "title": vid, "instagram_id": f"m_{vid}", "instagram_posted_at": posted}), encoding="utf-8")
        (self.queue / "unposted").mkdir()
        (self.queue / "unposted" / "meta.json").write_text(json.dumps({"id": "unposted", "title": "x"}), encoding="utf-8")

    def run_check(self, get):
        with mock.patch.object(instagram, "QUEUE", self.queue), mock.patch.object(instagram, "_get", side_effect=get) as g:
            return instagram.insights_check(), g

    def test_it_asks_about_the_newest_posted_reel(self):
        allowed, g = self.run_check(lambda path, **p: insight("views", 10))
        self.assertIs(allowed, True)
        g.assert_called_once_with("m_new/insights", metric="views")

    def test_a_permission_refusal_means_the_token_lacks_it(self):
        def get(path, **params):
            raise instagram.InstagramError("Instagram refused permission ((#10) Application does not have permission)")
        self.assertIs(self.run_check(get)[0], False)

    def test_another_error_is_inconclusive_not_a_missing_permission(self):
        def get(path, **params):
            raise instagram.InstagramError("Instagram API error 400 (code 100): metric not supported")
        self.assertIsNone(self.run_check(get)[0])

    def test_nothing_to_test_without_a_posted_reel(self):
        with tempfile.TemporaryDirectory() as empty, mock.patch.object(instagram, "QUEUE", Path(empty)), \
                mock.patch.object(instagram, "_get") as g:
            self.assertIsNone(instagram.insights_check())
        g.assert_not_called()

    def test_the_permission_name_depends_on_the_kind_of_token(self):
        with mock.patch.dict("os.environ", {"IG_ACCESS_TOKEN": "IGAAxyz"}):
            self.assertEqual(instagram.insights_permission(), "instagram_business_manage_insights")
        with mock.patch.dict("os.environ", {"IG_ACCESS_TOKEN": "EAABxyz"}):
            self.assertEqual(instagram.insights_permission(), "instagram_manage_insights")

    def check_log(self, allowed):
        lines = []
        env = {"IG_USER_ID": "1", "IG_ACCESS_TOKEN": "EAABxyz"}
        with mock.patch.dict("os.environ", env), mock.patch.object(instagram, "_get", return_value={"id": "1", "username": "me"}), \
                mock.patch.object(instagram, "_refresh_token"), mock.patch.object(instagram, "insights_check", return_value=allowed), \
                mock.patch.object(instagram, "log", side_effect=lines.append):
            instagram.check()
        return "\n".join(lines)

    def test_check_says_when_insights_are_allowed(self):
        self.assertIn("insights: allowed", self.check_log(True))

    def test_check_names_the_missing_permission(self):
        out = self.check_log(False)
        self.assertIn("NOT allowed", out)
        self.assertIn("instagram_manage_insights", out)

    def test_check_stays_quiet_when_the_test_was_inconclusive(self):
        self.assertNotIn("insights", self.check_log(None))

    def test_a_crash_in_the_test_never_breaks_the_login_check(self):
        env = {"IG_USER_ID": "1", "IG_ACCESS_TOKEN": "EAABxyz"}
        with mock.patch.dict("os.environ", env), mock.patch.object(instagram, "_get", return_value={"id": "1", "username": "me"}), \
                mock.patch.object(instagram, "_refresh_token"), mock.patch.object(instagram, "insights_check", side_effect=ValueError("boom")), \
                mock.patch.object(instagram, "log"):
            self.assertEqual(instagram.check()["username"], "me")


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
