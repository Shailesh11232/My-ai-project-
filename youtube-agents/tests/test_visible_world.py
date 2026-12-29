"""Visible-world update (29 Dec 2026): cover, camera, subtitles, SFX, identity, series sets, end card.

Plain-text checks only: the render itself runs on GitHub Actions (SwiftShader), never locally.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCENE = (ROOT / "blocky" / "scene.html").read_text(encoding="utf-8")
BUILD = (ROOT / "blocky" / "build.mjs").read_text(encoding="utf-8")
AUDIO = (ROOT / "blocky" / "audio.mjs").read_text(encoding="utf-8")
LIBRARY = (ROOT / "blocky" / "library.shots.js").read_text(encoding="utf-8")
BLOCKY = (ROOT / "agents" / "blocky.py").read_text(encoding="utf-8")


def test_first_frame_cover_and_end_card():
    assert "drawCover" in SCENE and "coverText" in SCENE
    assert "drawEndCard" in SCENE and "FOLLOW  +" in SCENE and "nextLabel" in SCENE
    assert "tail: 2.1" in BUILD  # 2 s end card


def test_camera_cuts():
    assert 'isFirst ? "close"' in LIBRARY  # shocked-face cover close-up
    assert "zoom punch" in LIBRARY and "fx.shake" in LIBRARY


def test_subtitle_redesign():
    assert "size: 122" in SCENE and "highlight pill" in SCENE


def test_synthesized_sfx_and_ducking():
    for kind in ("whistle", "drum", "door", "heartbeat", "whoosh"):
        assert f'kind === "{kind}"' in AUDIO
    assert "sidechaincompress" in BUILD  # music ducks under voice


def test_character_and_series_identity():
    assert "RED CAP" in BLOCKY and "GREEN SAREE" in BLOCKY and "WHITE KURTA" in BLOCKY
    for series in ("sharma", "hindi_episodic", "english_fantasy"):
        assert series in SCENE and series in BLOCKY
    assert "rankBadge" in SCENE and "setGroups" in SCENE
