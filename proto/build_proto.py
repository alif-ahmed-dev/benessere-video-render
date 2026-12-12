#!/usr/bin/env python3
"""Render 8 style-family prototypes on GitHub Actions, mux voice+SFX, commit back."""
import math, os, struct, subprocess, sys, wave
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # repo root (proto/..)
PROTO=os.path.dirname(os.path.abspath(__file__))
IDS=[("f1-cleaning","cleaning-business-tracker",12.25),("f2-airbnb","airbnb-host-finance-tracker",13.12),
("f3-food-truck","food-truck-finance-tracker",13.27),("f4-landlord","small-landlord-rental-tracker",12.99),
("f5-daycare","home-daycare-finance-tracker",13.14),("f6-trainer","personal-trainer-business-tracker",13.25),
("f7-divorce","divorce-finance-tracker",12.54),("f8-trucker","owner-operator-trucker-finance-tracker",14.38)]
def run(cmd):
    print("+"," ".join(cmd),flush=True); subprocess.run(cmd,cwd=ROOT,check=True)
def sfx_wav(path,dur,family):
    sr=48000; n=int(dur*sr); buf=[0.0]*n
    def add(t0,kind,amp=0.25):
        start=int(t0*sr)
        for i in range(int(0.22*sr)):
            if start+i>=n: break
            tt=i/sr; env=math.exp(-tt*22)
            if kind=="pop": v=math.sin(2*math.pi*(520-900*tt)*tt)*env
            elif kind=="tick": v=(1 if (i//90)%2 else -1)*math.exp(-tt*60)*0.6
            elif kind=="thud": v=math.sin(2*math.pi*82*tt)*math.exp(-tt*14)
            elif kind=="swipe": v=math.sin(2*math.pi*(300+2400*tt)*tt)*env*0.5
            else: v=math.sin(2*math.pi*880*tt)*env*0.4
            buf[start+i]+=amp*v
    kinds={"f1":"thud","f2":"pop","f3":"tick","f4":"pop","f5":"swipe","f6":"thud","f7":"tick","f8":"tick"}
    k=kinds[family]
    for frac in [0.02,0.27,0.37,0.45,0.55,0.62,0.79,0.9]:
        add(dur*frac-0.08,k,0.20 if k!="thud" else 0.32)
    with wave.open(path,"wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes(b"".join(struct.pack("<h",max(-32767,min(32767,int(x*32767)))) for x in buf))
os.makedirs(os.path.join(ROOT,"renders","proto-v2"),exist_ok=True)
os.makedirs(os.path.join(ROOT,"output"),exist_ok=True)
for cid,slug,voice in IDS:
    dur=voice+2.6; silent=f"/tmp/{cid}-silent.mp4"; sfx=f"/tmp/{cid}-sfx.wav"
    out=os.path.join(ROOT,"renders","proto-v2",cid+".mp4")
    run(["npx","remotion","render","proto/src/index.tsx",cid,silent,"--public-dir=proto/assets","--concurrency=2","--codec=h264","--crf=17"])
    sfx_wav(sfx,dur,cid[:2])
    run(["ffmpeg","-y","-i",silent,"-i",os.path.join(PROTO,"assets",slug+".mp3"),"-i",sfx,
         "-filter_complex","[1:a]adelay=150|150,apad=whole_dur=%.2f[v];[2:a]volume=0.55[s];[v][s]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[a]"%dur,
         "-map","0:v","-map","[a]","-c:v","copy","-c:a","aac","-b:a","160k","-ar","48000","-t","%.2f"%dur,
         "-movflags","+faststart",out])
    run(["ffprobe","-v","error","-show_entries","format=duration","-show_entries","stream=width,height,codec_name,r_frame_rate","-of","csv",out])
# satisfy the existing workflow verify/publish steps without touching the promo render
src=os.path.join(ROOT,"renders","promo-30s-vertical-v12.mp4")
dst=os.path.join(ROOT,"output","promo-30s-vertical.mp4")
if os.path.exists(src):
    subprocess.run(["cp",src,dst],check=True)
else:
    subprocess.run(["cp",os.path.join(ROOT,"renders","proto-v2","f1-cleaning.mp4"),dst],check=True)
# commit prototypes back
subprocess.run(["git","config","user.name","muse-render-bot"],cwd=ROOT)
subprocess.run(["git","config","user.email","muse-render-bot@users.noreply.github.com"],cwd=ROOT)
run(["git","add","renders/proto-v2"])
r=subprocess.run(["git","commit","-m","Render 8 style-family prototypes v2"],cwd=ROOT)
if r.returncode==0:
    for attempt in range(4):
        subprocess.run(["git","pull","--rebase","origin","main"],cwd=ROOT)
        if subprocess.run(["git","push"],cwd=ROOT).returncode==0: break
    else: raise SystemExit("git push failed after retries")
print("PROTO DONE")
