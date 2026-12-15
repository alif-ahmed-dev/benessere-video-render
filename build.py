import os,sys
if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)),"demo-dec15","RUN")):
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)),"demo-dec15"))
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    exec(open(os.path.join("demo-dec15","build_demo.py")).read())
    raise SystemExit(0)
#!/usr/bin/env python3
"""Render the V19 promo (17.0 s, 1080x1920, 30 fps) — EXACT-COPY
REBUILD from MEASURED data (v19/motion/handoff-spec.md): three hard
cuts, measured type sizes per beat, measured rise/scroll curves,
Kokoro am_michael voice (v19/assets/voice.mp3, 17.04 s).

  python3 build.py                  # full 17s video + audio
  python3 build.py --silent         # video only, no audio mix
  python3 build.py --frames 0-299   # test render (first 10s), silent unless --with-audio
  python3 build.py --out my-video.mp4

Pipeline:
  1. Remotion render (silent) with the stock chrome-headless-shell.
     Local VM: --concurrency=1 (2 crashed the browser). GitHub runner:
     concurrency 2 is fine (4 CPU / 15 GB).
  2. ffmpeg audio — VOICE ONLY (V19: NO SFX at all; no music — halal.
     The reference HAS a music bed; we do not copy it). The voice is
     already loudnormed to I=-16 at assembly (assemble_voice.py):
     just pad to the film length, one safety limiter at 0.98, no
     loudnorm, no compressor, no ducking.
  3. Mux + measure (loudness / true peak) and report.
"""
import argparse
import json
import os
import re
import subprocess
import sys

D = os.path.dirname(os.path.abspath(__file__))
# VM-local chrome-headless-shell (used by the local render). On the
# GitHub Actions runner this path does not exist — Remotion then
# resolves its own browser (the workflow runs `npx remotion browser
# install` after `npm ci`).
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
    """Parse the simple values out of src/config.ts (no TS parser needed)."""
    src = re.sub(r"//[^\n]*", "", open(os.path.join(D, "src", "config.ts")).read())
    cfg = {}
    for key in ["voiceOffsetSec"]:
        m = re.search(rf"{key}:\s*([0-9.]+)", src)
        cfg[key] = float(m.group(1)) if m else 0
    m = re.search(r"voice:\s*'([^']+)'", src)
    cfg["voice"] = m.group(1) if m else None
    m = re.search(r"durationFrames:\s*(\d+)", src)
    cfg["frames"] = int(m.group(1)) if m else 510
    return cfg


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--frames", default=None, help="e.g. 0-299 for a test render")
    ap.add_argument("--silent", action="store_true")
    ap.add_argument("--with-audio", action="store_true")
    ap.add_argument("--out", default=None)
    ap.add_argument("--concurrency", default="1")
    ap.add_argument("--audio-only", action="store_true",
                    help="skip the Remotion render; re-mix audio onto out/video-silent.mp4")
    args = ap.parse_args()

    # Long-form tutorial route: --frames longform renders longform/ project
    # (1920x1080 landlord tutorial) instead of the vertical promo.
    if args.frames == "longform":
        out = os.path.abspath(args.out or os.path.join(D, "output", "landlord-tutorial.mp4"))
        os.makedirs(os.path.dirname(out), exist_ok=True)
        run([sys.executable, os.path.join(D, "longform", "build_longform.py"),
             "--out", out, "--concurrency", args.concurrency], cwd=D)
        return

    # Voice-v2 prototypes route: --frames proto-voice renders proto-voice/
    if args.frames == "proto-voice":
        run([sys.executable, os.path.join(D, "proto-voice", "build_proto_voice.py")], cwd=D)
        return

    # Value-first prototypes route: --frames value-proto renders value-proto/
    if args.frames == "value-proto":
        run([sys.executable, os.path.join(D, "value-proto", "build_value_proto.py")], cwd=D)
        return

    cfg = read_config()
    dur = cfg["frames"] / 30.0
    out = args.out or os.path.join(D, "out", "promo-20s-vertical.mp4")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    silent = os.path.join(D, "out", "video-silent.mp4")

    # --- 1. Remotion render -------------------------------------------
    if args.audio_only:
        if not os.path.exists(silent):
            sys.exit("FAILED: --audio-only needs out/video-silent.mp4 from a previous render")
        print("audio-only: reusing", silent)
    else:
        cmd = ["npx", "remotion", "render", "Promo", silent]
        # GH-aware: only pass --browser-executable when the VM-local
        # chrome-headless-shell actually exists; on the GitHub runner
        # it does not, and Remotion resolves its own browser.
        if os.path.exists(CHROME):
            cmd += ["--browser-executable", CHROME]
        cmd += ["--concurrency", args.concurrency]
        if args.frames:
            cmd += ["--frames", args.frames]
        run(cmd, cwd=D)
        print("silent render done:", silent)

    if args.silent and not args.with_audio:
        run(["cp", silent, out])
        print("wrote (silent):", out)
        return

    # --- 2. audio ------------------------------------------------------
    # V16: voice ONLY. No SFX, no music. The voice is already
    # loudnormed to I=-16 at assembly; just pad to the film length
    # and run one safety limiter (0.98).
    assets = os.path.join(D, "assets")
    voice = os.path.join(assets, cfg["voice"]) if cfg["voice"] else None
    if not voice or not os.path.exists(voice):
        print("no voice file — writing silent video")
        run(["cp", silent, out])
        return

    off = int(cfg["voiceOffsetSec"] * 1000)
    fc = (f"[0:a]adelay={off}|{off},apad=whole_dur={dur},"
          "alimiter=limit=0.98,aresample=48000[a]")
    mixed = os.path.join(D, "out", "audio-mixed.m4a")
    run(["ffmpeg", "-y", "-i", voice,
         "-filter_complex", fc, "-map", "[a]", "-c:a", "aac", "-b:a", "192k",
         "-t", str(dur), mixed], cwd=D)
    print("mixed audio (voice only, 0 SFX):", mixed)

    # --- 3. mux + measure ---------------------------------------------
    run(["ffmpeg", "-y", "-i", silent, "-i", mixed,
         "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "copy",
         "-shortest", out], cwd=D)
    print("wrote:", out)

    r = subprocess.run(["ffmpeg", "-i", out, "-af",
                        "loudnorm=print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    m = re.search(r"\{[^}]*\}", r.stderr, re.S)
    if m:
        try:
            ln = json.loads(m.group(0))
            print("loudness: I=%s LUFS TP=%s dBTP LRA=%s" %
                  (ln.get("input_i"), ln.get("input_tp"), ln.get("input_lra")))
        except json.JSONDecodeError:
            print("loudnorm parse failed")
    r2 = subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                         "stream=width,height,r_frame_rate,duration,codec_name",
                         "-of", "default=noprint_wrappers=1", out],
                        capture_output=True, text=True)
    print(r2.stdout.strip())


if __name__ == "__main__":
    main()
