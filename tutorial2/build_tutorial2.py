#!/usr/bin/env python3
"""YouTube Tutorial #2: How to Track Rent for 2-10 Units in Google Sheets.
Real grid, verified sample (expected.json): due 22500 collected 21150 overdue
1350 late fees 50 income 21200 expenses 19185 net 2015, 94% collected.
1920x1080, calm Edge-TTS voice, captions, halal SFX only (synth click/chime).
Segment-still screencast: typing/cursor substeps, ffmpeg concat at 30fps."""
import os, subprocess, sys, math, wave, struct, random
try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    subprocess.run(["sudo","apt-get","install","-y","-qq","python3-pil"],check=True)
    from PIL import Image, ImageDraw, ImageFont

assert 14400+6750==21150 and 21150+1350==22500 and 21150+50-19185==2015
assert 13620+3180+1440+725+145+75==19185 and 185+420+120==725
assert round(21150/22500*100)==94

W,H=1920,1080
OUT=sys.argv[sys.argv.index("--out")+1] if "--out" in sys.argv else "output/promo-30s-vertical.mp4"
INK=(30,30,30); GREEN=(37,107,66); DGREEN=(22,80,48); RED=(185,28,28)
GREY=(243,244,246); LINE=(209,213,219); YEL=(254,249,195)
WHITE=(255,255,255); AMBER=(180,83,9); CREAM=(253,251,246); MUT=(107,114,128)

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

