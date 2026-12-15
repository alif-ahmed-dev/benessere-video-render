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

W,H,FPS,DUR=1080,1920,30,27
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
 (0.2,2.6,"Managing 2-10 rental units?","Managing two to ten rental units?"),
 (2.6,7.4,"Stop tracking rent across scattered texts and spreadsheets.","Stop tracking rent across scattered texts and spreadsheets."),
 (7.4,11.8,"See what is due, paid, or overdue for each unit.","See what's due, paid, or overdue for each unit."),
 (11.8,19.4,"Track repairs. Monitor income and expenses in one spreadsheet.","Track repairs, monitor rental income and expenses, and review your year in one simple spreadsheet."),
 (19.6,22.4,"Tax categories, ready for your CPA.","Tax categories, ready for your C P A."),
 (23.6,27.0,"$24 once. Start free — link in bio.","Twenty-four dollars once. Start free, link in bio."),
]

def caption(d,t):
    for s,e,cap,_ in SEG:
        if s<=t<e:
            f=font(40); lines=wrap(d,cap,f,W-300); bh=len(lines)*52+28
            d.rounded_rectangle([110,H-210-bh,W-110,H-210],18,fill=(0,0,0))
            y=H-210-bh+14
            for ln in lines:
                d.text(((W-d.textlength(ln,font=f))/2,y),ln,font=f,fill=WHITE); y+=52
            return

def cursor(d,x,y):
    d.polygon([(x,y),(x,y+64),(x+18,y+48),(x+30,y+76),(x+44,y+68),(x+32,y+42),(x+56,y+42)],fill=INK,outline=WHITE)

def sheet(d,title,cols,rows,colw,y0=300,rh=100,fs=42,sel=None,hlrow=None,tab="Monthly Income"):
    # app bar + formula bar
    d.rectangle([0,y0-130,W,y0-58],fill=DGREEN)
    d.text((36,y0-116),title,font=font(42),fill=WHITE)
    d.rectangle([0,y0-58,W,y0],fill=WHITE)
    d.rectangle([16,y0-48,110,y0-10],outline=LINE,width=2)
    d.text((28,y0-44),sel[2] if sel else "A3",font=font(34,False),fill=INK)
    d.rectangle([122,y0-48,W-16,y0-10],outline=LINE,width=2)
    d.text((140,y0-44),sel[3] if sel else cols[0],font=font(34,False),fill=INK)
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
    # Real sample rows Apr-Jun (6 rows): Maple due/rec 2400, Oak 1350; Jun Oak unpaid.
    def rent_rows(maple_jun_rec, maple_jun_bal):
        return [["Apr 2026","Maple St","$2,400","$2,400","$0"],
                ["Apr 2026","Oak Ave","$1,350","$1,350","$0"],
                ["May 2026","Maple St","$2,400","$2,400","$0"],
                ["May 2026","Oak Ave","$1,350","$1,350","$0"],
                ["Jun 2026","Maple St","$2,400",maple_jun_rec,maple_jun_bal],
                ["Jun 2026","Oak Ave","$1,350","$0","$1,350"]]
    COLS=["Month","Property","Due","Received","Balance"]; CW=[170,240,150,200,256]
    if t<2.6:
        y=sheet(d,"Monthly Income",COLS,rent_rows("$2,400","$0"),CW,y0=300,fs=42)
        tabs(d,"Monthly Income",y+24)
        d.text((36,y+130),"Sample data Jan-Jun 2026",font=font(32,False),fill=(107,114,128))
    elif t<7.4:
        rec=typed("2400",t,3.2,5.6); done=t>=5.6
        rows=rent_rows(("$2,400" if done else rec),("$0  PAID" if done else "$2,400"))
        # Maple Jun is data row index 4 -> sheet row 8 (header row3); Received=D8, Balance=E8=C8-D8
        y=sheet(d,"Monthly Income",COLS,rows,CW,y0=300,fs=42,sel=((4,4,"E8","=C8-D8") if done else (4,3,"D8",rec)))
        tabs(d,"Monthly Income",y+24); cursor(d,760,910)
    elif t<11.8:
        pulse=int(t*2)%2==0
        # Oak Jun data row 5 -> sheet row 9; Balance E9, formula =C9-D9 = 1350-0
        y=sheet(d,"Monthly Income",COLS,rent_rows("$2,400","$0  PAID"),CW,y0=300,fs=42,
                sel=(5,4,"E9","=C9-D9"),hlrow=5 if pulse else None)
        tabs(d,"Monthly Income",y+24)
    elif t<17.4:
        amt=typed("185",t,13.0,15.2); done=t>=15.2
        rows=[["Jan 5","Maple St","Mortgage","January mortgage","$1,450"],
              ["Jan 8","Maple St","Property Tax","January tax","$320"],
              ["Jan 10","Maple St","Insurance","January insurance","$145"],
              ["Feb 15","Maple St","Repairs","Leaky faucet",("$185" if done else amt)],
              ["Apr 10","Oak Ave","Repairs","Water heater","$420"],
              ["May 22","Maple St","Repairs","Door lock","$120"]]
        # faucet data row 3 -> sheet row 7; Amount=E7
        y=sheet(d,"Expenses",["Date","Property","Category","Description","Amount"],rows,[150,210,200,276,180],y0=300,fs=40,
                sel=(3,4,"E7",amt if not done else "185"),tab="Expenses")
        tabs(d,"Expenses",y+24); cursor(d,880,820)
    elif t<20.4:
        # FINAL numbers only, static: 14400+6750=21150 collected; 21150+50-19185=2015 net
        assert 14400+6750==21150 and 21150+50-19185==2015
        rows=[["Maple St collected","$14,400 / $14,400"],
              ["Oak Ave collected","$6,750 / $8,100"],
              ["Overdue rent","$1,350"],
              ["Late fees","$50"],
              ["Total expenses","$19,185"],
              ["Net profit","$2,015"]]
        y=sheet(d,"Dashboard - Year to Date",["","Amount"],rows,[600,416],y0=300,rh=92,fs=44,tab="Dashboard",sel=(5,1,"B9","2015"))
        tabs(d,"Dashboard",y+24)
    elif t<23.6:
        assert 13620+3180+1440+725+145+75==19185  # tax total == dashboard expenses
        rows=[["Mortgage","$13,620"],["Property tax","$3,180"],["Insurance","$1,440"],
              ["Repairs","$725"],["Utilities","$145"],["Other","$75"],
              ["Total expenses","$19,185"]]
        y=sheet(d,"Tax Summary",["Category","Amount"],rows,[600,416],y0=300,rh=88,fs=44,tab="Dashboard",sel=(6,1,"B10","=SUM(B4:B9)"))
        tabs(d,"Dashboard",y+24)
    else:
        headline(d,"Get the tracker",420,92,GREEN)
        headline(d,"$24 once",600,110)
        headline(d,"No monthly fee.",780,72)
        headline(d,"Start free — link in bio",940,60)
        headline(d,"Excel + Google Sheets",1060,52)
    if t<23.6: caption(d,t)
    return img

