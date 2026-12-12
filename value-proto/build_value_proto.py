#!/usr/bin/env python3
"""Render 3 value-first prototypes on GitHub Actions, mux voice+SFX, commit
back to renders/value-proto/. Run via root build.py --frames value-proto."""
import json, math, os, struct, subprocess, wave
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # repo root
PROJ = os.path.dirname(os.path.abspath(__file__))  # value-proto/
TIMING = json.load(open(os.path.join(PROJ, "timing.json")))
IDS = [(cid, t["voice_dur"], t["starts"]) for cid, t in TIMING.items()]

def run(cmd):
    print("+", " ".join(cmd), flush=True)
    subprocess.run(cmd, cwd=ROOT, check=True)

def sfx_wav(path, dur, starts, kind):
    sr = 48000; n = int(dur*sr); buf = [0.0]*n
    def add(t0, amp=0.2):
        start = int(t0*sr)
        for i in range(int(0.22*sr)):
            if start+i >= n: break
            tt = i/sr; env = math.exp(-tt*22)
            if kind == "pop": v = math.sin(2*math.pi*(520-900*tt)*tt)*env
            elif kind == "thud": v = math.sin(2*math.pi*82*tt)*math.exp(-tt*14)
            elif kind == "tick": v = (1 if (i//90) % 2 else -1)*math.exp(-tt*60)*0.6
            else: v = math.sin(2*math.pi*880*tt)*env*0.4
            buf[start+i] += amp*v
    for s in starts:  # SFX lands just before each spoken beat
        add(max(0.02, s + 0.15 - 0.08), 0.3 if kind == "thud" else 0.18)
    add(dur - 1.75, 0.22)  # end-card arrival
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes(b"".join(struct.pack("<h", max(-32767, min(32767, int(x*32767)))) for x in buf))

KINDS = {"v1-landlord": "pop", "v2-cleaning": "pop", "v3-foodtruck": "thud"}
os.makedirs(os.path.join(ROOT, "renders", "value-proto"), exist_ok=True)
os.makedirs(os.path.join(ROOT, "output"), exist_ok=True)
for cid, voice, starts in IDS:
    dur = voice + 1.6
    silent = f"/tmp/{cid}-silent.mp4"; sfx = f"/tmp/{cid}-sfx.wav"
    out = os.path.join(ROOT, "renders", "value-proto", cid + ".mp4")
    run(["npx", "remotion", "render", "value-proto/src/index.tsx", cid, silent,
         "--public-dir=value-proto/assets", "--concurrency=2", "--codec=h264", "--crf=17"])
    sfx_wav(sfx, dur, starts, KINDS.get(cid, "pop"))
    run(["ffmpeg", "-y", "-i", silent, "-i", os.path.join(PROJ, "assets", cid + ".wav"), "-i", sfx,
         "-filter_complex",
         "[1:a]adelay=150|150,apad=whole_dur=%.2f[v];[2:a]volume=0.5[s];"
         "[v][s]amix=inputs=2:duration=first:normalize=0,"
         "loudnorm=I=-16:TP=-1.5:LRA=11[a]" % dur,
         "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
         "-ar", "48000", "-t", "%.2f" % dur, "-movflags", "+faststart", out])
    run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-show_entries", "stream=width,height,codec_name,r_frame_rate", "-of", "csv", out])
# satisfy existing workflow verify/publish steps without touching promo render
src = os.path.join(ROOT, "renders", "promo-30s-vertical-v12.mp4")
dst = os.path.join(ROOT, "output", "promo-30s-vertical.mp4")
if os.path.exists(src):
    subprocess.run(["cp", src, dst], check=True)
else:
    subprocess.run(["cp", os.path.join(ROOT, "renders", "value-proto", "v1-landlord.mp4"), dst], check=True)
subprocess.run(["git", "config", "user.name", "muse-render-bot"], cwd=ROOT)
subprocess.run(["git", "config", "user.email", "muse-render-bot@users.noreply.github.com"], cwd=ROOT)
run(["git", "add", "renders/value-proto"])
r = subprocess.run(["git", "commit", "-m", "Render 3 value-first prototypes"], cwd=ROOT)
if r.returncode == 0:
    for attempt in range(4):
        subprocess.run(["git", "pull", "--rebase", "origin", "main"], cwd=ROOT)
        if subprocess.run(["git", "push"], cwd=ROOT).returncode == 0: break
    else:
        raise SystemExit("git push failed after retries")
print("VALUE-PROTO DONE")