# (chapter, spoken, scene, state)  state drives grid variant
SEG=[
 ("", "Rent day. Two to ten units. Who has actually paid?", "rent", {"sel":(5,4,"E9","=C9-D9"),"hl":5}),
 ("", "If that answer lives in texts and memory, this video fixes it.", "rent", {"sel":(5,4,"E9","=C9-D9"),"hl":5}),
 ("", "In about six minutes, you will set up due, paid, and overdue for every unit, in one sheet, with no monthly software.", "rent", {"sel":(4,4,"E8","=C8-D8")}),
 ("1 · The setup", "Chapter one, the setup. Start with one row per unit, per month. Property, rent due, rent received, and balance.", "setup", {}),
 ("1 · The setup", "Here is the sample we will use all video. Maple Street, twenty-four hundred a month. Oak Avenue, thirteen fifty. Sample data, January to June.", "setup", {"sel":(1,2,"C5","2400")}),
 ("1 · The setup", "The only formula you need is simple. Balance equals due minus received. Watch the formula bar. It always matches the selected cell.", "rent", {"sel":(4,4,"E8","=C8-D8")}),
 ("1 · The setup", "Add a status that reads the balance. Zero means paid. Anything above zero means money is still owed.", "rent", {"sel":(4,5,"F8",'=IF(E8>0,"OVERDUE","PAID")')}),
 ("1 · The setup", "Why one row per month, and not one row per tenant? Because rent is monthly. April paid tells you nothing about June. Each month gets its own row, so a late June can never hide behind a paid April.", "rent", {"sel":(2,0,"A6","May 2026")}),
 ("2 · Record a payment", "Chapter two, record a payment. June rent arrives from Maple Street. Click the received cell, and type twenty-four hundred.", "type_pay", {"step":1}),
 ("2 · Record a payment", "Press enter. The balance drops to zero, and the status flips to paid. Two seconds, and it is logged.", "type_pay", {"step":2,"sfx":"cash"}),
 ("2 · Record a payment", "That is the whole habit. Money in, type it in the same row. No notebook, no searching old messages later.", "rent", {"sel":(4,4,"E8","=C8-D8")}),
 ("2 · Record a payment", "Common mistake: typing the payment into the due column. Never edit due after the month starts. Due is the promise. Received is the fact. Keeping them separate is what makes the balance honest.", "rent", {"sel":(4,2,"C8","2400")}),
 ("3 · Partial + overdue", "Chapter three, partial and overdue. Oak Avenue has paid nothing for June. Thirteen fifty due, zero received.", "rent", {"sel":(5,3,"D9","0"),"hl":5}),
 ("3 · Partial + overdue", "So the balance stays at thirteen fifty, and the sheet flags it overdue by itself. You do not hunt. The sheet flags it.", "rent", {"sel":(5,4,"E9","=C9-D9"),"hl":5}),
 ("3 · Partial + overdue", "If they pay part of it, type what arrived. The balance shows exactly what is left. And a fifty dollar late fee gets its own row, so it never hides inside rent.", "rent", {"sel":(5,5,"F9",'=IF(E9>0,"OVERDUE","PAID")'),"hl":5}),
 ("3 · Partial + overdue", "Slow down on the math, because this is the part people rush. Due thirteen fifty, minus received zero, equals balance thirteen fifty. When part arrives, say half, the balance simply shows the other half still owed. No mental arithmetic, ever.", "rent", {"sel":(5,4,"E9","=C9-D9"),"hl":5}),
 ("4 · Dashboard", "Chapter four, the dashboard. This is the aha moment. Collected, twenty-one thousand one hundred fifty. Overdue, thirteen fifty. Ninety-four percent in.", "dash", {}),
 ("4 · Dashboard", "Maple Street is fully collected. Oak Avenue is short by that one June payment. One glance tells you who to call, and for how much.", "dash", {"sel":(1,1,"B5","6750")}),
 ("4 · Dashboard", "Change one cell, and every total moves. That is why the dashboard reads the rent log, instead of being typed by hand.", "dash", {"sel":(5,1,"B9","2015")}),
 ("", "If you want this exact setup ready made, the free lite tracker is linked below. Keep watching, and I will show the rest first.", "dash", {}),
 ("4 · Dashboard", "Read it in order. Collected first, then overdue, then the rate. Ninety-four percent sounds healthy, and it is, but the overdue line is the action item. One tenant, one month, one message to send.", "dash", {"sel":(2,1,"B6","94%")}),
 ("5 · Expenses + tax", "Chapter five, expenses and tax categories. A leaky faucet costs one hundred eighty-five. Type the amount, pick the category, repairs.", "type_exp", {"step":1}),
 ("5 · Expenses + tax", "Every expense gets a property and a category. Mortgage, tax, insurance, repairs. Small entries, all year, no shoebox in April.", "type_exp", {"step":2,"sfx":"click"}),
 ("5 · Expenses + tax", "Then the tax summary adds itself up. Nineteen thousand one hundred eighty-five in total expenses, already split by category.", "tax", {}),
 ("5 · Expenses + tax", "Income twenty-one thousand two hundred, minus expenses, leaves net after expenses of two thousand fifteen. Tax time is already sorted.", "tax", {"sel":(7,1,"B11","=SUM(B4:B9)")}),
 ("5 · Expenses + tax", "One rule keeps this clean. Log the expense the week you pay it, with the category you would tell your accountant. Thirty seconds in February saves an evening of guessing next April.", "type_exp", {"step":2}),
 ("6 · Monthly routine", "Chapter six, the monthly routine. It takes about two minutes. One, enter payments as they arrive.", "routine", {"check":1}),
 ("6 · Monthly routine", "Two, check the overdue rows, and message only those tenants. Three, glance at the dashboard before you close the tab.", "routine", {"check":3}),
 ("6 · Monthly routine", "That is it. Rent day stops being detective work, and becomes a checklist you finish with your coffee.", "routine", {"check":3}),
 ("6 · Monthly routine", "And once a quarter, read the dashboard like a report card. Is collection slipping? Are repairs eating one property? The sheet cannot fix a tenant, but it shows you the problem while it is still small.", "dash", {}),
 ("Free vs full", "Honest contrast. The free lite tracker does the rent log. The full tracker adds the dashboard, expenses, and the tax summary you just saw.", "compare", {}),
 ("Free vs full", "Build it yourself from this video, or start from the finished version. Either way, use the system every month. That is what works.", "compare", {}),
 ("", "Start free with the lite tracker, link below. The full version is twenty-four dollars once, no monthly fee.", "cta", {}),
 ("", "Next rent day, you will know exactly who has paid.", "cta", {}),
]

