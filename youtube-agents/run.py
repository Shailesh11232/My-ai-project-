#!/usr/bin/env python3
"""Command line for the YouTube agents.

  python run.py research          # daily trend research (YouTube + Instagram), adds ideas and a report
  python run.py daily --slot 0    # make the slot's video (see daily.slots) and post it to YouTube + Instagram
  python run.py daily --style stickman       # or: python run.py stickman / stickman-long (5-10 min horizontal)
  python run.py long-story                   # MANUAL: one 8-15 min Sharma long episode (YouTube/Facebook, no daily slot)
  python run.py daily --slot 2               # English fantasy test part (1/day extra, publish 21:30 IST)
  python run.py create            # make the next video from an idea
  python run.py upload            # upload the next ready video to YouTube
  python run.py analyze           # report on how uploaded videos are doing
  python run.py auto              # create, then upload (auto mode) or leave it ready to post (manual mode)
  python run.py sync              # find videos you posted yourself and update view counts
  python run.py status            # show ideas, queue and uploads
  python run.py instagram         # post finished videos to Instagram as Reels (--check: test the login only)
  python run.py instagram-extra   # make an extra Instagram-only Reel and post it
  python run.py instagram-research  # find Instagram Reel ideas (also runs with "research")
  python run.py post-inbox        # post hand-made videos from youtube-agents/inbox/<name>/video.mp4
"""
from __future__ import annotations

import argparse
import sys

from agents import analyst, approval, daily, inbox, instagram, research, schedule, study, uploader, video_maker
from agents.common import IDEAS_FILE, PUBLISHED_FILE, load_config, log, read_json, youtube_ready


def status() -> None:
    ideas = read_json(IDEAS_FILE, [])
    published = read_json(PUBLISHED_FILE, [])
    queue = uploader.ready_videos()
    print(f"Ideas waiting:   {sum(i['status'] == 'new' and i.get('platform') != 'instagram' for i in ideas)}"
          f" (+ {sum(i['status'] == 'new' and i.get('platform') == 'instagram' for i in ideas)} Instagram)")
    print(f"Videos ready:    {len(queue)}")
    for m in queue:
        print(f"   [{m['id']}] {m['title']} ({m.get('duration_seconds', '?')}s)")
    print(f"Uploaded:        {len(published)}")
    for p in published[-5:]:
        print(f"   {p['uploaded_at'][:10]}  {p['title']}  {p['url']}")
    if approval.enabled():
        held = [e for e in approval.load_queue() if e.get("status") == "pending"]
        print(f"Approval:        {len(held)} video(s) held for Shailesh's approval")
        for e in held:
            print(f"   [{e['id']}] {e.get('title', '')}  {e.get('preview_url', '')}")
    if instagram.active():
        waiting = instagram.pending()
        print(f"Instagram:       connected, {len(waiting)} video(s) waiting to be posted")
        for m in waiting:
            print(f"   [{m['id']}] {m['title']}" + (f"  (last error: {m['instagram_error'][:80]})" if m.get("instagram_error") else ""))
    else:
        print("Instagram:       " + ("off (instagram.enabled: false)" if instagram.ready() else "not connected"))


