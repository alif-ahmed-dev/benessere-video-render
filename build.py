#!/usr/bin/env python3
"""Render a promo from the template.

  python3 build.py                  # full 30s video + audio (assets/voice.mp3 + music.mp3)
  python3 build.py --silent         # video only, no audio mix
  python3 build.py --frames 0-299   # test render (first 10s), silent unless --with-audio
  python3 build.py --out my-video.mp4

Pipeline (same as v7/v8, proven):
  1. Remotion render (silent) with the stock chrome-headless-shell.
     Local VM: --concurrency=1 (2 crashed the browser). GitHub runner:
     concurrency 2 is fine (4 CPU / 15 GB).
  2. ffmpeg audio: voice at +offset, music bed ducked under voice,
     whoosh/pop/ping/thud/riser SFX from config slots, loudnorm -14 LUFS, mux.
     v10 is SFX-ONLY (halal): no music file in config -> silent bed.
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
# install` after `npm ci`). Round 6: GH-aware (was a hard-coded
# --browser-executable that would fail on the runner).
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
    # Strip // comments first: the v11 audio arrays carry inline comments
    # ("// question bubbles land") that the old [0-9.,\s] capture choked on.
    src = re.sub(r"//[^\n]*", "", open(os.path.join(D, "src", "config.ts")).read())
    cfg = {}
    for key in ["voiceOffsetSec", "musicStartSec", "musicVolume"]:
        m = re.search(rf"{key}:\s*([0-9.]+)", src)
        cfg[key] = float(m.group(1)) if m else 0
    for key in ["voice", "music"]:
        m = re.search(rf"{key}:\s*'([^']+)'", src)
        cfg[key] = m.group(1) if m else None
    cfg["whoosh"] = [float(x) for x in re.search(r"whooshAtSec:\s*\[([^\]]+)\]", src, re.S).group(1).split(",") if x.strip()]
    cfg["pop"] = [float(x) for x in re.search(r"popAtSec:\s*\[([^\]]+)\]", src, re.S).group(1).split(",") if x.strip()]
    for key in ["ping", "pingHigh", "click", "tick", "bass", "thud", "riser", "softPop", "softTick"]:
        m = re.search(rf"{key}AtSec:\s*\[([^\]]+)\]", src, re.S)
        cfg[key] = [float(x) for x in m.group(1).split(",") if x.strip()] if m else []
    m = re.search(r"durationFrames:\s*(\d+)", src)
    cfg["frames"] = int(m.group(1)) if m else 900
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
    out = args.out or os.path.join(D, "out", "promo-30s-vertical.mp4")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    silent = os.path.join(D, "out", "video-silent.mp4")

    # --- 1. Remotion render -------------------------------------------
    if args.audio_only:
        if not os.path.exists(silent):
            sys.exit("FAILED: --audio-only needs out/video-silent.mp4 from a previous render")
        print("audio-only: reusing", silent)
    else:
        cmd = ["npx", "remotion", "render", "Promo", silent]
        # GH-aware (round 6): only pass --browser-executable when the
        # VM-local chrome-headless-shell actually exists; on the GitHub
        # runner it does not, and Remotion resolves its own browser.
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
    audio = cfg
    assets = os.path.join(D, "assets")
    voice = os.path.join(assets, audio["voice"]) if audio["voice"] else None
    music = os.path.join(assets, audio["music"]) if audio["music"] else None
    if not voice or not os.path.exists(voice):
        print("no voice file — writing silent video")
        run(["cp", silent, out])
        return

    # SFX track: one NAMED sound per visible action (v11 cue map) —
    # ping only for messages, click only for face flips, tick only for
    # counters, bass only on cuts + the $19 slam, pop only for landings,
    # whoosh only for the one transition, thud only for the stamp.
    # Each SFX starts 2-3 frames BEFORE its visual (times in config).
    sfx_parts, labels = [], []
    sfx_files = {
        "whoosh": os.path.join(assets, "sfx-whoosh.wav"),
        "pop": os.path.join(assets, "sfx-pop.wav"),
        "ping": os.path.join(assets, "sfx-ping.wav"),
        "pingHigh": os.path.join(assets, "sfx-ping-high.wav"),
        "click": os.path.join(assets, "sfx-click.wav"),
        "tick": os.path.join(assets, "sfx-tick.wav"),
        "bass": os.path.join(assets, "sfx-bass.wav"),
        "thud": os.path.join(assets, "sfx-thud.wav"),
        # riser = last 0.3s of the climax only (sfx-riser-03.wav), per the
        # plan's J-cut spec (starts 0.3s before the stamp).
        "riser": os.path.join(assets, "sfx-riser-03.wav"),
        "softPop": os.path.join(assets, "sfx-pop.wav"),  # same file, quieter
        # round 3: the gap fillers alternate softPop / softTick so the
        # tail is not one identical sample ten times.
        "softTick": os.path.join(assets, "sfx-tick.wav"),
    }
    present = {k: v for k, v in sfx_files.items() if os.path.exists(v)}
    for k in sorted(set(sfx_files) - set(present)):
        print(f"missing SFX file, slots skipped: {sfx_files[k]}")
    if present:
        inputs = []
        idx = {}
        for i, k in enumerate(present):
            inputs += ["-i", present[k]]
            idx[k] = i
        n = 0
        # per-kind gain: the stamp thud is the loudest file in the kit
        # (-0.1 dBFS) — at full gain it stepped on "Nineteen" and pushed
        # the mix over 0 dBFS (review found +1.63 dBTP). -6 dB here.
        # Bass is also -0.1 dBFS: -4 dB so the cut hits land, not clip.
        # Click is -0.7 dBFS: -2 dB. Tick was boosted to -6.7 dBFS in the
        # file itself; full gain here.
        # V12 round 1b: SFX transients capped the mix (mix-pre TP +0.11)
        # so loudnorm could not lift the body to -14 LUFS (landed -17.39).
        # Lower the loudest SFX ~3 dB to give loudnorm headroom; the
        # SFX/voice balance is unchanged in relative terms (voice is
        # still loudest) and the gate checks relative SFX energy.
        # Round 4 (fix H): SFX sat 19-22 dB below the voice (RMS) at the
        # scene cuts and no transient was detectable in the mix at any cut
        # (3 critics). Gains raised ~+2-3 dB per kind so the cut hits
        # (bass/pop/click) and the tail fillers (softPop/softTick) read
        # against the voice; the 0.7x amix headroom stays (round-3 peak
        # was 0.865, gate check 14 caps it at 0.99 — re-measure after).
        # Round 6 (fix 7): SFX audible at cuts — gains raised
        # SUBSTANTIALLY (~+6 dB, 2x) vs round 4. The critics rated Sound
        # 4.5/10: the cut hits (bass/pop/click) and the tail fillers
        # sat 19-22 dB below the voice and no transient was detectable
        # in the mix at any cut. The old gains (bass 0.65, thud 0.5,
        # pop 1.0) put the loudest SFX ~0.3-0.4 in the SFX track while
        # the voice peaks near 1.0. The new gains put the cut hits
        # near the voice. The coincident piles (bass+pop+tick on one
        # onset) are tamed by the alimiter on the SFX track below
        # (limit 0.9), not by lowering the gains — so the SFX stay
        # loud AND the track never clips (gate check 14 caps it at
        # 0.99; re-measure after the GH render).
        vol_map = {"softPop": "volume=1.0", "softTick": "volume=1.1",
                   "thud": "volume=1.0", "tick": "volume=1.4",
                   "whoosh": "volume=1.2", "ping": "volume=1.2",
                   "riser": "volume=1.2",
                   "bass": "volume=1.2", "click": "volume=1.5",
                   "pop": "volume=1.8"}
        # Round 4 (fix G): per-PLACEMENT dips — two SFX sit on number
        # words and mask them. The timings stay; only their level drops
        # under the number words. Keyed by (kind, config time in seconds).
        # Round 6: keys re-keyed to the FINAL (post-snap) config times —
        # the pop snapped f69 -> f68 = 2.276s (Oak badge, on the ",350"
        # word), the first count-down tick f123 = 4.087s (on the
        # "overdue" word onset). See the snap table in qa/sound-plan.md.
        dips = {("pop", 2.276): "volume=0.30", ("tick", 4.087): "volume=0.50",
                # Round 7 (fix 4b, loudness): the mid-scene face-flip
                # click at 8.661s (film f260) is the mix-pre TP driver
                # (peak 1.414 with the voice) and caps loudnorm's gain,
                # so final I lands just outside the gate. Dipping it to
                # 1.2 (-2 dB) buys loudness headroom; it is NOT a cut hit
                # (the f238 cut click at 7.964 stays at 1.5) and its
                # timing is unchanged.
                ("click", 8.661): "volume=1.2"}
        # Round 7 (fix 4a/4b): per-PLACEMENT boosts — the cut hits that
        # still measured under +6 dB in acceptance (iv). Keyed by (kind,
        # config time in seconds), applied AFTER the dips (a boost
        # replaces the kind gain, same as a dip). Every boosted peak is
        # kept under the check-14 cap: the gate measures the SFX track
        # as s16le-16k < 0.99, which is a 1.400 cap in f32le-16k units
        # (ffmpeg's stereo->mono downmix applies -3 dB for integer
        # output only). Current track peak 1.394 (the f51 pile) — so
        # NOTHING in the f51 pile (bass/pop/softPop at 1.672s) can be
        # boosted. Boostable: whoosh@7.933 (file -3.9 dBFS, 0.64 x 2.0
        # = 1.28), bass@10.733 (0.99 x 1.35 = 1.34), bass@17.433
        # (0.99 x 1.35 = 1.34), pop@12.817 the new pill pop (0.89 x 1.5
        # = 1.34). The f238 click (0.92 x 1.5 = 1.38) is NOT boosted —
        # it is already at the cap; the f238 cut is carried by the
        # voice-makeup cut + the whoosh moved onto the cut instead.
        boosts = {("whoosh", 7.933): "volume=2.0",
                  ("bass", 10.733): "volume=1.35",
                  ("bass", 17.433): "volume=1.35",
                  ("pop", 12.817): "volume=1.5"}
        # Round 4b (gate check 12): the tick dip was 0.40 — the dipped tick
        # measured 0.025 vs the check's 0.026 threshold (JUST below, by
        # 0.001). 0.50 lifts it to ~0.031, above the threshold, while still
        # dipping it 6 dB under a normal tick. (The dip's original purpose
        # — SFX masking — is disproven by the voice-only control test; see
        # ROUNDS.md. The dip stays as a modest level reduction, not a fix.)
        for kind, prefix in [("whoosh", "w"), ("pop", "p"), ("ping", "g"),
                             ("pingHigh", "h"), ("click", "c"), ("tick", "k"),
                             ("bass", "b"), ("thud", "t"),
                             ("riser", "r"), ("softPop", "q"), ("softTick", "u")]:
            if kind not in idx:
                continue
            for t in audio.get(kind, []):
                ms = int(t * 1000)
                # Per-placement gain, reset every iteration: the kind gain
                # by default, the dip for the two masking placements.
                vol = f",{vol_map[kind]}" if kind in vol_map else ""
                # Round 4 (fix G): a per-placement dip replaces the kind gain
                # for the two masking placements (pop@2.252, tick@4.853).
                # (Was above the loop in the first draft — UnboundLocalError,
                # `t` is the loop variable; fixed before the re-run.)
                if (kind, round(t, 3)) in dips:
                    vol = f",{dips[(kind, round(t, 3))]}"
                # Round 7 (fix 4a/4b): a per-placement boost replaces the
                # kind gain for the four cut-hit placements above.
                if (kind, round(t, 3)) in boosts:
                    vol = f",{boosts[(kind, round(t, 3))]}"
                # Round 3 (pro-video-editor QA: 2-5ms crossfade on every
                # cut): a 4ms fade-in on every placed SFX so no onset
                # clicks. The fade is on the source file, BEFORE the
                # delay — fading after adelay would fade silence.
                # V12 round 2: the bass file rings 0.8s, so the $2,015 bass
                # (f480) bled through the whole planned silence before the
                # CTA. Bass hits fade out 0.30-0.55s — still a solid hit,
                # but the cut stays tight and the silence stays silent.
                extra = ",afade=t=out:st=0.3:d=0.25" if kind == "bass" else ""
                sfx_parts.append(f"[{idx[kind]}:a]afade=t=in:st=0:d=0.004{extra},adelay={ms}|{ms}{vol},apad=whole_dur={dur}[{prefix}{n}]")
                labels.append(f"[{prefix}{n}]")
                n += 1
        # Round 3 (check 14): the raw SFX mix peaked at 0.999 (essentially
        # full scale — two overlapping SFX could clip the 16-bit
        # intermediate). A 0.9x gain gives it headroom; the loudnorm
        # stage re-normalises the final mix, so the SFX/voice balance
        # is unchanged.
        # V12 round 3 (fix round 1): the onset-snapped mix still peaked
        # at 1.000 with 6 clipped samples — snapping pulled near-coincident
        # SFX (tick+bass, pop+softPop+softTick) onto the exact same onset,
        # so they sum coherently. 0.7x gives the piles headroom; the SFX
        # sit ~2 dB quieter vs the voice, still inside the plan's
        # -10..-15 dB band (V11 measured -5.7 dB).
        # Round 4b (gate check 14): the raised fix-H gains pushed the SFX
        # track back to 1.000 (the f323 pile: bass+pop+tick at full gain).
        # 0.6x restores headroom (~0.86 peak); the kind gains stay raised,
        # so the SFX are still ~+1-2 dB vs round 3 in the final mix.
        # Round 6 (fix 7): the raised kind gains push the coincident
        # piles (bass+pop+tick on one onset) over full scale. A limiter
        # on the SFX track caps the peak at 0.9 — the piles are tamed
        # without lowering the gains, so the SFX stay loud AND the
        # track never clips (gate check 14 caps it at 0.99).
        sfx_parts.append("".join(labels) + f"amix=inputs={len(labels)}:duration=first:normalize=0,volume=0.6,alimiter=limit=0.9:level=false[sfx]")
        sfx = os.path.join(D, "out", "sfx-track.wav")
        run(["ffmpeg", "-y", "-v", "error"] + inputs +
            ["-filter_complex", ";".join(sfx_parts), "-map", "[sfx]", "-t", str(dur), sfx])
    else:
        sfx = None
        print("no SFX files — skipping SFX")

    # music bed
    music_bed = os.path.join(D, "out", "music-bed.wav")
    if music and os.path.exists(music):
        run(["ffmpeg", "-y", "-v", "error", "-ss", str(audio["musicStartSec"]), "-t", str(dur),
             "-i", music, "-af", f"volume={audio['musicVolume']},afade=t=out:st={dur-1}:d=1", music_bed])
    else:
        run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"anullsrc=r=48000:cl=stereo",
             "-t", str(dur), music_bed])

    # voice at +offset (round 3: 5ms fade-in at the voice onset, 0.4s,
    # so the voice never starts with a click — same crossfade rule).
    voice_pad = os.path.join(D, "out", "voice-pad.wav")
    off_ms = int(audio["voiceOffsetSec"] * 1000)
    # V12 round 1b: the raw Rumi voice is peaky (I=-22.3 LUFS, TP -2.9)
    # so loudnorm alone could not lift the 30 s film to -14 (it stalled
    # at -17.3 — the transient peaks capped the gain). A gentle broadcast
    # compressor (threshold -18 dB, ratio 4, +8 dB makeup) tames the peaks
    # first; with it the voice alone measures -14.50 LUFS / -1.50 dBTP
    # and the final mix lands on target. Timing is unchanged (the
    # compressor adds no delay), so all Whisper word times still hold.
    # Round 7 (fix 4b): makeup 8 -> 2. NOTE: ffmpeg's acompressor
    # `makeup` is a LINEAR factor (range 1-64; 0 is out of range), not
    # dB — makeup 8 was x8 (+18 dB), makeup 2 is x2 (+6 dB), so this
    # is a 12 dB cut on the voice. E2 measured the effect: voice-pad
    # peak 1.663 -> 1.059, mix-pre I -7.03 -> -18.00, and the f238 cut
    # still measured +1.7 dB in every method-2 window — the click
    # (1.38 float) is at the check-14 cap and cannot be boosted, so
    # the voice must fall for the cut hits to stand out. The compressor
    # still tames the raw Rumi peakiness (threshold/ratio unchanged);
    # only the makeup is cut. Loudnorm restores the overall -14 LUFS
    # level, so the voice stays equally loud on average — only its
    # peaks drop. E2 also showed the cost: with the voice quieter, the
    # SFX piles dominate mix-pre TP and loudnorm's TP ceiling caps the
    # gain (E2 final I=-16.03, just outside the gate) — so the loudnorm
    # TP target is raised -1.5 -> -1.0 below (the gate allows TP <=
    # -1.0), which buys ~0.5 dB of gain back. Re-measure loudness + TP.
    # Makeup 1 (x1, no makeup) was REJECTED: it would drop the voice
    # another ~6 dB and push final I to ~-18, a gate fail.
    duck = ("volume='1-0.65*max(0,1-abs(t-1.70)/0.06)"
            "-0.65*max(0,1-abs(t-10.73)/0.06)"
            "-0.5*max(0,1-abs(t-15.40)/0.06)"
            "-0.5*max(0,1-abs(t-17.20)/0.06)':eval=frame,")
    run(["ffmpeg", "-y", "-v", "error", "-i", voice, "-af",
         f"acompressor=threshold=0.125:ratio=4:attack=5:release=150:makeup=2,"
         f"adelay={off_ms}|{off_ms},apad=whole_dur={dur},{duck}afade=t=in:st={audio['voiceOffsetSec']}:d=0.005", voice_pad])
    # Round 4 (fix H): brief voice ducks at the 4 gap cuts (f51/322/462/
    # 516 — mix times 1.70/10.73/15.40/17.20s), so the cut-hit SFX
    # transient reads against the voice instead of under it. Each dip is
    # a 0.12s triangle, 0.5 deep (-6 dB), placed AFTER adelay so `t` is
    # mix time. Round 7 (fix 4b): the f51 and f322 ducks are deepened
    # to 0.65 (-9.6 dB) — the two cuts whose basses sit in the gaps and
    # still measured under +6 dB; the f462/f516 ducks stay 0.5. The f238 cut is EXCLUDED: the word "One" starts exactly
    # on it, and ducking there would eat the word (the whoosh + the f239
    # click carry that cut instead). All four dipped cuts sit in
    # inter-word gaps (f52-59, f320-328, f448-467, f512-523). Round 6:
    # cuts moved with the splice (was f51/329/467/522 -> 1.70/10.97/
    # 15.57/17.40s).

    # mix: duck music under voice, add sfx -> mix-pre.wav, then TWO-PASS
    # loudnorm (measure, then dynamic normalize). Single-pass loudnorm
    # could not hit -14 LUFS with this material: the sharp pop/thud
    # transients forced a hard limiter (0.50) that ate the loudness
    # (-17.07 LUFS) and still left TP at -0.60. Two-pass dynamic mode
    # hits the target AND respects the true-peak ceiling by itself.
    mix_pre = os.path.join(D, "out", "mix-pre.wav")
    if sfx:
        run(["ffmpeg", "-y", "-v", "error", "-i", music_bed, "-i", voice_pad, "-i", sfx,
             "-filter_complex",
             "[0:a][1:a]sidechaincompress=threshold=0.15:ratio=6:attack=8:release=350[ducked];"
             "[ducked][1:a]amix=inputs=2:duration=first:normalize=0[mix];"
             "[mix][2:a]amix=inputs=2:duration=first:normalize=0[pre]",
             "-map", "[pre]", "-t", str(dur), mix_pre])
    else:
        run(["ffmpeg", "-y", "-v", "error", "-i", music_bed, "-i", voice_pad,
             "-filter_complex",
             "[0:a][1:a]sidechaincompress=threshold=0.15:ratio=6:attack=8:release=350[ducked];"
             "[ducked][1:a]amix=inputs=2:duration=first:normalize=0[pre]",
             "-map", "[pre]", "-t", str(dur), mix_pre])

    audio_final = os.path.join(D, "out", "audio-final.wav")
    r = subprocess.run(["ffmpeg", "-i", mix_pre, "-af",
                        "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                        "-f", "null", "-"], capture_output=True, text=True)
    m = re.search(r"\{[^}]*\"input_i\"[^}]*\}", r.stderr, re.S)
    if not m:
        sys.exit("FAILED: loudnorm measure pass produced no stats")
    ms = json.loads(m.group(0))
    print(f"mix-pre loudness: I={ms['input_i']} TP={ms['input_tp']} "
          f"LRA={ms['input_lra']} offset={ms['target_offset']}")
    ln2 = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={ms['input_i']}:"
           f"measured_TP={ms['input_tp']}:measured_LRA={ms['input_lra']}:"
           f"measured_thresh={ms['input_thresh']}:offset={ms['target_offset']}:"
           # Round 7 (fix 4b): TP target -1.5 -> -1.0 was TRIED in E3
           # and REVERTED — it bought no gain (E3 final I=-16.13 vs
           # E2 -16.03 with TP -1.5) and it eats TP headroom on the GH
           # render. The -1.5 target is the round-6 value, proven to
           # pass on GH (TP -3.09 dBTP).
           # Round 7 (fix 4b): linear=true — STATIC gain. The dynamic mode
           # (linear=false) applies time-varying gain that ducks exactly
           # at loud transients, so the cut-hit SFX peaks were suppressed
           # in the final mix (round-6 acceptance (iv) measured ~0 dB at
           # every cut despite the SFX track itself peaking near full
           # scale). With a static gain the SFX/voice balance of the
           # mix-pre is preserved into the final mix; the two-pass
           # measured values still land loudness on target, and the
           # alimiter below still guarantees the true-peak ceiling.
           # Re-measure loudness + TP after any gain change.
           f"linear=true,alimiter=limit=0.50:level=false")
    run(["ffmpeg", "-y", "-v", "error", "-i", mix_pre, "-af", ln2,
         "-t", str(dur), audio_final])

    run(["ffmpeg", "-y", "-v", "error", "-i", silent, "-i", audio_final,
         "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
         "-movflags", "+faststart", "-t", str(dur), out])
    print("wrote:", out)


if __name__ == "__main__":
    main()
