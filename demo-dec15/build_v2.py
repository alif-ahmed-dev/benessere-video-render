#!/usr/bin/env python3
"""Landlord demo v2: ONE workflow, zoomed real spreadsheet grid.
Real sample data (xlsx Jan-Jun 2026): Maple Jun due/rec 2400 balance 0;
Oak Jun due 1350 rec 0 balance 1350; faucet repair 185 (Feb 15);
totals collected 21150, overdue 1350, expenses 19185, net 2015.
PIL frames -> ffmpeg + Edge-TTS voice, captions burned, no music."""
import os, subprocess, sys, math
try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    subprocess.run(["sudo","apt-get","install","-y","-qq","python3-pil"],check=True)
    from PIL import Image, ImageDraw, ImageFont

W,H,FPS,DUR=1080,1920,30,30
OUT=sys.argv[sys.argv.index("--out")+1] if "--out" in sys.argv else "output/promo-30s-vertical.mp4"
SILENT="--silent" in sys.argv
INK=(30,30,30); GREEN=(37,107,66); DGREEN=(22,80,48); RED=(185,28,28)
GREY=(243,244,246); LINE=(209,213,219); YEL=(254,249,195); BLUEC=(219,234,254)
WHITE=(255,255,255); AMBER=(180,83,9); CREAM=(253,251,246)

def font(sz,bold=True):
    for n in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
              "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"]:
        if os.path.exists(n): return ImageFont.truetype(n,sz)
    return ImageFont.load_default()

def wrap(d,text,f,maxw):
    lines,cur=[],""
    for w in text.split():
        t=(cur+" "+w).strip()
        if d.textlength(t,font=f)<=maxw: cur=t
        else: lines.append(cur); cur=w
    if cur: lines.append(cur)
    return lines

# voice segments: (start, end, caption, spoken)
SEG=[
 (0.2,3.0,"Still chasing rent across your units?","Still chasing rent across your units?"),
 (3.0,8.6,"Type the rent you received. Balance flips to zero: PAID.","Type the rent you received. The balance flips to zero. Paid."),
 (8.6,13.6,"Oak Ave still owes $1,350. Overdue, in red. No guessing.","Oak Ave still owes thirteen fifty. Overdue, in red. No guessing."),
 (13.6,19.6,"Add the repair: leaky faucet, $185. Categorised for tax time.","Add the repair. Leaky faucet, one eighty-five. Categorised for tax time."),
 (19.6,25.6,"Dashboard totals itself: $21,150 collected, $2,015 net.","The dashboard totals itself. Twenty-one thousand one fifty collected. Two thousand fifteen net."),
 (25.6,29.8,"Free lite tracker in bio. Full version $24, once. No monthly fee.","Free lite tracker in bio. Full version, twenty-four dollars, once. No monthly fee."),
]

def caption(d,t):
    for s,e,cap,_ in SEG:
        if s<=t<e:
            f=font(52); lines=wrap(d,cap,f,W-140); bh=len(lines)*66+36
            d.rounded_rectangle([40,H-300-bh,W-40,H-300],24,fill=(0,0,0))
            y=H-300-bh+20
            for ln in lines:
                d.text(((W-d.textlength(ln,font=f))/2,y),ln,font=f,fill=WHITE); y+=66
            return

def cursor(d,x,y):
    d.polygon([(x,y),(x,y+64),(x+18,y+48),(x+30,y+76),(x+44,y+68),(x+32,y+42),(x+56,y+42)],fill=INK,outline=WHITE)

