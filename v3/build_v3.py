#!/usr/bin/env python3
"""Build Cleaning Kit promo v3 — TRUE motion-graphics explainer, 30s vertical.
Core rule: everything the voice names appears on screen AT THAT SECOND, with
REAL element motion — pages build themselves band by band (PIL frame renderer),
checklist ticks draw in, quote rows appear row by row. Never a still + zoom.
Pipeline: PIL animated frames -> ffmpeg segments -> concat -> ASS kinetic
captions (Whisper word times) -> voice + ducked music -> mux.
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

D = os.path.dirname(os.path.abspath(__file__))
V2 = os.path.join(os.path.dirname(D), "v2")
KIT = os.path.dirname(D)
FPS = 30
W, H = 1080, 1920
GREEN = (30, 91, 58)
CREAM = (253, 251, 246)
DARK = (20, 40, 28)
FONT_B = os.path.join(V2, "fonts", "Montserrat-Bold.ttf")
FONT_XB = os.path.join(V2, "fonts", "Montserrat-ExtraBold.ttf")
FONT_R = os.path.join(V2, "fonts", "Montserrat-Regular.ttf")

def run(cmd, **kw):
    r = subprocess.run(cmd, **kw)
    if r.returncode != 0:
        sys.exit(f"FAILED: {' '.join(cmd)}")
    return r

def font(path, size):
    return ImageFont.truetype(path, size)

def ease_out(p):
    return 1 - (1 - p) ** 2

# ---------------------------------------------------------------- card base
PAGE_X, PAGE_Y, PAGE_W, PAGE_H = 60, 304, 960, 1242  # fitted page position

def card_base(label, sub=None):
    """Cream card, green label bar, empty bordered page area."""
    c = Image.new("RGB", (W, H), CREAM)
    dr = ImageDraw.Draw(c)
    dr.rounded_rectangle([60, 90, W - 60, 210], radius=28, fill=GREEN)
    f = font(FONT_XB, 58)
    tw = dr.textlength(label, font=f)
    dr.text(((W - tw) / 2, 118), label, font=f, fill=CREAM)
    if sub:
        f2 = font(FONT_R, 34)
        tw2 = dr.textlength(sub, font=f2)
        dr.text(((W - tw2) / 2, 230), sub, font=f2, fill=DARK)
    # page frame (empty cream inside, green border)
    dr.rounded_rectangle([56, 300, 56 + 968, 300 + 1250], radius=10,
                         outline=GREEN, width=4)
    return c

def load_page(path):
    img = Image.open(path).convert("RGB")
    return img.resize((PAGE_W, PAGE_H), Image.LANCZOS)

# ------------------------------------------------------- animated page render
def render_animated_page(page_png, label, sub, dur, out_mp4, bands, ticks=None):
    """Render one page segment as PIL frames piped to ffmpeg.
    bands: list of (f0, f1) fractions of page height, revealed in sequence.
    ticks: list of (x, y, t) in PAGE coords (960x1242 space) + start time."""
    n = int(round(dur * FPS))
    page = load_page(page_png)
    base = card_base(label, sub)
    n_bands = len(bands)
    first, last = 0.15, dur - 0.45
    starts = [first + i * (last - first) / max(1, n_bands - 1) if n_bands > 1 else first
              for i in range(n_bands)]
    # pre-cut band strips
    strips = []
    for (f0, f1) in bands:
        y0, y1 = int(f0 * PAGE_H), int(f1 * PAGE_H)
        strips.append(page.crop((0, y0, PAGE_W, y1)))
    ticks = ticks or []
    # ffmpeg rawvideo pipe
    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
         "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
         "-pix_fmt", "yuv420p", out_mp4],
        stdin=subprocess.PIPE)
    for fi in range(n):
        t = fi / FPS
        frame = base.copy().convert("RGBA")
        # bands slide up + fade in, staggered
        for bi, (f0, f1) in enumerate(bands):
            st = starts[bi]
            if t < st:
                continue
            p = min(1.0, (t - st) / 0.35)
            pe = ease_out(p)
            strip = strips[bi]
            y0 = int(f0 * PAGE_H)
            off = int(36 * (1 - pe))
            a = int(255 * pe)
            ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            ov.paste(strip, (PAGE_X, PAGE_Y + y0 + off))
            # fade the strip via alpha mask
            mask = Image.new("L", strip.size, a)
            ov2 = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            ov2.paste(strip, (PAGE_X, PAGE_Y + y0 + off), mask)
            frame = Image.alpha_composite(frame, ov2)
        # ticks pop in (green circle + white check)
        dr = ImageDraw.Draw(frame)
        for (tx, ty, tt) in ticks:
            if t < tt:
                continue
            p = min(1.0, (t - tt) / 0.25)
            pe = ease_out(p)
            r = max(2, int(16 * pe))
            cx, cy = PAGE_X + tx, PAGE_Y + ty
            dr.ellipse([cx - r, cy - r, cx + r, cy + r], fill=GREEN + (255,))
            if p > 0.5:
                k = (p - 0.5) / 0.5
                x1, y1 = cx - 7, cy
                x2, y2 = cx - 1, cy + 6
                x3, y3 = cx + 8, cy - 6
                dr.line([x1, y1, x2, y2], fill=(255, 255, 255, 255), width=5)
                dr.line([x2, y2, cx - 1 + int(9 * k), cy + 6 - int(12 * k)],
                        fill=(255, 255, 255, 255), width=5)
        ff.stdin.write(frame.convert("RGB").tobytes())
    ff.stdin.close()
    ff.wait()
    if ff.returncode != 0:
        sys.exit(f"FAILED rendering {out_mp4}")
    print("animated segment:", out_mp4, f"{dur}s, {n} frames")

# ------------------------------------------------------------ end-card frames
def render_end_card(dur, out_mp4):
    """End card: price + URL, with a slow scrolling strip of kit pages."""
    from PIL import Image as I
    n = int(round(dur * FPS))
    # base end card (v2-style, with price)
    c = Image.new("RGB", (W, H), CREAM)
    dr = ImageDraw.Draw(c)
    f = font(FONT_XB, 64)
    t = "Benessere Official"
    tw = dr.textlength(t, font=f)
    dr.text(((W - tw) / 2, 150), t, font=f, fill=GREEN)
    cov = Image.open(os.path.join(KIT, "gumroad-cover-1280x720.png")).convert("RGB")
    iw, ih = cov.size
    s = min(980 / iw, 560 / ih)
    cov = cov.resize((int(iw * s), int(ih * s)), Image.LANCZOS)
    c.paste(cov, ((W - cov.width) // 2, 300))
    f2 = font(FONT_B, 52)
    for ln, y in [("16 editable Canva pages", 950), ("US Letter  +  A4", 1030)]:
        tw = dr.textlength(ln, font=f2)
        dr.text(((W - tw) / 2, y), ln, font=f2, fill=DARK)
    f3 = font(FONT_XB, 110)
    tw = dr.textlength("$19", font=f3)
    dr.text(((W - tw) / 2, 1180), "$19", font=f3, fill=GREEN)
    # NOTE: no URL text on the end card — the kinetic caption carries the URL,
    # and printing it twice (card + caption) collided on screen in v3.0.
    # scrolling strip of page thumbnails (bottom)
    pages = ["kit-page-02.png", "kit-page-04.png", "kit-page-05.png",
             "kit-page-07.png", "kit-page-11.png", "kit-page-15.png"]
    thumbs = []
    for p in pages:
        im = Image.open(os.path.join(V2, p)).convert("RGB")
        thumbs.append(im.resize((150, 194), Image.LANCZOS))
    strip_w = len(thumbs) * 166
    strip = Image.new("RGB", (strip_w * 2, 210), CREAM)
    for rep in range(2):
        for i, th in enumerate(thumbs):
            strip.paste(th, (rep * strip_w + i * 166 + 8, 8))
    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
         "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
         "-pix_fmt", "yuv420p", out_mp4],
        stdin=subprocess.PIPE)
    for fi in range(n):
        t = fi / FPS
        frame = c.copy()
        # strip scrolls left, loops seamlessly; fades in during first 0.5s
        off = int((t * 55) % strip_w)
        crop = strip.crop((off, 0, off + W - 40, 210))
        frame.paste(crop, (20, 1560))
        # thin green rule above strip
        d2 = ImageDraw.Draw(frame)
        d2.rectangle([60, 1540, W - 60, 1546], fill=GREEN)
        ff.stdin.write(frame.tobytes())
    ff.stdin.close()
    ff.wait()
    if ff.returncode != 0:
        sys.exit(f"FAILED rendering {out_mp4}")
    print("animated segment:", out_mp4, f"{dur}s, {n} frames")

# ------------------------------------------------------------- v2-style segments
SEG = os.path.join(D, "segments")
os.makedirs(SEG, exist_ok=True)
A = os.path.join(V2, "assets")
CARDS = os.path.join(D, "cards")
os.makedirs(CARDS, exist_ok=True)

def seg_video(src, t0, dur, out, zoom="in", pan="c"):
    n = int(round(dur * FPS))
    z0, z1 = (1.0, 1.12) if zoom == "in" else (1.12, 1.0)
    px = {"l": f"0.15+0.7*n/{n}", "r": f"0.85-0.7*n/{n}", "c": "0.5"}[pan]
    vf = (f"trim=start={t0}:duration={dur},setpts=PTS-STARTPTS,"
          f"crop=405:720:x=437:y=0,"
          f"scale=w='1080*({z0}+({z1}-{z0})*n/{n})':h='1920*({z0}+({z1}-{z0})*n/{n})':eval=frame,"
          f"crop=1080:1920:x='(in_w-1080)*({px})':y='(in_h-1920)/2',"
          f"fps={FPS},format=yuv420p")
    run(["ffmpeg", "-y", "-v", "error", "-i", src, "-vf", vf,
         "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "20", out])

def seg_still(img, dur, out, zoom=1.06):
    n = int(round(dur * FPS))
    vf = (f"zoompan=z='min(1+{zoom - 1:.4f}*on/{n},{zoom})':d={n}:s=1080x1920,"
          f"fps={FPS},format=yuv420p")
    run(["ffmpeg", "-y", "-v", "error", "-i", img, "-vf", vf,
         "-frames:v", str(n), "-an", "-c:v", "libx264", "-preset", "medium",
         "-crf", "20", out])

def cover_card(out, with_price=False):
    c = Image.new("RGB", (W, H), CREAM)
    dr = ImageDraw.Draw(c)
    f = font(FONT_XB, 64)
    t = "Benessere Official"
    tw = dr.textlength(t, font=f)
    dr.text(((W - tw) / 2, 150), t, font=f, fill=GREEN)
    cov = Image.open(os.path.join(KIT, "gumroad-cover-1280x720.png")).convert("RGB")
    iw, ih = cov.size
    s = min(980 / iw, 560 / ih)
    cov = cov.resize((int(iw * s), int(ih * s)), Image.LANCZOS)
    c.paste(cov, ((W - cov.width) // 2, 300))
    f2 = font(FONT_B, 52)
    y = 950
    for ln in ["16 editable Canva pages", "US Letter  +  A4"]:
        tw = dr.textlength(ln, font=f2)
        dr.text(((W - tw) / 2, y), ln, font=f2, fill=DARK)
        y += 80
    if with_price:
        f3 = font(FONT_XB, 110)
        tw = dr.textlength("$19", font=f3)
        dr.text(((W - tw) / 2, 1180), "$19", font=f3, fill=GREEN)
        f4 = font(FONT_B, 46)
        t2 = "benessereofficial.pages.dev"
        tw = dr.textlength(t2, font=f4)
        dr.text(((W - tw) / 2, 1360), t2, font=f4, fill=DARK)
    else:
        f4 = font(FONT_B, 46)
        t2 = "benessereofficial.pages.dev"
        tw = dr.textlength(t2, font=f4)
        dr.text(((W - tw) / 2, 1180), t2, font=f4, fill=DARK)
    c.save(out)

# ------------------------------------------------------------- build segments
# page band fractions (of page height) + ticks (page coords in 960x1242 space)
# p11 ticks: checkbox positions scaled from 816x1056 -> 960x1242 (x*1.176, y*1.176)
def tk(x, y, t):
    return (int(x * 1.176), int(y * 1.176), t)

segs = []
def segpath(name):
    p = os.path.join(SEG, name)
    segs.append(p)
    return p

# S01 footage — hook lines 1-2 (voice 0.40-4.12)
seg_video(os.path.join(A, "clip-45039.mp4"), 0, 4.2, segpath("s01.mp4"), zoom="in", pan="l")
# S02 inquiry form — "Start with the inquiry form." (voice 4.54-5.88)
render_animated_page(os.path.join(V2, "kit-page-02.png"), "Inquiry form",
                     "New-client details", 2.0, segpath("s02.mp4"),
                     [(0, .16), (.16, .50), (.50, .72), (.72, 1.0)])
# S03 quote — "Then the quote — clear prices, no surprises." (6.20-9.04)
render_animated_page(os.path.join(V2, "kit-page-05.png"), "Your quote",
                     "Line items · Total · Valid until", 3.0, segpath("s03.mp4"),
                     [(0, .24), (.24, .37), (.37, .63), (.63, 1.0)])
# S04 service menu — "The service menu shows every clean." (9.58-11.70)
render_animated_page(os.path.join(V2, "kit-page-04.png"), "Service menu",
                     "Standard · Deep · Move-in / Move-out", 2.6, segpath("s04.mp4"),
                     [(0, .20), (.20, .30), (.30, .65), (.65, 1.0)])
# S05 welcome — "The welcome packet sets expectations." (11.98-13.98)
render_animated_page(os.path.join(V2, "kit-page-07.png"), "Welcome packet",
                     "What happens next", 2.4, segpath("s05.mp4"),
                     [(0, .20), (.20, .33), (.33, .75), (.75, 1.0)])
# S06 visit checklist — "Checklists prove the work." (14.60-16.04)
# ticks pop on the first checkbox of each room, right after its band appears
render_animated_page(os.path.join(V2, "kit-page-11.png"), "Visit checklist",
                     "Room-by-room proof of work", 2.0, segpath("s06.mp4"),
                     [(0, .20), (.20, .40), (.40, .55), (.55, .68), (.68, 1.0)],
                     ticks=[tk(72, 263, 0.50), tk(409, 263, 0.65),
                            tk(72, 422, 0.86), tk(409, 422, 1.00),
                            tk(72, 563, 1.22), tk(409, 563, 1.36),
                            tk(72, 690, 1.58), tk(409, 690, 1.70),
                            tk(72, 819, 1.80), tk(409, 819, 1.90)])
# S07 messages — "Messages go out on time." (16.40-17.66)
render_animated_page(os.path.join(V2, "kit-page-15.png"), "Messages",
                     "Reminders · Rescheduling", 1.7, segpath("s07.mp4"),
                     [(0, .35), (.35, .70), (.70, 1.0)])
# S08 cover — "16 editable Canva pages — US Letter and A4." (18.22-21.88)
# Cover-only card: the cover art already says "16 editable Canva pages", so
# no added text lines (they duplicated the cover + the kinetic caption).
def cover_only_card(out):
    c = Image.new("RGB", (W, H), CREAM)
    dr = ImageDraw.Draw(c)
    f = font(FONT_XB, 64)
    t = "Benessere Official"
    tw = dr.textlength(t, font=f)
    dr.text(((W - tw) / 2, 150), t, font=f, fill=GREEN)
    cov = Image.open(os.path.join(KIT, "gumroad-cover-1280x720.png")).convert("RGB")
    iw, ih = cov.size
    s = min(980 / iw, 700 / ih)
    cov = cov.resize((int(iw * s), int(ih * s)), Image.LANCZOS)
    c.paste(cov, ((W - cov.width) // 2, 330))
    c.save(out)

cover_only_card(os.path.join(CARDS, "cover.png"))
seg_still(os.path.join(CARDS, "cover.png"), 4.1, segpath("s08.mp4"), zoom=1.07)
# S09 end card — "Benessere Official — benessereofficial.pages.dev" (22.30-26.12) + tail
render_end_card(8.0, segpath("s09.mp4"))

# concat
lst = os.path.join(D, "concat.txt")
with open(lst, "w") as f:
    for s in segs:
        f.write(f"file '{s}'\n")
silent = os.path.join(D, "video-silent.mp4")
run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst,
     "-c", "copy", silent])

# brand bug (top centre)
bugged = os.path.join(D, "video-bugged.mp4")
run(["ffmpeg", "-y", "-v", "error", "-i", silent, "-vf",
     f"drawtext=fontfile={FONT_B}:text='BENESSERE OFFICIAL':fontsize=30:fontcolor=#1E5B3A:"
     f"x=(w-text_w)/2:y=34:box=1:boxcolor=#FDFBF6:boxborderw=14",
     "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-an", bugged])

# ------------------------------------------------------------- ASS captions
VOICE_OFF = 0.40
# (word, start, end) in VOICE time; script words (corrected vs Whisper text)
LINES = [
    [("New", 0.00, 0.44), ("cleaning", 0.44, 0.70), ("client?", 0.70, 1.22)],
    [("Look", 1.56, 1.72), ("organised", 1.72, 2.22), ("from", 2.22, 2.62),
     ("the", 2.62, 2.92), ("first", 2.92, 3.20), ("message.", 3.20, 3.72)],
    [("Start", 4.14, 4.32), ("with", 4.32, 4.56), ("the", 4.56, 4.82),
     ("inquiry", 4.82, 5.06), ("form.", 5.06, 5.48)],
    [("Then", 5.80, 6.00), ("the", 6.00, 6.26), ("quote", 6.26, 6.60),
     ("—", 6.60, 6.86), ("clear", 6.86, 7.16), ("prices,", 7.16, 7.72),
     ("no", 8.06, 8.22), ("surprises.", 8.22, 8.64)],
    [("The", 9.18, 9.30), ("service", 9.30, 9.66), ("menu", 9.66, 10.00),
     ("shows", 10.00, 10.40), ("every", 10.40, 10.96), ("clean.", 10.96, 11.30)],
    [("The", 11.58, 11.72), ("welcome", 11.72, 12.12), ("packet", 12.12, 12.58),
     ("sets", 12.80, 12.86), ("expectations.", 12.86, 13.58)],
    [("Checklists", 14.20, 14.70), ("prove", 14.98, 15.02), ("the", 15.02, 15.24),
     ("work.", 15.24, 15.64), ("Messages", 16.00, 16.16), ("go", 16.16, 16.46),
     ("out", 16.46, 16.62), ("on", 16.62, 16.86), ("time.", 16.86, 17.26)],
    [("16", 17.82, 18.12), ("editable", 18.12, 18.80), ("Canva", 18.80, 19.20),
     ("pages.", 19.20, 19.54), ("US", 19.92, 20.10), ("Letter", 20.10, 20.42),
     ("and", 20.42, 20.82), ("A4.", 20.82, 21.48)],
    [("Benessere", 21.90, 22.32), ("Official", 22.32, 22.86),
     ("—", 22.86, 23.20)],
    [("benessereofficial.pages.dev.", 23.20, 25.72)],
]
BREAKS = [[3], [2, 4], [2, 3], [3, 3, 2], [2, 2, 2], [2, 3],
          [2, 2, 2, 3], [2, 2, 2, 2], [2, 1], [1]]

def fmt(t):
    h = int(t // 3600); m = int((t % 3600) // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"

WHITE = "&HFFFFFF&"
ACT = "&H57D97E&"
ass = []
ass.append("[Script Info]")
ass.append("ScriptType: v4.00+")
ass.append("PlayResX: 1080")
ass.append("PlayResY: 1920")
ass.append("ScaledBorderAndShadow: yes")
ass.append("[V4+ Styles]")
ass.append("Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding")
ass.append(f"Style: Cap,Montserrat,64,{WHITE},{WHITE},&H000000&, &H00000000, -1, 0, 0, 0, 100, 100, 0, 0, 1, 3, 0, 2, 60, 60, 400, 1")
ass.append(f"Style: CapURL,Montserrat,46,{WHITE},{WHITE},&H000000&, &H00000000, -1, 0, 0, 0, 100, 100, 0, 0, 1, 3, 0, 2, 60, 60, 400, 1")
ass.append("[Events]")
ass.append("Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text")

def visual_lines(words, br):
    out, i = [], 0
    for n in br:
        out.append(words[i:i + n]); i += n
    return out

for li, line in enumerate(LINES):
    style = "CapURL" if li == 9 else "Cap"
    base_fs, act_fs = (46, 58) if li == 9 else (64, 80)
    vis = visual_lines(line, BREAKS[li])
    flat = [w for row in vis for w in row]
    for i, (word, s, e) in enumerate(flat):
        start = s + VOICE_OFF
        end = (flat[i + 1][1] + VOICE_OFF) if i + 1 < len(flat) else (e + VOICE_OFF + 0.35)
        parts = []
        for row in vis:
            shown = []
            for (w2, s2, e2) in row:
                idx = [k for k, x in enumerate(flat) if x[0] == w2 and abs(x[1] - s2) < 0.01][0]
                if idx <= i:
                    if idx == i:
                        shown.append(f"{{\\fs{act_fs}\\c{ACT}}}{w2}")
                    else:
                        shown.append(f"{{\\fs{base_fs}\\c{WHITE}}}{w2}")
            parts.append(" ".join(shown))
        text = "\\N".join(parts)
        ass.append(f"Dialogue: 0,{fmt(start)},{fmt(end)},{style},,0,0,0,,{text}")

ass_path = os.path.join(D, "captions.ass")
open(ass_path, "w").write("\n".join(ass) + "\n")
print("ASS events:", sum(1 for a in ass if a.startswith("Dialogue")))

# ------------------------------------------------------------- audio
run(["ffmpeg", "-y", "-v", "error", "-i", os.path.join(D, "voice-v3.mp3"), "-af",
     "adelay=400|400,apad=whole_dur=30", os.path.join(D, "voice-pad.wav")])
run(["ffmpeg", "-y", "-v", "error", "-i", os.path.join(V2, "music-644.mp3"), "-af",
     "atrim=start=15:duration=30,asetpts=PTS-STARTPTS,volume=0.14,apad=whole_dur=30",
     os.path.join(D, "music-bed.wav")])
run(["ffmpeg", "-y", "-v", "error", "-i", os.path.join(D, "music-bed.wav"),
     "-i", os.path.join(D, "voice-pad.wav"),
     "-filter_complex",
     "[0:a][1:a]sidechaincompress=threshold=0.15:ratio=6:attack=8:release=350[ducked];"
     "[ducked][1:a]amix=inputs=2:duration=first:normalize=0,afade=t=out:st=29:d=1,loudnorm=I=-14:TP=-1.5:LRA=11[aout]",
     "-map", "[aout]", "-t", "30", os.path.join(D, "audio-final.wav")])

# ------------------------------------------------------------- final mux
out = os.path.join(KIT, "promo-video-30s-vertical-v3.mp4")
run(["ffmpeg", "-y", "-v", "error", "-i", bugged, "-i", os.path.join(D, "audio-final.wav"),
     "-vf", f"ass={ass_path}", "-map", "0:v", "-map", "1:a",
     "-c:v", "libx264", "-preset", "medium", "-crf", "20",
     "-c:a", "aac", "-b:a", "160k", "-t", "30", "-movflags", "+faststart", out])
print("DONE:", out)
r = subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                    "format=duration,size", "-of", "csv=p=0", out],
                   capture_output=True, text=True)
print("probe:", r.stdout.strip())
