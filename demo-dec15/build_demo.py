#!/usr/bin/env python3
"""30s vertical raw screen-demo: Small Landlord Rental Tracker.
Real sample data only (xlsx Jan-Jun 2026): due 22500, collected 21150,
overdue 1350, net 2015, Maple 2400 paid, Oak 1350 overdue,
expenses: faucet 185 (Feb 15), water heater 420 (Apr 10).
PIL frames -> ffmpeg. No music, no voice (halal)."""
import os, subprocess, sys
try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    subprocess.run(["sudo","apt-get","install","-y","-qq","python3-pil"],check=True)
    from PIL import Image, ImageDraw, ImageFont

W, H, FPS, DUR = 1080, 1920, 30, 30
D = os.path.join(os.getcwd(), "demo-dec15") if os.path.exists(os.path.join(os.getcwd(),"demo-dec15","dashboard.png")) else os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else "output/promo-30s-vertical.mp4"
CREAM, GREEN, INK, AMBER, WHITE = (253,251,246), (37,107,66), (26,26,26), (180,83,9), (255,255,255)
LIGHT = (232,243,236)

def font(sz, bold=True):
    names = ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else
             "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
             "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"]
    for n in names:
        if os.path.exists(n):
            return ImageFont.truetype(n, sz)
    return ImageFont.load_default()

def wrap(d, text, f, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) <= maxw:
            cur = t
        else:
            lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def headline(d, text, y, sz=76, color=INK):
    f = font(sz)
    for ln in wrap(d, text, f, W - 120):
        d.text(((W - d.textlength(ln, font=f)) / 2, y), ln, font=f, fill=color)
        y += sz + 14
    return y

def table(d, x, y, colw, rows, rh=92, fs=40, highlight=None):
    for i, row in enumerate(rows):
        bg = GREEN if i == 0 else (LIGHT if i % 2 == 0 else WHITE)
        if highlight is not None and i == highlight:
            bg = (254, 243, 199)
        d.rounded_rectangle([x, y, x + sum(colw), y + rh], 14, fill=bg)
        cx = x + 24
        for j, cell in enumerate(row):
            col = WHITE if i == 0 else (AMBER if cell == "Overdue" else INK)
            d.text((cx, y + rh/2 - fs/2 - 4), cell, font=font(fs, i == 0), fill=col)
            cx += colw[j]
        y += rh + 10
    return y

dash = Image.open(os.path.join(D, "dashboard.png")).convert("RGB")  # 1200x750 real preview

