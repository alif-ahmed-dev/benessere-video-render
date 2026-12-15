#!/usr/bin/env python3
import subprocess, sys, os
out = "output/promo-30s-vertical.mp4"
if "--out" in sys.argv: out = sys.argv[sys.argv.index("--out")+1]
os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
subprocess.run([sys.executable, "demo-dec15/build_demo.py", "--out", out], check=True)
