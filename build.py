#!/usr/bin/env python3
"""Render the V14 MIDDLE promo (28 s, 1080x1920, 30 fps).

  python3 build.py                  # full 28s video + audio
  python3 build.py --silent         # video only, no audio mix
  python3 build.py --frames 0-299   # test render (first 10s), silent unless --with-audio
  python3 build.py --out my-video.mp4

Pipeline:
  1. Remotion render (silent) with the stock chrome-headless-shell.
     Local VM: --concurrency=1 (2 crashed the browser). GitHub runner:
     concurrency 2 is fine (4 CPU / 15 GB).
  2. ffmpeg audio — SIMPLE on purpose (the round-6/7 lesson):
     voice (already loudnormed to I=-16 at assembly) + exactly 3 SFX
     from config (softPop at the dashboard cut, bass at the $2,015
     landing, pop at the $24 reveal), modest gains, 4 ms fade-in,
     amix, safety limiter at 0.98. NO final loudnorm, NO compressor,
     NO ducking — the round-6/7 chain re-normalised every SFX gain
     away, so the +6 dB bar was reachable in stems only. Three short
     SFX cannot move the integrated loudness materially.
  3. Mux + measure (loudness / true peak) and report.
No bottom captions — all text is kinetic motion text inside the
composition (AL's rule, v5+).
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
    for key in ["pop", "bass", "softPop"]:
        m = re.search(rf"{key}AtSec:\s*\[([^\]]+)\]", src, re.S)
        cfg[key] = [float(x) for x in m.group(1).split(",") if x.strip()] if m else []
    m = re.search(r"durationFrames:\s*(\d+)", src)
    cfg["frames"] = int(m.group(1)) if m else 840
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

    cfg = read_config()
    dur = cfg["frames"] / 30.0
    out = args.out or os.path.join(D, "out", "promo-28s-vertical.mp4")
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
    # V14: voice + 3 SFX only. Voice is already I=-16 (assembly step);
    # the SFX are punctuation, not a bed. No loudnorm, no compressor,
    # no ducking on the final mix. One safety limiter (0.98) only.
    assets = os.path.join(D, "assets")
    voice = os.path.join(assets, cfg["voice"]) if cfg["voice"] else None
    if not voice or not os.path.exists(voice):
        print("no voice file — writing silent video")
        run(["cp", silent, out])
        return

    # (kind, file, gain) — gains modest: the SFX sit under the voice.
    sfx_files = {
        "softPop": (os.path.join(assets, "sfx-pop.wav"), 0.8),
        "bass": (os.path.join(assets, "sfx-bass.wav"), 1.0),
        "pop": (os.path.join(assets, "sfx-pop.wav"), 0.85),  # V14: 0.85, not 1.0 — at 1.0 the pop summed with the "Twenty-four" onset and the final TP hit +0.10 dB
    }
    inputs = ["-i", voice]
    idx = {"voice": 0}
    for i, (k, (f, _g)) in enumerate(sfx_files.items(), start=1):
        if not os.path.exists(f):
            print(f"missing SFX file, slots skipped: {f}")
            continue
        inputs += ["-i", f]
        idx[k] = i

    parts, labels = [], []
    # voice first, at its configured offset (0 in V14)
    off = int(cfg["voiceOffsetSec"] * 1000)
    parts.append(f"[0:a]adelay={off}|{off},apad=whole_dur={dur}[v]")
    labels.append("[v]")
    n = 0
    for kind, (f, gain) in sfx_files.items():
        if kind not in idx:
            continue
        for t in cfg.get(kind, []):
            ms = int(t * 1000)
            # 4 ms fade-in so no onset clicks (v11 rule); bass fades out
            # 0.30-0.55 s so its 0.8 s ring does not bleed into the pause.
            extra = ",afade=t=out:st=0.3:d=0.25" if kind == "bass" else ""
            parts.append(
                f"[{idx[kind]}:a]afade=t=in:st=0:d=0.004{extra},"
                f"adelay={ms}|{ms},volume={gain},apad=whole_dur={dur}[s{n}]")
            labels.append(f"[s{n}]")
            n += 1
    mix = "".join(labels) + f"amix=inputs={len(labels)}:normalize=0,"
    mix += "alimiter=limit=0.98,aresample=48000[a]"
    fc = ";".join(parts) + ";" + mix
    mixed = os.path.join(D, "out", "audio-mixed.m4a")
    run(["ffmpeg", "-y"] + inputs + [
        "-filter_complex", fc, "-map", "[a]", "-c:a", "aac", "-b:a", "192k",
        "-t", str(dur), mixed], cwd=D)
    print("mixed audio:", mixed, f"({n} SFX placements)")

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