def cursor(d,x,y):
    d.polygon([(x,y),(x,y+72),(x+20,y+54),(x+34,y+86),(x+50,y+77),(x+36,y+47),(x+64,y+47)],fill=INK,outline=WHITE)

def sheet(d,title,cols,rows,colw,y0=218,rh=86,fs=40,sel=None,hl=None):
    d.rectangle([0,y0-118,W,y0-54],fill=DGREEN)
    d.text((40,y0-104),title,font=font(40),fill=WHITE)
    d.text((W-430,y0-100),"Sample data · Jan–Jun 2026",font=font(30,False),fill=(210,230,215))
    d.rectangle([0,y0-54,W,y0],fill=WHITE)
    d.rectangle([16,y0-44,120,y0-8],outline=LINE,width=2)
    d.text((30,y0-40),sel[2] if sel else "A3",font=font(32,False),fill=INK)
    d.rectangle([132,y0-44,W-16,y0-8],outline=LINE,width=2)
    d.text((150,y0-40),sel[3] if sel else cols[0],font=font(32,False),fill=INK)
    x=70
    d.rectangle([0,y0,70,y0+50],fill=GREY,outline=LINE)
    for j,c in enumerate(cols):
        d.rectangle([x,y0,x+colw[j],y0+50],fill=GREY,outline=LINE)
        L=chr(65+j); d.text((x+(colw[j]-d.textlength(L,font=font(30,False)))/2,y0+8),L,font=font(30,False),fill=MUT)
        x+=colw[j]
    y=y0+50
    for i,row in enumerate([cols]+rows):
        d.rectangle([0,y,70,y+rh],fill=GREY,outline=LINE)
        rn=str(i+3); d.text((35-d.textlength(rn,font=font(30,False))/2,y+rh/2-19),rn,font=font(30,False),fill=MUT)
        x=70
        for j,cell in enumerate(row):
            bg=GREEN if i==0 else WHITE
            if i>0 and hl==i-1: bg=(254,226,226)
            if sel and i>0 and sel[0]==i-1 and sel[1]==j: bg=YEL
            d.rectangle([x,y,x+colw[j],y+rh],fill=bg,outline=LINE,width=2)
            col=WHITE if i==0 else INK
            if cell=="PAID": col=GREEN
            if cell=="OVERDUE": col=RED
            txt=str(cell); cfs=fs
            f=font(cfs, i==0 or cell in ("PAID","OVERDUE"))
            while d.textlength(txt,font=f)>colw[j]-28 and cfs>24:
                cfs-=2; f=font(cfs, i==0 or cell in ("PAID","OVERDUE"))
            d.text((x+18,y+rh/2-cfs/2-4),txt,font=f,fill=col)
            if sel and i>0 and sel[0]==i-1 and sel[1]==j:
                d.rectangle([x,y,x+colw[j],y+rh],outline=GREEN,width=7)
            x+=colw[j]
        y+=rh
    return y

def tabs(d,active,y):
    x=40
    for name in ["Dashboard","Monthly Income","Expenses","Tax Summary"]:
        tw=int(d.textlength(name,font=font(34)))+52
        d.rounded_rectangle([x,y,x+tw,y+72],14,fill=GREEN if name==active else GREY,outline=LINE)
        d.text((x+26,y+16),name,font=font(34),fill=WHITE if name==active else INK)
        x+=tw+16

def rent_rows(maple_rec="$2,400",maple_bal="$0",maple_st="PAID"):
    return [["Apr 2026","Maple St","$2,400","$2,400","$0","PAID"],
            ["Apr 2026","Oak Ave","$1,350","$1,350","$0","PAID"],
            ["May 2026","Maple St","$2,400","$2,400","$0","PAID"],
            ["May 2026","Oak Ave","$1,350","$1,350","$0","PAID"],
            ["Jun 2026","Maple St","$2,400",maple_rec,maple_bal,maple_st],
            ["Jun 2026","Oak Ave","$1,350","$0","$1,350","OVERDUE"]]
