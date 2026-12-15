#!/usr/bin/env python3
"""Downloads a free offline Hindi voice for Piper (run once, needs internet one time).

    python setup_voice.py              picks a Hindi voice for you
    python setup_voice.py --list       shows every Hindi and English-India voice
    python setup_voice.py hi_IN-rohan-medium     downloads that voice
"""

import pathlib
import sys

import requests

BASE = "https://huggingface.co/rhasspy/piper-voices/resolve/main/"
HERE = pathlib.Path(__file__).resolve().parent
VOICES = HERE / "voices"
PREFERRED = ["hi_IN-pratham-medium", "hi_IN-rohan-medium", "hi_IN-priyamvada-medium"]


def catalog():
    r = requests.get(BASE + "voices.json", timeout=30)
    r.raise_for_status()
    return r.json()


def download(key, info):
    VOICES.mkdir(exist_ok=True)
    for path in info["files"]:
        if not path.endswith((".onnx", ".onnx.json")):
            continue
        out = VOICES / pathlib.Path(path).name
        if out.exists():
            print(f"  already have {out.name}")
            continue
        print(f"  downloading {out.name} ...")
        with requests.get(BASE + path, stream=True, timeout=60) as r:
            r.raise_for_status()
            tmp = out.with_suffix(out.suffix + ".part")
            with open(tmp, "wb") as f:
                for part in r.iter_content(1 << 16):
                    f.write(part)
            tmp.replace(out)
    model = f"voices/{key}.onnx"
    print(f"\nDone! In config.yaml set:\n  voice:\n    engine: piper\n    piper_model: \"{model}\"")
    return model


def main():
    voices = catalog()
    hindi = {k: v for k, v in voices.items() if k.startswith(("hi_", "en_IN"))}
    if "--list" in sys.argv:
        for k, v in sorted(hindi.items()):
            print(f"{k:32} {v.get('language', {}).get('name_english', '')}")
        return
    wanted = [a for a in sys.argv[1:] if not a.startswith("-")]
    if wanted:
        key = wanted[0]
        if key not in voices:
            raise SystemExit(f"No voice called {key}. See:  python setup_voice.py --list")
    else:
        key = next((k for k in PREFERRED if k in voices), None) or next(
            (k for k in sorted(hindi) if k.startswith("hi_")), None)
        if not key:
            raise SystemExit("No Hindi Piper voice found. Use  voice.engine: edge  in config.yaml instead.")
    print(f"Voice: {key}")
    model = download(key, voices[key])
    cfg = HERE / "config.yaml"
    text = cfg.read_text(encoding="utf-8")
    import re
    new = re.sub(r'piper_model: "[^"]*"', f'piper_model: "{model}"', text, count=1)
    if new != text:
        cfg.write_text(new, encoding="utf-8")
        print("(config.yaml updated for you)")


if __name__ == "__main__":
    main()
