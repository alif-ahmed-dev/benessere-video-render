#!/usr/bin/env python3
"""Generate per-beat Kokoro af_heart voice + timing.json for landlord tutorial.
Speed 0.66 (~150 wpm tutorial pace; af_heart 1.0=229wpm, 0.88=196wpm measured)."""
import json, os
import numpy as np
import soundfile as sf

D = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.expanduser("~/workspace/benessere-official/landlord-tracker/v19/models")
SR = 24000
SPEED = 0.86
GAP = 0.38
CHAPTER_GAP = 0.75
START_PAD = 0.4

# id, chapter(or None), scene, voice text, key-phrase lower-third
BEATS = [
 ("hook1","The rent money that quietly disappears","hook",
  "Your tenant paid you this month. But did they pay you... all of it?",
  "Did they pay you ALL of it?"),
 ("hook2",None,"montage",
  "Most small landlords lose rent money in the gaps. A partial payment nobody wrote down. A balance nobody chased.",
  "Rent money lost in the gaps"),
 ("hook3",None,"sheet-intro",
  "In the next six minutes, I'll show you one simple spreadsheet that fixes that. And the template is free. Link below.",
  "One spreadsheet. Free template."),
 ("prob1","The problem: notebooks, texts, bank statements","icons",
  "If you own one, two, maybe a few rentals, you probably track rent the way everyone starts: memory, messages, and hope.",
  "Memory. Messages. Hope."),
 ("prob2",None,"phone",
  "It works, until a tenant pays late. Or pays half. Or says, I paid that last month, and you're scrolling your bank app at midnight, trying to prove it.",
  "Scrolling your bank app at midnight"),
 ("prob3",None,"statement",
  "Here's the truth nobody tells new landlords: the rent isn't the hard part. Knowing where you stand is the hard part.",
  "Knowing where you stand"),
 ("prob4",None,"software",
  "And you don't need property-management software with a monthly fee to know it. If you run a few units yourself, one honest spreadsheet beats a dashboard you'll never open.",
  "No monthly fee. One honest spreadsheet."),
 ("prob5",None,"sheet-intro2",
  "So let's fix it. This is the exact sheet.",
  "This is the exact sheet"),
 ("walk1","The sheet walkthrough: due, paid, balance","sheet-full",
  "One tab. That's it. No software, no monthly fee, no accounting degree.",
  "One tab. That's it."),
 ("walk2",None,"sheet-sample",
  "When you download it, it comes with sample data. Two properties, January to June. So you can see exactly how a filled-in tracker looks, before you touch anything.",
  "Sample data: Jan to Jun"),
 ("walk3",None,"setup",
  "Setting up is five minutes. Delete the sample rows, type your property names, your tenants, and the monthly rent. Done. That's the whole setup.",
  "5-minute setup"),
 ("walk4",None,"rent-cols",
  "Now the top section: rent. One row per property, per month. Month, property, tenant... rent due, rent paid, and balance.",
  "Due · Paid · Balance"),
 ("walk5",None,"yellow-blue",
  "Yellow cells are where you type. Blue cells are formulas. They do the maths, so you never have to. If a cell is blue, you never touch it.",
  "Yellow = you type · Blue = formula"),
 ("walk6",None,"maple",
  "Watch a real example. Maple Street Duplex, two units. Rent due: two thousand four hundred. Paid: two thousand four hundred. Balance: zero. Beautiful.",
  "Maple St: $2,400 due · $2,400 paid · $0"),
 ("walk7",None,"oak",
  "Now the row that matters. Oak Avenue House. Due: one thousand three hundred fifty. Paid... zero.",
  "Oak Ave: $1,350 due · $0 paid"),
 ("walk8",None,"owed",
  "See that? No digging. No guessing. The sheet just tells you: this tenant owes you one thousand three hundred fifty dollars.",
  "$1,350 still owed"),
 ("walk9",None,"partial",
  "And when they pay part of it, say they hand you some cash mid-month, you type what actually arrived, and the balance updates itself. Partial payments stop disappearing. That one habit saves more rent money than anything else in this video.",
  "Log what actually arrived"),
 ("walk10",None,"excel-sheets",
  "Quick question I always get: Excel, or Google Sheets? Both. It's one file. Open it in Excel, or upload it to Google Drive and open it with Sheets. Every formula works in both.",
  "Excel AND Google Sheets"),
 ("walk11",None,"due-paid-balance",
  "That's the whole rent system. Due, paid, balance. If you can type three numbers, you can run this.",
  "If you can type 3 numbers…"),
 ("exp1","Expenses + the monthly summary","expenses",
  "Second section: expenses. Date, property, category, amount. A repair, insurance, property tax. When you pay it, you log it. Ten seconds.",
  "Log it in 10 seconds"),
 ("exp2",None,"profit-q",
  "Why bother? Because rent collected is not profit. And this third section proves it.",
  "Rent collected ≠ profit"),
 ("exp3",None,"summary-cols",
  "The monthly summary. Every month: rent collected, rent outstanding, expenses, and net. All automatic. You never add anything up yourself.",
  "Collected · Outstanding · Expenses · Net"),
 ("exp4",None,"summary-numbers",
  "Look at six months of sample data. Rent due: twenty-two thousand five hundred. Collected: twenty-one thousand, one fifty. The gap? That same one thousand three hundred fifty, still outstanding. Nothing hides.",
  "$22,500 due · $21,150 collected · $1,350 gap"),
 ("exp5",None,"net",
  "And after expenses, net profit: two thousand fifteen dollars. Occupancy: ninety-one point seven percent. That's your rental business, on one screen.",
  "Net $2,015 · Occupancy 91.7%"),
 ("rout1","The 5-minute monthly routine","timer",
  "Here's your whole job, once a month. Ready?",
  "Once a month. Ready?"),
 ("rout2",None,"checklist",
  "One: enter the rent that arrived. Two: add any bills or repairs you paid. Three: glance at the summary. Collected, outstanding, net.",
  "Enter rent · Add bills · Glance"),
 ("rout3",None,"coffee",
  "Five minutes. That's the routine. No evenings lost to bank statements. No midnight scrolling.",
  "Five minutes. Done."),
 ("rout4",None,"mistakes",
  "Two mistakes to avoid. First: only writing down full payments. Partial payments are exactly the ones that vanish. Log what arrived, every time. Second: waiting until tax season. Five minutes a month beats one miserable weekend in April.",
  "2 mistakes to avoid"),
 ("rout5",None,"tax",
  "Do the routine, and at tax time your income and expenses are already organised, month by month, ready to hand over.",
  "Tax time: already organised"),
 ("cta1","Free download + the full version","cta-free",
  "The lite version you just saw is free. Forever. Link in the description. Download it, open it in Excel or Google Sheets, and put your first property in today.",
  "Free forever — link below"),
 ("cta2",None,"cta-full",
  "And when you outgrow one tab, more properties, leases and deposits to track, late fees, repairs, a dashboard, tax categories ready for your C P A, the full tracker is twenty-four dollars. Once. No subscription, ever.",
  "Full tracker: $24 once"),
 ("cta3",None,"closing",
  "Stop guessing what your rentals earned. Start knowing. Links are below, and I'll see you in the next one.",
  "Stop guessing. Start knowing."),
]

