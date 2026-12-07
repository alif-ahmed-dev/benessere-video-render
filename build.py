#!/usr/bin/env python3
"""Render the V13 simple promo (20 s, 3 beats, voice only, NO SFX, NO music).

  python3 build.py                  # full 20s video + voice (assets/voice.mp3)
  python3 build.py --silent         # video only, no audio mix
  python3 build.py --frames 0-179   # test render (first beat), silent unless --with-audio
  python3 build.py --out my-video.mp4

Pipeline:
  1. Remotion render (silent) with the stock chrome-headless-shell.
     Local VM: --concurrency=1. GitHub runner: concurrency 2 is fine.
     GH-aware: only pass --browser-executable when the local VM path
     exists; on the runner Remotion resolves its own browser.
  2. ffmpeg: mux assets/voice.mp3 under the silent video (no SFX track,
     no music bed, no loudnorm re-run — voice.mp3 is already
     loudnormed I=-16 at assembly time).
"""
import argparse
import os
import re
import subprocess
import sys

D = os.path.dirname(os.path.abspath(__file__))
CHROME = "/home/hatch/workspace/.hf-test-clip/chrome-headless-shell/linux-158.0.8127.107/chrome-headless-shell-linux64/chrome-headless-shell"


def run(cmd, env=None, **kw):
    e = dict(os.environ)
    e["TMPDIR"] = os.path.join(os.path.expanduser("~"), "workspace", ".hf-tmp")
    os.makedirs(e["TMPDIR"], exist_ok=True)
    if env:
        e.update(env)
    r = subprocess.run(cmd, env=e, **kw)
    if r.returncode != 0:
        sys.exit(f"FAILED: {' '.join(str(c) for c in cmd)}")
    return r


def read_config():
    src = open(os.path.join(D, "src", "config.ts")).read()
    cfg = {}
    m = re.search(r"voice:\s*'([^']+)'", src)
    cfg["voice"] = m.group(1) if m else None
    m = re.search(r"durationFrames:\s*(\d+)", src)
    cfg["frames"] = int(m.group(1)) if m else 600
    return cfg


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--frames", default=None, help="e.g. 0-179 for a test render")
    ap.add_argument("--silent", action="store_true")
    ap.add_argument("--with-audio", action="store_true")
    ap.add_argument("--out", default=None)
    ap.add_argument("--concurrency", default="1")
    args = ap.parse_args()

    cfg = read_config()
    dur = cfg["frames"] / 30.0
    out = args.out or os.path.join(D, "out", "promo-20s-vertical.mp4")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    silent = os.path.join(D, "out", "video-silent.mp4")

    # --- 1. Remotion render -------------------------------------------
    cmd = [
        "npx", "remotion", "render", "Promo", silent,
        "--concurrency", args.concurrency,
    ]
    if os.path.exists(CHROME):
        cmd += ["--browser-executable", CHROME]
    if args.frames:
        cmd += ["--frames", args.frames]
    run(cmd, cwd=D)
    print("silent render done:", silent)

    if args.silent and not args.with_audio:
        run(["cp", silent, out])
        print("wrote (silent):", out)
        return

    # --- 2. audio: voice only ------------------------------------------
    voice = os.path.join(D, "assets", cfg["voice"]) if cfg["voice"] else None
    if not voice or not os.path.exists(voice):
        print("no voice file — writing silent video")
        run(["cp", silent, out])
        return

    run(["ffmpeg", "-y", "-v", "error", "-i", silent, "-i", voice,
         "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
         "-movflags", "+faststart", "-t", str(dur), out])
    print("wrote:", out)


if __name__ == "__main__":
    main()