def probe_dur(path):
    out=subprocess.run(["ffprobe","-v","error","-show_entries","format=duration",
        "-of","csv=p=0",path],capture_output=True,text=True,check=True).stdout.strip()
    return float(out)

def main():
    global DUR
    os.makedirs(os.path.dirname(OUT) or ".",exist_ok=True)
    parts=[]
    if not SILENT:
        subprocess.run([sys.executable,"-m","pip","install","-q","edge-tts"],check=True)
        for k,(st,en,cap,spoken) in enumerate(SEG):
            mp3=f"/tmp/seg{k}.mp3"
            subprocess.run([sys.executable,"-m","edge_tts","--voice","en-US-GuyNeural","--rate=-5%",
                "--text",spoken,"--write-media",mp3],check=True)
            d=probe_dur(mp3); parts.append((st,mp3))
            print(f"seg{k} start={st} dur={d:.2f} end={st+d:.2f}",flush=True)
        # Tail padding: video must outlast final spoken line by >=0.7s (no mid-word cut)
        need=SEG[-1][0]+probe_dur(parts[-1][1])+0.7
        DUR=max(DUR,math.ceil(need*2)/2)
        print(f"DUR={DUR} (speech ends {need-0.7:.2f})",flush=True)
        assert DUR>=need
    tmp="/tmp/v2frames"; os.makedirs(tmp,exist_ok=True)
    for i in range(int(FPS*DUR)):
        frame(i/FPS).save(f"{tmp}/f{i:04d}.png")
    subprocess.run(["ffmpeg","-y","-framerate",str(FPS),"-i",f"{tmp}/f%04d.png",
        "-c:v","libx264","-pix_fmt","yuv420p","-r",str(FPS),"/tmp/v2silent.mp4"],check=True)
    if SILENT:
        subprocess.run(["ffmpeg","-y","-i","/tmp/v2silent.mp4","-f","lavfi","-i","anullsrc=r=44100:cl=stereo",
            "-shortest","-c:v","copy","-c:a","aac",OUT],check=True); return
    inputs=[]; filt=[]
    for k,(st,mp3) in enumerate(parts):
        inputs+=["-i",mp3]; filt.append(f"[{k+1}:a]adelay={int(st*1000)}|{int(st*1000)}[a{k}]")
    filt.append("".join(f"[a{k}]" for k in range(len(parts)))+f"amix=inputs={len(parts)}:normalize=0,apad,atrim=0:{DUR}[aout]")
    subprocess.run(["ffmpeg","-y","-i","/tmp/v2silent.mp4"]+inputs+
        ["-filter_complex",";".join(filt),"-map","0:v","-map","[aout]",
         "-c:v","copy","-c:a","aac","-t",str(DUR),OUT],check=True)

if __name__=="__main__":
    main()
