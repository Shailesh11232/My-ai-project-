"""A small web server for the stream overlay.

OBS shows http://localhost:8765 as a Browser Source. The page draws Bittu,
plays his voice (so OBS records it), moves his mouth and shows subtitles.
"""

import json
import mimetypes
import pathlib
import queue
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

WEB = pathlib.Path(__file__).parent / "web"


class Overlay:
    def __init__(self, cfg, audio_dir, character_name):
        self.cfg = cfg
        self.audio_dir = pathlib.Path(audio_dir)
        self.clients = []
        self.lock = threading.Lock()
        self.done = {}
        self.settings = {
            "name": character_name,
            "channel": cfg.get("channel_name", ""),
            "handle": cfg.get("handle", ""),
            "accent": cfg.get("accent", "#ffd60a"),
            "background": cfg.get("background", "#160f4a"),
        }
        self.last_state = {"type": "idle"}

    # --- talking to the page ---
    def send(self, event):
        if event.get("type") in ("idle", "thinking"):
            self.last_state = event
        data = json.dumps(event, ensure_ascii=False)
        with self.lock:
            for q in list(self.clients):
                q.put(data)

    def has_viewers(self):
        with self.lock:
            return bool(self.clients)

    def wait_done(self, say_id, timeout):
        """Wait until the page says the audio finished playing."""
        ev = self.done.setdefault(say_id, threading.Event())
        finished = ev.wait(timeout)
        self.done.pop(say_id, None)
        return finished

    # --- server ---
    def start(self):
        overlay = self

        class Handler(BaseHTTPRequestHandler):
            def log_message(self, *args):
                pass

            def _send(self, code, body=b"", ctype="text/plain; charset=utf-8"):
                self.send_response(code)
                self.send_header("Content-Type", ctype)
                self.send_header("Content-Length", str(len(body)))
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                self.wfile.write(body)

            def do_GET(self):
                path = urlparse(self.path).path
                if path == "/events":
                    return self._events()
                if path == "/settings.json":
                    return self._send(200, json.dumps(overlay.settings).encode(), "application/json")
                if path.startswith("/audio/"):
                    f = overlay.audio_dir / pathlib.Path(path).name
                else:
                    f = WEB / (path.strip("/") or "index.html")
                    if WEB.resolve() not in f.resolve().parents:
                        return self._send(404)
                if not f.is_file():
                    return self._send(404)
                ctype = mimetypes.guess_type(f.name)[0] or "application/octet-stream"
                self._send(200, f.read_bytes(), ctype)

            def do_POST(self):
                path = urlparse(self.path).path
                if path.startswith("/done/"):
                    say_id = path[len("/done/"):]
                    overlay.done.setdefault(say_id, threading.Event()).set()
                self._send(204)

            def _events(self):
                q = queue.Queue()
                with overlay.lock:
                    overlay.clients.append(q)
                self.send_response(200)
                self.send_header("Content-Type", "text/event-stream")
                self.send_header("Cache-Control", "no-cache")
                self.end_headers()
                try:
                    self.wfile.write(f"data: {json.dumps(overlay.last_state)}\n\n".encode())
                    self.wfile.flush()
                    while True:
                        try:
                            data = q.get(timeout=15)
                            self.wfile.write(f"data: {data}\n\n".encode())
                        except queue.Empty:
                            self.wfile.write(b": ping\n\n")   # keeps the connection open
                        self.wfile.flush()
                except (BrokenPipeError, ConnectionResetError, OSError):
                    pass
                finally:
                    with overlay.lock:
                        if q in overlay.clients:
                            overlay.clients.remove(q)

        port = int(self.cfg.get("port", 8765))
        server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
        server.daemon_threads = True
        threading.Thread(target=server.serve_forever, daemon=True, name="overlay").start()
        return f"http://localhost:{port}"
