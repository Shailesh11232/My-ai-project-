@echo off
cd /d "%~dp0"
if not exist .venv (
  echo First time setup, please wait...
  python -m venv .venv || (echo Install Python 3.10+ from python.org first & pause & exit /b)
  .venv\Scripts\python -m pip install -q --upgrade pip
  .venv\Scripts\python -m pip install -q -r requirements.txt
)
if not exist voices .venv\Scripts\python setup_voice.py
.venv\Scripts\python streamer.py %*
pause