def main():
    from kokoro_onnx import Kokoro
    kokoro = Kokoro(os.path.join(MODEL_DIR, "kokoro-v1.0.onnx"),
                    os.path.join(MODEL_DIR, "voices-v1.0.bin"))
    outdir = os.path.join(D, "assets", "voice")
    os.makedirs(outdir, exist_ok=True)
    beats, t = [], START_PAD
    for bid, chapter, scene, text, key in BEATS:
        audio, _ = kokoro.create(text, voice="af_heart", speed=SPEED, is_phonemes=False)
        audio = np.asarray(audio, dtype=np.float32)
        # trim leading/trailing near-silence, keep 60ms
        idx = np.where(np.abs(audio) > 0.01)[0]
        if len(idx):
            a = max(0, idx[0] - int(0.06*SR)); b = min(len(audio), idx[-1] + int(0.08*SR))
            audio = audio[a:b]
        dur = len(audio) / SR
        sf.write(os.path.join(outdir, f"{bid}.wav"), audio, SR)
        gap = CHAPTER_GAP if chapter else GAP
        beats.append({"id": bid, "chapter": chapter, "scene": scene, "text": text,
                      "key": key, "start": round(t, 3), "voiceDur": round(dur, 3),
                      "dur": round(dur + gap, 3)})
        print(f"{bid}: start={t:.2f} voice={dur:.2f}s words={len(text.split())}")
        t += dur + gap
    total = t + 2.2  # end card hold
    words = sum(len(b[3].split()) for b in BEATS)
    print(f"TOTAL {total:.1f}s ({total/60:.2f} min), {words} words, "
          f"voice wpm={words/ (sum(b['voiceDur'] for b in beats)/60):.0f}")
    json.dump({"fps": 30, "totalDur": round(total, 3), "beats": beats},
              open(os.path.join(D, "src", "timing.json"), "w"), indent=1)

if __name__ == "__main__":
    main()