def sheet(d,title,cols,rows,colw,y0=430,rh=118,fs=44,sel=None,hlrow=None,tab="Monthly Income"):
    # app bar + formula bar
    d.rectangle([0,300,W,372],fill=DGREEN)
    d.text((36,314),title,font=font(42),fill=WHITE)
    d.rectangle([0,372,W,y0],fill=WHITE)
    d.rectangle([16,382,110,y0-10],outline=LINE,width=2)
    d.text((28,386),sel[2] if sel else "A1",font=font(34,False),fill=INK)
    d.rectangle([122,382,W-16,y0-10],outline=LINE,width=2)
    d.text((140,386),sel[3] if sel else "",font=font(34,False),fill=INK)
    # column letters
    x=64
    d.rectangle([0,y0,64,y0+52],fill=GREY,outline=LINE)
    for j,c in enumerate(cols):
        d.rectangle([x,y0,x+colw[j],y0+52],fill=GREY,outline=LINE)
        L=chr(65+j); d.text((x+(colw[j]-d.textlength(L,font=font(32,False)))/2,y0+8),L,font=font(32,False),fill=(107,114,128))
        x+=colw[j]
    y=y0+52
    allrows=[cols]+rows
    for i,row in enumerate(allrows):
        # row number
        d.rectangle([0,y,64,y+rh],fill=GREY,outline=LINE)
        rn=str(i+3); d.text((32-d.textlength(rn,font=font(32,False))/2,y+rh/2-20),rn,font=font(32,False),fill=(107,114,128))
        x=64
        for j,cell in enumerate(row):
            bg=GREEN if i==0 else WHITE
            if i>0 and hlrow==i-1: bg=(254,226,226)
            if sel and i>0 and sel[0]==i-1 and sel[1]==j: bg=YEL
            d.rectangle([x,y,x+colw[j],y+rh],fill=bg,outline=LINE,width=2)
            col=WHITE if i==0 else INK
            if cell in ("PAID",): col=GREEN
            if cell in ("OVERDUE",): col=RED
            txt=str(cell); cfs=fs
            f=font(cfs, i==0 or cell in ("PAID","OVERDUE"))
            while d.textlength(txt,font=f)>colw[j]-24 and cfs>26:
                cfs-=2; f=font(cfs, i==0 or cell in ("PAID","OVERDUE"))
            d.text((x+16,y+rh/2-cfs/2-4),txt,font=f,fill=col)
            if sel and i>0 and sel[0]==i-1 and sel[1]==j:
                d.rectangle([x,y,x+colw[j],y+rh],outline=GREEN,width=7)
            x+=colw[j]
        y+=rh
    return y

def tabs(d,active,y):
    x=36
    for name in ["Dashboard","Monthly Income","Expenses"]:
        tw=int(d.textlength(name,font=font(36)))+48
        d.rounded_rectangle([x,y,x+tw,y+78],14,fill=GREEN if name==active else GREY,outline=LINE)
        d.text((x+24,y+17),name,font=font(36),fill=WHITE if name==active else INK)
        x+=tw+16

def headline(d,text,y,sz=72,color=INK):
    f=font(sz)
    for ln in wrap(d,text,f,W-110):
        d.text(((W-d.textlength(ln,font=f))/2,y),ln,font=f,fill=color); y+=sz+16
    return y

def typed(full,t,t0,t1):
    if t<t0: return ""
    n=int(len(full)*min(1,(t-t0)/(t1-t0)))
    return full[:n]+("|" if t<t1 and int(t*2)%2==0 else "")