RCOLS=["Month","Property","Due","Received","Balance","Status"]; RCW=[300,380,260,320,300,290]

def frame(chapter,spoken,scene,st,sub=0.0):
    img=Image.new("RGB",(W,H),CREAM); d=ImageDraw.Draw(img)
    if chapter:
        d.rounded_rectangle([40,26,40+int(d.textlength(chapter,font=font(34)))+48,92],16,fill=GREEN)
        d.text((64,40),chapter,font=font(34),fill=WHITE)
    if scene in ("rent","type_pay"):
        if scene=="type_pay" and st.get("step")==1:
            typed=["","2","24","240","2400"][min(4,int(sub*5))]
            rows=rent_rows(typed,"$2,400","—")
            y=sheet(d,"Monthly Income",RCOLS,rows,RCW,sel=(4,3,"D8",typed),hl=None)
            cursor(d,1150,660)
        elif scene=="type_pay":
            y=sheet(d,"Monthly Income",RCOLS,rent_rows(),RCW,sel=(4,4,"E8","=C8-D8"))
            cursor(d,1420,660)
        else:
            y=sheet(d,"Monthly Income",RCOLS,rent_rows(),RCW,sel=st.get("sel"),hl=st.get("hl"))
        tabs(d,"Monthly Income",y+22)
    elif scene=="setup":
        rows=[["Maple St","$2,400","Monthly"],["Oak Ave","$1,350","Monthly"],
              ["Your next unit","—","Add a row"],["2–10 units total","","One row each"]]
        y=sheet(d,"Units — rent due",["Property","Rent due","Cycle"],rows,[700,500,650],rh=96,fs=44,
                sel=st.get("sel"))
        tabs(d,"Monthly Income",y+22)
        d.text((40,y+120),"One row per unit, per month. Balance = Due − Received.",font=font(40),fill=INK)
    elif scene=="dash":
        rows=[["Collected","$21,150"],["Overdue","$1,350"],["Collection rate","94%"],
              ["Maple St collected","$14,400 / $14,400"],["Oak Ave collected","$6,750 / $8,100"],
              ["Net after expenses","$2,015"]]
        y=sheet(d,"Dashboard — Year to Date",["","Amount"],rows,[1050,800],rh=84,fs=44,
                sel=st.get("sel") or (0,1,"B4","21150"))
        tabs(d,"Dashboard",y+22)
    elif scene in ("type_exp","tax"):
        if scene=="tax":
            rows=[["Mortgage","$13,620"],["Property tax","$3,180"],["Insurance","$1,440"],
                  ["Repairs","$725"],["Utilities","$145"],["Other","$75"],
                  ["Total expenses","$19,185"],["Net after expenses","$2,015"]]
            y=sheet(d,"Tax Summary",["Category","Amount"],rows,[1050,800],rh=76,fs=42,
                    sel=st.get("sel") or (6,1,"B10","=SUM(B4:B9)"))
            tabs(d,"Tax Summary",y+22)
        else:
            amt=["","1","18","185"][min(3,int(sub*4))] if st.get("step")==1 else "$185"
            rows=[["Jan 5","Maple St","Mortgage","January mortgage","$1,450"],
                  ["Jan 8","Maple St","Property Tax","January tax","$320"],
                  ["Jan 10","Maple St","Insurance","January insurance","$145"],
                  ["Feb 15","Maple St","Repairs","Leaky faucet",amt],
                  ["Apr 10","Oak Ave","Repairs","Water heater","$420"],
                  ["May 22","Maple St","Repairs","Door lock","$120"]]
            y=sheet(d,"Expenses",["Date","Property","Category","Description","Amount"],rows,
                    [240,340,380,560,330],fs=38,sel=(3,4,"E7",amt.replace("$","")))
            tabs(d,"Expenses",y+22); cursor(d,1580,590)
    elif scene=="routine":
        d.text((120,150),"The 2-minute monthly routine",font=font(64),fill=GREEN)
        items=["1  Enter payments as they arrive","2  Check overdue rows — message only those tenants",
               "3  Glance at the dashboard, then close the tab"]
        yy=280
        for k,it in enumerate(items):
            done=k<st.get("check",0)
            d.rounded_rectangle([120,yy,1800,yy+110],20,fill=GREEN if done else WHITE,outline=LINE,width=3)
            d.text((170,yy+32),("✓  " if done else "")+it,font=font(44),fill=WHITE if done else INK)
            yy+=150
        d.text((120,yy+10),"Overdue right now: Oak Ave · $1,350 · June 2026",font=font(42),fill=RED)
    elif scene=="compare":
        rows=[["Rent log (due / paid / overdue)","✓","✓"],["Dashboard totals","—","✓"],
              ["Expenses by category","—","✓"],["Tax summary","—","✓"],["Price","Free","$24 once"]]
        y=sheet(d,"Free lite vs full tracker",["","Free lite","Full tracker"],rows,[950,420,480],rh=92,fs=42,
                sel=(4,2,"C8","24"))
        tabs(d,"Dashboard",y+22)
    elif scene=="cta":
        d.rectangle([0,0,W,H],fill=DGREEN)
        for txt,yy,sz,col in [("Know exactly who has paid.",240,92,WHITE),
                              ("Start free — lite tracker, link below",430,56,(210,230,215)),
                              ("Full tracker $24 once · No monthly fee",560,56,WHITE),
                              ("Excel + Google Sheets",700,44,(210,230,215))]:
            f=font(sz); d.text(((W-d.textlength(txt,font=f))/2,yy),txt,font=f,fill=col)
    # caption bar
    cap=spoken
    for a,b in [("twenty-one thousand one hundred fifty","$21,150"),("twenty-one thousand two hundred","$21,200"),
      ("nineteen thousand one hundred eighty-five","$19,185"),("two thousand fifteen","$2,015"),
      ("twenty-four hundred","$2,400"),("thirteen fifty","$1,350"),("one hundred eighty-five","$185"),
      ("ninety-four percent","94%"),("fifty dollar","$50"),("twenty-four dollars","$24"),
      ("Two to ten","2–10"),("two to ten","2–10")]:
        cap=cap.replace(a,b)
    f=font(42); lines=wrap(d,cap,f,W-520); bh=len(lines)*56+30
    d.rounded_rectangle([260,H-36-bh,W-260,H-36],18,fill=(0,0,0))
    yy=H-36-bh+15
    for ln in lines:
        d.text(((W-d.textlength(ln,font=f))/2,yy),ln,font=f,fill=WHITE); yy+=56
    return img