def main() -> int:
    p = argparse.ArgumentParser(description="YouTube agents")
    sub = p.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("research", help="find trends and add video ideas")
    r.add_argument("--count", type=int, help="how many ideas to add")
    r.add_argument("--once", action="store_true", help="skip if research already ran today")
    r.add_argument("--backup", action="store_true", help="started by GitHub's (late) timer")
    c = sub.add_parser("create", help="make videos from the next ideas")
    c.add_argument("--count", type=int, default=1)
    c.add_argument("--idea", help="idea id to use")
    u = sub.add_parser("upload", help="upload the next ready video")
    u.add_argument("--id", help="queue id to upload")
    sub.add_parser("analyze", help="analyse uploaded videos")
    sub.add_parser("auto", help="create one video and upload it (auto mode)")
    sub.add_parser("sync", help="find videos you posted yourself")
    sub.add_parser("status", help="show what is queued")
    d = sub.add_parser("daily", help="make one video for a daily slot and post it everywhere")
    d.add_argument("--slot", type=int, default=0)
    d.add_argument("--style", choices=["illustrated", "stickman", "stickman-long", "story", "long-story", "english-fantasy", "blocky", "motion"], help="override the slot's style")
    d.add_argument("--once", action="store_true", help="skip if this slot already ran today")
    d.add_argument("--backup", action="store_true", help="started by GitHub's (late) timer")
    ig = sub.add_parser("instagram", help="post finished videos to Instagram as Reels")
    ig.add_argument("--id", help="queue id to post")
    ig.add_argument("--check", action="store_true", help="only test the Instagram login")
    ix = sub.add_parser("instagram-extra", help="make extra Instagram-only Reels and post them")
    ix.add_argument("--count", type=int)
    sub.add_parser("stickman", help="make one stickman Short now and post it (does not use up a daily slot)")
    sub.add_parser("stickman-long", help="make one 5-10 minute horizontal stickman video and post it to YouTube")
    sub.add_parser("long-story", help="MANUAL: make one 8-15 minute Sharma long story (landscape, YouTube/Facebook; daily slots untouched)")
    sub.add_parser("post-inbox", help="post the hand-made videos in youtube-agents/inbox/")
    ap = sub.add_parser("approval", help="list held videos, or record Shailesh's approve/reject decision")
    ap.add_argument("action", nargs="?", default="list", choices=["list", "approve", "reject"])
    ap.add_argument("video_id", nargs="?")
    ap.add_argument("--reason", default="")
    st = sub.add_parser("study", help="Gemini watches the top Hindi story Shorts and writes data/playbook.md")
    st.add_argument("--ids", nargs="*", help="YouTube video ids to watch instead of searching")
    ir = sub.add_parser("instagram-research", help="find ideas for Instagram-only Reels")
    ir.add_argument("--count", type=int)
    # run-request.txt lines cannot pass arguments (workflow batch runs `python run.py <task>`),
    # so approval decisions can also arrive as one-word tasks: approve-<id> / reject-<id>.
    argv = sys.argv[1:]
    if argv and (argv[0].startswith("approve-") or argv[0].startswith("reject-")):
        action, _, vid = argv[0].partition("-")
        argv = ["approval", action, vid]
    args = p.parse_args(argv)

    # auto mode uploads only once YouTube is connected; until then it works like manual mode
    auto_upload = load_config()["upload"].get("mode", "manual") == "auto" and youtube_ready()
    try:
        if args.cmd == "daily":
            _slots = (load_config().get("daily") or {}).get("slots") or []
            if _slots and args.slot >= len(_slots):
                print(f"Skipping daily slot {args.slot}: only {len(_slots)} slots are configured.")
                return 0
        if args.cmd in ("create", "auto", "status", "sync", "daily", "stickman", "stickman-long", "long-story"):
            analyst.sync_posted(load_config())  # quick, no AI: notices videos you posted yourself
        if args.cmd == "research":
            if args.once and not schedule.should_run("research", args.backup):
                return 0
            daily.post_held_reel()   # a Reel held back overnight goes out as soon as any job starts in the daytime
            research.run_trends(args.count)
            schedule.mark_done("research")
        elif args.cmd == "daily":
            key = f"slot{args.slot}"
            if args.once and not schedule.should_run(key, args.backup):
                return 0
            daily.run(args.slot, args.style)
            schedule.mark_done(key)
        elif args.cmd in ("stickman", "stickman-long", "long-story"):
            daily.run(None, args.cmd)   # no slot: the daily slots' once-a-day guard is untouched
        elif args.cmd == "study":
            print(study.run(args.ids))
        elif args.cmd == "approval":
            if args.action == "list":
                for e in approval.load_queue():
                    print(f"[{e.get('status')}] [{e.get('id')}] {e.get('title', '')}  {e.get('preview_url', '')}")
            elif not args.video_id:
                log(f"Usage: python run.py approval {args.action} <video-id>")
                return 1
            else:
                approval.set_status(args.video_id,
                                    "approved" if args.action == "approve" else "rejected",
                                    reason=args.reason)
                log("Decision recorded. Posting still needs the upload/instagram task; "
                    "a rejected video will never post.")
        elif args.cmd == "post-inbox":
            done = inbox.run()
            log(f"Posted {len(done)} hand-made video(s).")
        elif args.cmd == "instagram-research":
            research.run_instagram(args.count)
        elif args.cmd == "instagram-extra":
            if not instagram.active():
                raise RuntimeError(instagram.NOT_CONNECTED_MSG)
            made = instagram.make_extra(args.count or 1)
            log(f"Posted {len(made)} extra Reel(s) to Instagram.")
        elif args.cmd == "create":
            for n in range(args.count):
                if not args.idea and video_maker.pick_style(load_config()) != "blocky" and not any(i["status"] == "new" and i.get("platform") != "instagram" for i in read_json(IDEAS_FILE, [])):
                    log("No ideas left, so the research agent is finding new ones first.")
                    research.run()
                meta = video_maker.create(args.idea if n == 0 else None)
                approval.hold(meta, style="create", caption=instagram.caption(meta))
                instagram.post_pending()  # approval hold: posts only if already approved
            instagram.make_extra()  # plus the daily Instagram-only Reel(s), if instagram.extra_videos is on
        elif args.cmd == "upload":
            if not auto_upload:
                log(uploader.NOT_CONNECTED_MSG if load_config()["upload"].get("mode") == "auto" else uploader.MANUAL_MSG)
                return 0
            uploader.upload(args.id)
        elif args.cmd == "analyze":
            analyst.run()
        elif args.cmd == "auto":
            if not any(i["status"] == "new" and i.get("platform") != "instagram" for i in read_json(IDEAS_FILE, [])):
                research.run()
            meta = video_maker.create()
            approval.hold(meta, style="auto", caption=instagram.caption(meta))
            if approval.enabled():
                log("Approval hold: video generated and held for Shailesh's approval. Nothing posted.")
            elif auto_upload:
                uploader.upload(meta["id"])  # also posts it to Instagram
            else:
                instagram.post_pending()
        elif args.cmd == "status":
            status()
        elif args.cmd == "sync":
            instagram.post_pending()
            log("Sync done.")
        elif args.cmd == "instagram":
            if args.check:
                instagram.check()
            elif not instagram.ready():
                raise RuntimeError(instagram.NOT_CONNECTED_MSG)
            else:
                posted = instagram.post_pending(args.id, force=True)  # explicit request: post now, whatever the time
                log(f"Posted {len(posted)} Reel(s) to Instagram." if posted else "Nothing new to post to Instagram.")
    except RuntimeError as e:
        log(f"ERROR: {e}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