def frame(t):
    img=Image.new("RGB",(W,H),CREAM); d=ImageDraw.Draw(img)
    if t<3.0:  # hook over zoomed rent grid
        headline(d,"Still chasing rent across your units?",70,78)
        rows=[["Jun 2026","Maple St","$2,400","","$2,400"],
              ["Jun 2026","Oak Ave","$1,350","$0","$1,350"]]
        y=sheet(d,"Monthly Income",["Month","Property","Due","Received","Balance"],rows,[170,240,150,200,256],y0=430,fs=42)
        tabs(d,"Monthly Income",y+26)
        d.text((36,y+140),"Sample data",font=font(34,False),fill=(107,114,128))
    elif t<8.6:  # type Maple received 2400 -> PAID
        headline(d,"Type rent received",80,72)
        rec=typed("2400",t,3.6,6.2)
        done=t>=6.2
        rows=[["Jun 2026","Maple St","$2,400",("$2,400" if done else rec),("$0  PAID" if done else "$2,400")],
              ["Jun 2026","Oak Ave","$1,350","$0","$1,350"]]
        y=sheet(d,"Monthly Income",["Month","Property","Due","Received","Balance"],rows,[170,240,150,200,256],y0=430,fs=42,
                sel=(0,3,"D4",rec if not done else "2400"))
        tabs(d,"Monthly Income",y+26)
        cursor(d,760,700)
        if done: headline(d,"Balance $0 — PAID",y+150,68,GREEN)
    elif t<13.6:  # overdue Oak
        headline(d,"Who still owes you?",80,72)
        rows=[["Jun 2026","Maple St","$2,400","$2,400","$0  PAID"],
              ["Jun 2026","Oak Ave","$1,350","$0","$1,350"]]
        pulse=int(t*2)%2==0
        y=sheet(d,"Monthly Income",["Month","Property","Due","Received","Balance"],rows,[170,240,150,200,256],y0=430,fs=42,
                sel=(1,4,"H5","=C5-D5"),hlrow=1 if pulse else None)
        tabs(d,"Monthly Income",y+26)
        headline(d,"Oak Ave: $1,350 OVERDUE",y+150,66,RED)
    elif t<19.6:  # expense add
        headline(d,"Add each repair",80,72)
        amt=typed("185",t,15.2,17.4); done=t>=17.4
        rows=[["Feb 15","Maple St","Repairs","Leaky faucet",("$185" if done else amt)],
              ["Apr 10","Oak Ave","Repairs","Water heater","$420"]]
        y=sheet(d,"Expenses",["Date","Property","Category","Description","Amount"],rows,[160,220,200,260,176],y0=430,fs=40,
                sel=(0,4,"E16",amt if not done else "185"),tab="Expenses")
        tabs(d,"Expenses",y+26)
        cursor(d,880,700)
        if done: headline(d,"Dated. Categorised.",y+150,64,GREEN)
    elif t<25.6:  # dashboard totals update
        headline(d,"Dashboard totals itself",80,68)
        p=min(1,max(0,(t-20.2)/3.2)); e=1-(1-p)**3
        rows=[["Rent collected",f"${int(21150*e):,}"],
              ["Overdue rent","$1,350"],
              ["Total expenses",f"${int(19185*e):,}"],
              ["Net profit",f"${int(2015*e):,}"]]
        y=sheet(d,"Dashboard — Year to Date",["","Amount"],rows,[560,456],y0=430,rh=130,fs=52,tab="Dashboard")
        tabs(d,"Dashboard",y+26)
        if p>=1: headline(d,"No formulas to write.",y+150,60,GREEN)
    else:  # CTA
        headline(d,"Start free.",240,92,GREEN)
        headline(d,"Free lite tracker — link in bio",430,60)
        headline(d,"Full version $24 once",620,72)
        headline(d,"No monthly fee. Excel + Google Sheets.",760,52)
        rows=[["Jun 2026","Maple St","$2,400","$2,400","$0  PAID"],
              ["Jun 2026","Oak Ave","$1,350","$0","$1,350"]]
        y=sheet(d,"Monthly Income",["Month","Property","Due","Received","Balance"],rows,[170,240,150,200,256],y0=980,fs=42)
        tabs(d,"Monthly Income",y+26)
    caption(d,t)
    return img

def main():
    os.makedirs(os.path.dirname(OUT) or ".",exist_ok=True)
    tmp="/tmp/v2frames"; os.makedirs(tmp,exist_ok=True)
    for i in range(FPS*DUR):
        frame(i/FPS).save(f"{tmp}/f{i:04d}.png")
    subprocess.run(["ffmpeg","-y","-framerate",str(FPS),"-i",f"{tmp}/f%04d.png",
        "-c:v","libx264","-pix_fmt","yuv420p","-r",str(FPS),"/tmp/v2silent.mp4"],check=True)
    if SILENT:
        subprocess.run(["ffmpeg","-y","-i","/tmp/v2silent.mp4","-f","lavfi","-i","anullsrc=r=44100:cl=stereo",
            "-shortest","-c:v","copy","-c:a","aac",OUT],check=True); return
    subprocess.run([sys.executable,"-m","pip","install","-q","edge-tts"],check=True)
    parts=[]
    for k,(s,e,cap,spoken) in enumerate(SEG):
        mp3=f"/tmp/seg{k}.mp3"
        subprocess.run([sys.executable,"-m","edge_tts","--voice","en-US-GuyNeural","--rate=+12%",
            "--text",spoken,"--write-media",mp3],check=True)
        parts.append((s,mp3))
    inputs=[]; filt=[]
    for k,(s,mp3) in enumerate(parts):
        inputs+=["-i",mp3]; filt.append(f"[{k+1}:a]adelay={int(s*1000)}|{int(s*1000)}[a{k}]")
    filt.append("".join(f"[a{k}]" for k in range(len(parts)))+f"amix=inputs={len(parts)}:normalize=0,apad,atrim=0:{DUR}[aout]")
    subprocess.run(["ffmpeg","-y","-i","/tmp/v2silent.mp4"]+inputs+
        ["-filter_complex",";".join(filt),"-map","0:v","-map","[aout]",
         "-c:v","copy","-c:a","aac","-t",str(DUR),OUT],check=True)

if __name__=="__main__":
    main()