def probe(path):
    out=subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",path],
                       capture_output=True,text=True,check=True).stdout.strip()
    return float(out)

def synth_sfx(path,kind):
    sr=44100; dur=0.5 if kind=="click" else 0.9; n=int(sr*dur); random.seed(7)
    with wave.open(path,"wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        frames=b""
        for i in range(n):
            t=i/sr
            if kind=="click":
                v=(random.uniform(-1,1)*math.exp(-t*90))*0.5
            else:  # soft two-note chime (cash-register-like, no music)
                v=(math.sin(2*math.pi*1320*t)*math.exp(-t*9)+
                   (math.sin(2*math.pi*1760*(t-0.12))*math.exp(-(t-0.12)*9) if t>0.12 else 0))*0.32
            frames+=struct.pack("<h",int(max(-1,min(1,v))*32767))
        w.writeframes(frames)

def main():
    os.makedirs(os.path.dirname(OUT) or ".",exist_ok=True)
    work="/tmp/tut2"; os.makedirs(work,exist_ok=True)
    subprocess.run([sys.executable,"-m","pip","install","-q","edge-tts"],check=True)
    # voice per segment
    segs=[]; tcur=0.3; chapters=[]
    for k,(ch,spoken,scene,st) in enumerate(SEG):
        mp3=f"{work}/v{k:02d}.mp3"
        subprocess.run([sys.executable,"-m","edge_tts","--voice","en-US-GuyNeural","--rate=-5%",
                        "--text",spoken,"--write-media",mp3],check=True)
        d=probe(mp3); dur=d+0.35
        if ch and (not chapters or chapters[-1][1]!=ch): chapters.append((tcur,ch))
        segs.append((tcur,dur,mp3,ch,spoken,scene,st))
        print(f"seg{k} start={tcur:.2f} voice={d:.2f} {spoken[:50]}",flush=True)
        tcur+=dur
    total=tcur+1.2  # tail padding, no mid-word cut
    print(f"TOTAL={total:.2f}s chapters={chapters}",flush=True)
    # frames: substeps for typing scenes, else one still per segment
    concat=[]; idx=0
    # opening hold before first voice
    img=frame("",SEG[0][1],SEG[0][2],SEG[0][3]); p=f"{work}/f{idx:03d}.png"; img.save(p)
    concat.append((p,0.3)); idx+=1
    for (start,dur,mp3,ch,spoken,scene,st) in segs:
        steps=5 if scene in ("type_pay","type_exp") and st.get("step")==1 else 1
        for s in range(steps):
            img=frame(ch,spoken,scene,st,sub=(s+0.5)/steps)
            p=f"{work}/f{idx:03d}.png"; img.save(p)
            concat.append((p,dur/steps)); idx+=1
    # end hold
    img=frame("",SEG[-1][1],"cta",{}); p=f"{work}/f{idx:03d}.png"; img.save(p)
    concat.append((p,1.2))
    with open(f"{work}/concat.txt","w") as f:
        for p,d in concat: f.write(f"file '{p}'\nduration {d:.3f}\n")
        f.write(f"file '{concat[-1][0]}'\n")
    subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i",f"{work}/concat.txt",
                    "-vf","fps=30,format=yuv420p","-c:v","libx264","-preset","medium","-crf","19",
                    f"{work}/silent.mp4"],check=True)
    # audio: voice segments + sfx
    synth_sfx(f"{work}/click.wav","click"); synth_sfx(f"{work}/cash.wav","cash")
    inputs=[]; filt=[]; ai=1
    for k,(start,dur,mp3,ch,spoken,scene,st) in enumerate(segs):
        inputs+=["-i",mp3]; filt.append(f"[{ai}:a]adelay={int(start*1000)}|{int(start*1000)}[a{ai}]"); ai+=1
        if st.get("sfx"):
            inputs+=["-i",f"{work}/{st['sfx']}.wav"]
            at=int((start+0.4)*1000)
            filt.append(f"[{ai}:a]volume=0.6,adelay={at}|{at}[a{ai}]"); ai+=1
    filt.append("".join(f"[a{i}]" for i in range(1,ai))+
                f"amix=inputs={ai-1}:normalize=0,apad,atrim=0:{total:.3f}[aout]")
    subprocess.run(["ffmpeg","-y","-i",f"{work}/silent.mp4"]+inputs+
                   ["-filter_complex",";".join(filt),"-map","0:v","-map","[aout]",
                    "-c:v","copy","-c:a","aac","-b:a","160k","-t",f"{total:.3f}",OUT],check=True)
    with open("/tmp/tut2_chapters.txt","w") as f:
        for t,ch in chapters: f.write(f"{int(t//60)}:{int(t%60):02d} {ch}\n")
        f.write(f"TOTAL {total:.1f}s\n")
    print(open("/tmp/tut2_chapters.txt").read())

if __name__=="__main__":
    if "--frames-only" in sys.argv:
        os.makedirs("/tmp/tut2frames",exist_ok=True)
        for k,(ch,spoken,scene,st) in enumerate(SEG):
            frame(ch,spoken,scene,st,sub=0.9).save(f"/tmp/tut2frames/{k:02d}-{scene}.png")
        print("frames done",len(SEG))
    else:
        main()
