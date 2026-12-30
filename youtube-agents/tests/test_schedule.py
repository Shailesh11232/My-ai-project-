"""The daily jobs must run even when GitHub's own timer starts them hours late (it does, on this repo: on Dec 6
every timer fired 6.6-9.3 hours late and the old guard skipped the six that make videos, so no video was made that day).

Run from the youtube-agents folder:   python -m unittest discover -s tests -v
"""
import sys
import tempfile
import unittest
from datetime import datetime
from pathlib import Path
from unittest import mock
from zoneinfo import ZoneInfo

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from agents import schedule  # noqa: E402

IST = ZoneInfo("Asia/Kolkata")
CFG = {"daily": {"research_time": "08:47", "times": ["10:11", "14:41", "19:11", "12:41", "21:41"], "max_late_hours": 14}}


class ScheduleTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.patches = [mock.patch.object(schedule, "DONE_FILE", Path(self.tmp.name) / "slots_done.json"),
                        mock.patch.object(schedule, "load_config", return_value=CFG)]
        for p in self.patches:
            p.start()
            self.addCleanup(p.stop)
        schedule._catching_up.clear()

    def at(self, day, hour, minute=0):
        return mock.patch.object(schedule, "_now", return_value=datetime(2026, 12, day, hour, minute, tzinfo=IST))

    def should_run(self, key, day, hour, minute=0, backup=True):
        with self.at(day, hour, minute):
            return schedule.should_run(key, backup)

    def mark(self, key, day, hour, minute=0):
        with self.at(day, hour, minute):
            schedule.mark_done(key)

    def test_every_timer_start_seen_on_dec_6_now_runs(self):
        # (job, time GitHub actually started it): all of these were skipped before
        for key, day, hour, minute in [("research", 6, 17, 20), ("slot0", 6, 19, 29), ("slot3", 6, 21, 50),
                                       ("slot1", 6, 23, 20)]:
            self.assertTrue(self.should_run(key, day, hour, minute), key)

    def test_a_timer_that_fires_after_midnight_catches_up_on_the_day_before(self):
        self.assertTrue(self.should_run("slot2", 7, 2, 59))    # due 19:11 on Dec 6, started 02:59 on Dec 7
        self.mark("slot2", 7, 3, 40)
        self.assertEqual(schedule.read_json(schedule.DONE_FILE, {}), {"2026-12-06": {"slot2": "03:40"}})
        self.assertTrue(self.should_run("slot4", 7, 4, 16))    # due 21:41 on Dec 6

    def test_a_job_runs_once_per_day_even_with_two_timers(self):
        self.assertTrue(self.should_run("slot0", 6, 10, 11, backup=False))   # cron-job.org, on time
        self.mark("slot0", 6, 10, 50)
        self.assertFalse(self.should_run("slot0", 6, 19, 29))                # GitHub's late timer: already done
        self.assertFalse(self.should_run("slot0", 6, 10, 12, backup=False))

    def test_a_catch_up_does_not_block_the_next_days_on_time_job(self):
        self.assertTrue(self.should_run("slot2", 7, 2, 59))
        self.mark("slot2", 7, 3, 40)
        self.assertTrue(self.should_run("slot2", 7, 19, 11, backup=False))   # today's own job still runs

    def test_too_old_is_still_skipped(self):
        self.assertFalse(self.should_run("slot0", 6, 5, 0))    # before 10:11: yesterday's job, 18 h 49 min old
        self.assertTrue(self.should_run("slot1", 7, 1, 0))     # due 14:41 on Dec 6, 10 h 19 min ago: still fine
        # the limit is configurable (daily.max_late_hours)
        with mock.patch.object(schedule, "load_config", return_value={"daily": {**CFG["daily"], "max_late_hours": 6}}):
            self.assertFalse(self.should_run("slot0", 6, 19, 29))

    def test_dec_10_11_timer_starts_run_with_the_24_h_limit(self):
        # GitHub started these 15-17 h late; with max_late_hours 14 all were skipped and nothing was posted
        with mock.patch.object(schedule, "load_config", return_value={"daily": {**CFG["daily"], "max_late_hours": 24}}):
            for key, day, hour, minute in [("research", 10, 23, 33), ("slot0", 11, 1, 46), ("slot3", 11, 5, 33),
                                           ("slot1", 11, 8, 3), ("slot4", 10, 11, 45), ("slot2", 10, 10, 4)]:
                self.assertTrue(self.should_run(key, day, hour, minute), key)

    def test_timer_a_few_minutes_early_is_fine(self):
        self.assertTrue(self.should_run("slot0", 6, 9, 50))

    def test_non_backup_runs_ignore_lateness(self):
        self.assertTrue(self.should_run("slot0", 6, 23, 0, backup=False))

    def test_auto_pipeline_off_blocks_every_timer(self):
        # Owner, 30 Dec 2026: timers kept failing, Kuku manual-triggers only.
        # should_run is only called for timer runs (--once); manual run-request
        # "daily N" bypasses it and lands in the approval hold instead.
        off = {"daily": {**CFG["daily"], "auto_trigger_enabled": False}}
        with mock.patch.object(schedule, "load_config", return_value=off):
            for key in ("research", "slot0", "slot1", "slot2"):
                self.assertFalse(self.should_run(key, 30, 10, 41, backup=False), key)
                self.assertFalse(self.should_run(key, 30, 10, 41, backup=True), key)

    def test_history_is_trimmed_to_two_weeks(self):
        for day in range(1, 20):
            self.mark("research", day, 9, 0)
        self.assertEqual(len(schedule.read_json(schedule.DONE_FILE, {})), 14)


if __name__ == "__main__":
    unittest.main()
