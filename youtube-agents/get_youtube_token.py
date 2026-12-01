#!/usr/bin/env python3
"""One-time setup: sign in to your YouTube channel and print the refresh token.

Run this ON YOUR OWN COMPUTER (it opens a browser window):

    pip install google-auth-oauthlib
    python get_youtube_token.py path/to/client_secret.json

Then copy the three printed values into GitHub: Settings -> Secrets and variables -> Actions.
"""
import json
import sys

from google_auth_oauthlib.flow import InstalledAppFlow

SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
]

if len(sys.argv) != 2:
    sys.exit("Usage: python get_youtube_token.py client_secret.json")

with open(sys.argv[1], encoding="utf-8") as f:
    info = json.load(f)
client = info.get("installed") or info.get("web")

flow = InstalledAppFlow.from_client_secrets_file(sys.argv[1], SCOPES)
creds = flow.run_local_server(port=0, access_type="offline", prompt="consent")

print("\nAdd these as GitHub Actions secrets (keep them private!):\n")
print(f"YT_CLIENT_ID      = {client['client_id']}")
print(f"YT_CLIENT_SECRET  = {client['client_secret']}")
print(f"YT_REFRESH_TOKEN  = {creds.refresh_token}")
