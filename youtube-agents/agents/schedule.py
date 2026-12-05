"""Run each daily job once: protects against duplicate posts when two timers fire for the same slot
(cron-job.org on time + GitHub's own timer, which is often hours late).

data/slots_done.json remembers which jobs finished on which day (India time).
  --once    skip if this job already ran today (used by cron-job.org and GitHub's timer)
  --backup  also skip if it's more than daily.max_late_hours after the job's time (GitHub's late timer)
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


def should_run(key: str, backup: bool = False) -> bool:
    cfg = load_config()
    now = _now()
    done = read_json(DONE_FILE, {})
    if key in done.get(now.strftime("%Y-%m-%d"), {}):
        log(f"Skipping {key}: it already ran today at {done[now.strftime('%Y-%m-%d')][key]} (India time).")
        return False
    at = job_time(cfg, key)
    if backup and at:
        h, m = map(int, at.split(":"))
        due = now.replace(hour=h, minute=m, second=0, microsecond=0)
        late = now - due
        limit = timedelta(hours=float((cfg.get("daily") or {}).get("max_late_hours", 6)))
        if late < timedelta(minutes=-30) or late > limit:
            log(f"Skipping {key}: GitHub's timer started it at {now:%H:%M}, too far from its time {at} "
                f"(India time). The next job will run on time.")
            return False
    return True


def mark_done(key: str) -> None:
    now = _now()
    done = read_json(DONE_FILE, {})
    done.setdefault(now.strftime("%Y-%m-%d"), {})[key] = now.strftime("%H:%M")
    keep = sorted(done)[-14:]  # two weeks of history is plenty
    write_json(DONE_FILE, {d: done[d] for d in keep})
