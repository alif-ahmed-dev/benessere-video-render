import subprocess,sys,os
out="output/promo-30s-vertical.mp4"
if "--out" in sys.argv: out=sys.argv[sys.argv.index("--out")+1]
os.makedirs(os.path.dirname(out) or ".",exist_ok=True)
cmd=[sys.executable,"demo-dec15/build_v5.py","--out",out]
if "--silent" in sys.argv: cmd.append("--silent")
subprocess.run(cmd,check=True)
