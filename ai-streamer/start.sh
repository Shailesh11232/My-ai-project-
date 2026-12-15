#!/usr/bin/env bash
cd "$(dirname "$0")"
if [ ! -d .venv ]; then
  echo "First time setup, please wait..."
  python3 -m venv .venv && .venv/bin/pip install -q --upgrade pip && .venv/bin/pip install -q -r requirements.txt || exit 1
fi
[ -d voices ] || .venv/bin/python setup_voice.py
exec .venv/bin/python streamer.py "$@"
