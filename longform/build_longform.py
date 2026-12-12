#!/usr/bin/env python3
"""Build the landlord long-form tutorial: Remotion silent render + voice/SFX
mix (halal: voice + SFX only, NO music) + loudnorm -14 LUFS + mux.
Runs on the GitHub Actions runner (invoked from root build.py --frames longform)
or locally. Voice wavs + timing.json are pre-generated (gen_voice.py)."""
import argparse, array, json, os, subprocess, sys, wave

D = os.path.dirname(os.path.abspath(__file__))
SR = 24000

def run(cmd, **kw):
    print("+", " ".join(str(c) for c in cmd), flush=True)
    r = subprocess.run(cmd, cwd=D, **kw)
    if r.returncode != 0:
        sys.exit(f"FAILED: {' '.join(str(c) for c in cmd)}")

def read_wav(path):
    with wave.open(path) as w:
        n, ch, sw = w.getnframes(), w.getnchannels(), w.getsampwidth()
        raw = w.readframes(n)
    a = array.array("h"); a.frombytes(raw)
    if ch == 2:
        a = array.array("h", [(a[i] + a[i + 1]) // 2 for i in range(0, len(a) - 1, 2)])
    return a

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--concurrency", default="2")
    args = ap.parse_args()
    out = os.path.abspath(args.out)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    os.makedirs(os.path.join(D, "out"), exist_ok=True)

    timing = json.load(open(os.path.join(D, "src", "timing.json")))
    total = timing["totalDur"]

    # fonts/logo: reuse repo-root public/ when not vendored in longform/
    import shutil
    root_public = os.path.join(D, "..", "public")
    fonts_dst = os.path.join(D, "public", "fonts")
    if not os.path.exists(os.path.join(fonts_dst, "Montserrat-Bold.ttf")):
        os.makedirs(fonts_dst, exist_ok=True)
        for f in os.listdir(os.path.join(root_public, "fonts")):
            shutil.copy(os.path.join(root_public, "fonts", f), fonts_dst)
    if not os.path.exists(os.path.join(D, "public", "logo.png")):
        shutil.copy(os.path.join(root_public, "logo-leaf.png"),
                    os.path.join(D, "public", "logo.png"))

    # 1. silent render
    silent = os.path.join(D, "out", "silent.mp4")
    run(["npx", "remotion", "render", "src/index.ts", "LandlordTutorial", silent,
         "--concurrency", args.concurrency, "--codec", "h264", "--crf", "18"])

    # 2. audio: voice beats at their starts + subtle SFX
    mix = array.array("f", bytes(4 * (int(total * SR) + SR)))
    def place(audio, at, gain=1.0):
        i = int(at * SR)
        g = gain / 32768.0
        for k in range(min(len(audio), len(mix) - i)):
            mix[i + k] += audio[k] * g
    for b in timing["beats"]:
        place(read_wav(os.path.join(D, "assets", "voice", b["id"] + ".wav")), b["start"])
    sfx = {n: read_wav(os.path.join(D, "assets", "sfx", f"sfx-{n}.wav"))
           for n in ["pop", "thud", "click", "whoosh", "ping"]}
    by_id = {b["id"]: b for b in timing["beats"]}
    def at(bid, off=0.0):
        return by_id[bid]["start"] + off
    for b in timing["beats"]:
        if b["chapter"]:
            place(sfx["whoosh"], b["start"] - 0.15, 0.10)
    place(sfx["pop"], at("hook1", 2.7), 0.16)
    place(sfx["pop"], at("walk1", 0.4), 0.14)
    place(sfx["thud"], at("walk6", 1.85), 0.30)   # PAID stamp
    place(sfx["thud"], at("walk7", 2.6), 0.34)    # $0 lands
    place(sfx["pop"], at("walk8", 0.9), 0.16)
    place(sfx["click"], at("exp1", 1.2), 0.12)
    place(sfx["thud"], at("exp2", 1.6), 0.26)     # red X
    place(sfx["ping"], at("exp5", 1.4), 0.14)
    for k in range(3):
        place(sfx["click"], at("rout2", 0.8 + k * 2.6), 0.13)
    place(sfx["pop"], at("cta1", 1.6), 0.15)
    place(sfx["thud"], at("cta2", 4.3), 0.28)     # $24 stamp
    place(sfx["ping"], at("cta3", 2.0), 0.14)
    wav_path = os.path.join(D, "out", "audio.wav")
    pcm = array.array("h", [max(-32112, min(32112, int(v * 32767))) for v in mix])
    with wave.open(wav_path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())

    # 3. loudnorm + mux
    run(["ffmpeg", "-y", "-i", silent, "-i", wav_path,
         "-map", "0:v", "-map", "1:a", "-c:v", "copy",
         "-af", "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000",
         "-c:a", "aac", "-b:a", "192k", "-t", str(total),
         "-movflags", "+faststart", out])
    print("wrote:", out)

    # Publish our own copy under a stable name (workflow publish step races
    # with concurrent runs; pull-rebase + retry here is resilient).
    repo = os.path.abspath(os.path.join(D, ".."))
    if os.path.isdir(os.path.join(repo, ".git")):
        import shutil, time
        dst = os.path.join(repo, "renders", "landlord-tutorial-v1.mp4")
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy(out, dst)
        def git(*a):
            return subprocess.run(["git", "-C", repo] + list(a),
                                  capture_output=True, text=True)
        git("config", "user.name", "muse-render-bot")
        git("config", "user.email", "muse-render-bot@users.noreply.github.com")
        git("add", "renders/landlord-tutorial-v1.mp4")
        git("commit", "-m", "Render landlord long-form tutorial v1")
        for attempt in range(6):
            r = git("push")
            if r.returncode == 0:
                print("published renders/landlord-tutorial-v1.mp4")
                break
            print("push rejected, pull-rebase retry", attempt)
            git("pull", "--rebase")
            time.sleep(5)

if __name__ == "__main__":
    main()