def frame(t):
    img = Image.new("RGB", (W, H), CREAM)
    d = ImageDraw.Draw(img)
    if t < 4:  # hook
        headline(d, "Rent due. Rent paid.", 180)
        headline(d, "Who still owes you?", 380, color=GREEN)
        z = 1 + 0.04 * t
        dw = int(980 * z); dh = int(dw * 750 / 1200)
        img.paste(dash.resize((dw, dh)), ((W - dw)//2, 700))
        headline(d, "One spreadsheet. 1-10 units.", 1450, 56)
    elif t < 11:  # rent rows
        headline(d, "Every month, per property", 150, 64)
        crop = dash.crop((40, 300, 1160, 560)).resize((1000, 232))
        img.paste(crop, (40, 380))
        rows = [["Month", "Property", "Due", "Received", "Balance"],
                ["Jun 2026", "Maple St Duplex", "$2,400", "$2,400", "$0"],
                ["Jun 2026", "Oak Ave House", "$1,350", "$0", "$1,350"],
                ["Mar 2026", "Maple St Duplex", "$2,400", "$2,400", "+$50 late"]]
        hl = 1 if t < 7 else 2
        table(d, 30, 760, [165, 320, 150, 180, 205], rows, fs=33, highlight=hl)
        headline(d, "Paid shows. Overdue shows." if t >= 7 else "Type what you received.",
                 1400, 60, GREEN if t >= 7 else INK)
        headline(d, "Balance due = formula. Sample data.", 1600, 40)
    elif t < 18:  # expenses
        headline(d, "Add each bill or repair", 150, 64)
        rows = [["Date", "Property", "Category", "Amount"],
                ["Feb 15", "Maple St Duplex", "Repairs", "$185"],
                ["Apr 10", "Oak Ave House", "Repairs", "$420"],
                ["Jan 5", "Maple St Duplex", "Mortgage", "$1,450"],
                ["Jan 8", "Oak Ave House", "Property Tax", "$320"]]
        hl = 1 + int((t - 11) // 2) % 4
        table(d, 40, 420, [170, 360, 290, 180], rows, fs=38, highlight=hl)
        headline(d, "Leaky faucet $185.", 1080, 56)
        headline(d, "Water heater $420.", 1180, 56)
        headline(d, "Dated. Categorised. Totalled.", 1400, 56, GREEN)
        headline(d, "Sample data, Jan-Jun 2026.", 1520, 40)
    elif t < 25:  # dashboard totals count-up to real totals
        headline(d, "Dashboard does the math", 150, 64)
        p = min(1.0, (t - 18) / 4)
        cards = [("Rent due (Jan-Jun)", 22500), ("Rent collected", 21150),
                 ("Net profit", 2015), ("Overdue rent", 1350)]
        y = 420
        for label, val in cards:
            d.rounded_rectangle([90, y, W-90, y+190], 28, fill=LIGHT, outline=GREEN, width=3)
            d.text((140, y+28), f"${int(val*p):,}", font=font(84), fill=GREEN)
            d.text((140, y+128), label, font=font(42, False), fill=INK)
            y += 225
        headline(d, "Occupancy 91.7% - sample data", 1420, 48)
    else:  # end card
        headline(d, "Small Landlord", 320, 92)
        headline(d, "Rental Tracker", 440, 92)
        dw = 900; dh = int(dw * 750 / 1200)
        img.paste(dash.resize((dw, dh)), ((W-dw)//2, 640))
        headline(d, "$24 once. No monthly fee.", 1300, 64, GREEN)
        headline(d, "Excel + Google Sheets", 1420, 52)
        headline(d, "benessereofficial.pages.dev", 1560, 46)
    return img

os.makedirs("frames_tmp", exist_ok=True)
os.makedirs(os.path.dirname(OUT) or ".", exist_ok=True)
for i in range(FPS * DUR):
    frame(i / FPS).save(f"frames_tmp/{i:04d}.png")
# --- Voiceover: Edge-TTS, voice only, no music (halal) ---
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "edge-tts"], check=True)
SEGS = [
    (0.3, 3.6, "Two to ten units, and rent still tracked in texts?"),
    (4.3, 6.4, "This sheet shows due, paid, and overdue per unit."),
    (11.3, 6.4, "Log a repair, totals update."),
    (18.3, 6.4, "Twenty-two thousand five hundred due, twenty-one thousand one fifty collected, thirteen fifty overdue."),
    (25.2, 4.6, "Annual summary, ready. Twenty-four dollars, once. No monthly fee."),
]
def dur_of(p):
    r = subprocess.run(["ffprobe","-v","error","-show_entries","format=duration",
                        "-of","csv=p=0",p], capture_output=True, text=True)
    return float(r.stdout.strip())
inputs, filters = [], []
for i,(start,window,text) in enumerate(SEGS):
    mp3 = f"voice_{i}.mp3"
    subprocess.run([sys.executable,"-m","edge_tts","--voice","en-US-GuyNeural",
                    "--rate=+8%","--text",text,"--write-media",mp3], check=True)
    d = dur_of(mp3)
    tempo = max(1.0, d/window)
    print(f"seg{i} start={start} dur={d:.2f} window={window} tempo={tempo:.2f}")
    inputs += ["-i", mp3]
    ms = int(start*1000)
    filters.append(f"[{i+1}:a]atempo={tempo:.3f},adelay={ms}|{ms}[a{i}]")
mix = "".join(f"[a{i}]" for i in range(len(SEGS))) + f"amix=inputs={len(SEGS)}:normalize=0,apad,atrim=0:{DUR},loudnorm=I=-16:TP=-1.5[aout]"
subprocess.run(["ffmpeg","-y","-framerate",str(FPS),"-i","frames_tmp/%04d.png"] + inputs +
               ["-filter_complex",";".join(filters+[mix]),"-map","0:v","-map","[aout]",
                "-t",str(DUR),"-c:v","libx264","-pix_fmt","yuv420p","-r",str(FPS),
                "-c:a","aac","-b:a","160k",OUT], check=True)
print("DONE", OUT)
