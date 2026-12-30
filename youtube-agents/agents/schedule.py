"""Run each daily job once: protects against duplicate posts when two timers fire for the same slot
(cron-job.org on time + GitHub's own timer, which is often hours late).

data/slots_done.json remembers which jobs finished on which day (India time).
  --once    skip if this job already ran today (used by cron-job.org and GitHub's timer)
  --backup  GitHub's own timer. It starts jobs 6-9 hours late on this repo, so a late start is NOT a reason to skip:
            the job runs if the occurrence it belongs to hasn't run yet and is at most daily.max_late_hours old.
            A timer that fires after midnight is treated as the previous day's job (a "catch-up").
            (Before this, every late timer was skipped, so on Dec 6 no video was made at all.)
"""
from __future__ import annotations

from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from .common import DATA, load_config, log, read_json, write_json

DONE_FILE = DATA / "slots_done.json"
TZ = ZoneInfo("Asia/Kolkata")


def _now() -> datetime:
    return datetime.now(TZ)


def job_time(cfg: dict, key: str) -> str | None:
    d = cfg.get("daily") or {}
    if key == "research":
        return d.get("research_time", "08:47")
    if key.startswith("slot"):
        times = d.get("times") or ["10:11", "14:41", "19:11"]
        n = int(key[4:])
        return times[n] if n < len(times) else None
    return None


_EARLY = timedelta(minutes=30)   # a timer may start up to this long before the job's time
_catching_up: dict[str, str] = {}   # job key -> the day (India date) the current run is for


def should_run(key: str, backup: bool = False) -> bool:
    cfg = load_config()
    if (cfg.get("daily") or {}).get("auto_trigger_enabled", True) is False:
        # Automatic pipeline off (owner, 30 Dec 2026): timer runs (--once, from
        # cron-job.org or GitHub's backup cron) are no-ops, so a failing timer can
        # never generate or post anything. Manual triggers do not come through
        # here: run-request.txt "daily N" runs without --once, and its result is
        # held in the approval queue. Removing the workflow cron lines needs an
        # owner .github/workflows edit; until then those runs exit here instantly.
        log(f"Skipping {key}: automatic pipeline is off (daily.auto_trigger_enabled: false). "
            "Kuku manual-triggers only, into the approval hold.")
        return False
    if key.startswith("slot"):
        slots = (cfg.get("daily") or {}).get("slots") or []
        if slots and int(key[4:]) >= len(slots):
            # Timer for a slot that no longer exists (old cron-job.org / GitHub schedule):
            # exit at once and never mark it done, so it cannot queue ahead of a real slot.
            log(f"Skipping {key}: only {len(slots)} daily slots are configured (0-{len(slots) - 1}).")
            return False
    now = _now()
    if key.startswith("slot") and not backup:
        # English fantasy slot (slot 2): a leftover old timer must not fire it at midnight.
        # Primary timers only run it inside its evening window; manual runs (no --once)
        # and GitHub backup runs (late logic below) are unaffected. Hindi slots unchanged.
        slots = (cfg.get("daily") or {}).get("slots") or []
        n = int(key[4:])
        if n < len(slots) and slots[n] == "english-fantasy":
            at = job_time(cfg, key) or "19:11"
            h, m = map(int, at.split(":"))
            due = now.replace(hour=h, minute=m, second=0, microsecond=0)
            if not (due - _EARLY <= now <= due + timedelta(hours=3)):
                log(f"Skipping {key}: English fantasy slot only runs {at} IST "
                    f"(window {(due - _EARLY):%H:%M}-{(due + timedelta(hours=3)):%H:%M}); "
                    f"timer fired at {now:%H:%M}.")
                return False
    today = now.strftime("%Y-%m-%d")
    day = today
    at = job_time(cfg, key)
    if backup and at:
        h, m = map(int, at.split(":"))
        due = now.replace(hour=h, minute=m, second=0, microsecond=0)
        if now < due - _EARLY:   # before today's time: this is a late start of yesterday's job
            due -= timedelta(days=1)
        day = due.strftime("%Y-%m-%d")
        limit = timedelta(hours=float((cfg.get("daily") or {}).get("max_late_hours", 14)))
        if now - due > limit:
            log(f"Skipping {key}: GitHub's timer started it at {now:%H:%M}, more than {limit.total_seconds() / 3600:.0f} h "
                f"after its time {at} (India time). The next job will run on time.")
            return False
    done = read_json(DONE_FILE, {})
    if key in done.get(day, {}):
        log(f"Skipping {key}: it already ran on {day} at {done[day][key]} (India time).")
        return False
    if day != today:
        log(f"{key} is catching up on {day}: GitHub's timer started it late, at {now:%H:%M}.")
    _catching_up[key] = day
    return True


def mark_done(key: str) -> None:
    now = _now()
    day = _catching_up.pop(key, now.strftime("%Y-%m-%d"))   # a catch-up run counts for the day it made up
    done = read_json(DONE_FILE, {})
    done.setdefault(day, {})[key] = now.strftime("%H:%M")
    keep = sorted(done)[-14:]  # two weeks of history is plenty
    write_json(DONE_FILE, {d: done[d] for d in keep})
