# Inbox for hand-made videos

Put a finished vertical video here and the agents post it to YouTube and Instagram:

```
inbox/<name>/video.mp4     # 1080x1920, H.264 + AAC
inbox/<name>/meta.json     # {"title": "...", "description": "...", "tags": ["..."], "hook_text": "optional", "made_for_kids": false}
```

Then add the line `post-inbox` to `youtube-agents/run-request.txt` and push to main. The folder is removed after posting.
