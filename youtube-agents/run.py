#!/usr/bin/env python3
"""Command line for the YouTube agents.

  python run.py research          # find trends, add video ideas
  python run.py create            # make the next video from an idea
  python run.py upload            # upload the next ready video to YouTube
  python run.py analyze           # report on how uploaded videos are doing
  python run.py auto              # create, then upload (auto mode) or leave it ready to post (manual mode)
  python run.py sync              # find videos you posted yourself and update view counts
  python run.py status            # show ideas, queue and uploads
"""
from __future__ import annotations

import argparse
import sys

from agents import analyst, research, uploader, video_maker
from agents.common import IDEAS_FILE, PUBLISHED_FILE, load_config, log, read_json, youtube_ready


def status() -> None:
    ideas = read_json(IDEAS_FILE, [])
    published = read_json(PUBLISHED_FILE, [])
    queue = uploader.ready_videos()
    print(f"Ideas waiting:   {sum(i['status'] == 'new' for i in ideas)}")
    print(f"Videos ready:    {len(queue)}")
    for m in queue:
        print(f"   [{m['id']}] {m['title']} ({m.get('duration_seconds', '?')}s)")
    print(f"Uploaded:        {len(published)}")
    for p in published[-5:]:
        print(f"   {p['uploaded_at'][:10]}  {p['title']}  {p['url']}")


def main() -> int:
    p = argparse.ArgumentParser(description="YouTube agents")
    sub = p.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("research", help="find trends and add video ideas")
    r.add_argument("--count", type=int, help="how many ideas to add")
    c = sub.add_parser("create", help="make videos from the next ideas")
    c.add_argument("--count", type=int, default=1)
    c.add_argument("--idea", help="idea id to use")
    u = sub.add_parser("upload", help="upload the next ready video")
    u.add_argument("--id", help="queue id to upload")
    sub.add_parser("analyze", help="analyse uploaded videos")
    sub.add_parser("auto", help="create one video and upload it (auto mode)")
    sub.add_parser("sync", help="find videos you posted yourself")
    sub.add_parser("status", help="show what is queued")
    args = p.parse_args()

    # auto mode uploads only once YouTube is connected; until then it works like manual mode
    auto_upload = load_config()["upload"].get("mode", "manual") == "auto" and youtube_ready()
    try:
        if args.cmd in ("create", "auto", "status", "sync"):
            analyst.sync_posted(load_config())  # quick, no AI: notices videos you posted yourself
        if args.cmd == "research":
            research.run(args.count)
        elif args.cmd == "create":
            for n in range(args.count):
                if not args.idea and video_maker.pick_style(load_config()) != "blocky" and not any(i["status"] == "new" for i in read_json(IDEAS_FILE, [])):
                    log("No ideas left, so the research agent is finding new ones first.")
                    research.run()
                video_maker.create(args.idea if n == 0 else None)
        elif args.cmd == "upload":
            if not auto_upload:
                log(uploader.NOT_CONNECTED_MSG if load_config()["upload"].get("mode") == "auto" else uploader.MANUAL_MSG)
                return 0
            uploader.upload(args.id)
        elif args.cmd == "analyze":
            analyst.run()
        elif args.cmd == "auto":
            if not any(i["status"] == "new" for i in read_json(IDEAS_FILE, [])):
                research.run()
            meta = video_maker.create()
            if auto_upload:
                uploader.upload(meta["id"])
        elif args.cmd == "status":
            status()
        elif args.cmd == "sync":
            log("Sync done.")
    except RuntimeError as e:
        log(f"ERROR: {e}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
