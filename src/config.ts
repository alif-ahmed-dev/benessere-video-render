// =====================================================================
// V12 — Small Landlord Rental Tracker. Edit plan:
//   landlord-tracker/v12-edit-plan.md (source of truth, incl. §12 Cook Loop)
// Voice: Rumi TTS speed 118 (assets/voice.mp3, 22.54s after the round-6
// re-time rebuild: the round-5 track (24.00s) with line 2 re-recorded
// as ONE continuous sentence "One thousand, three hundred and fifty
// dollars overdue." (voice-l2-v5-nocomma118.mp3, 3.387s after a 0.12s
// leading-trim) — no comma pause, so Whisper hears "overdue" (not
// "Overdo") and the dead air is gone — and the closing gap tightened
// 1.24s (C1 ends old 18.01, C2 starts old 19.25; new gap 0.80s).
// Word times: voice-v12-words.json — round-5 hybrid times shifted by
// the exact splice deltas for unchanged audio (B/C1 -0.221s, C2
// -1.461s), fresh faster-whisper BASE times for the spliced words,
// with the smeared fresh starts corrected to RMS-measured onsets
// ("$1" 1.64, "overdue" 3.71, "94" 13.11, "$2" 15.16, "See" 20.95);
// film frame = (file time + 0.4s) x 30.
// SFX times: snapped to librosa onsets (qa/beat-grid.json, 96 onsets on
// the new voice) where within +-3f of the planned Whisper time — see
// qa/sound-plan.md for the planned -> onset -> final table.
// MEASURED re-timing round 6 (voice is shorter after the splice):
//   Hook 0-51, Agitate 51-238, Solve 238-322, Bars 322-462, Line 462-516,
//   CTA 516-900. Count-ups are STEPPED now (round 6, fix 1): bars
//   $0->$21,000 by "$21" end (film f338) then ->$21,150 by ",150" end
//   (film f376); line $0->$2,000 by "$2" end (film f471) then ->$2,015
//   by ",015" end (film f494). The final value displays AT the number
//   word's end. Planned silence #1 is now the 0.20s kept gap f232-238
//   (money -> One). NOTE: the trim trades the hook's 31f hold for
//   pacing (§13.3) — the slam lands f44 and the agitate cut is f51,
//   a 7f hold (gate FLAG, on the record for the coordinator).
// Style variant (plan §5): glassmorphism + Apple-minimal; $24 is brand
// sans Montserrat (round 6, fix 11 — the Playfair serif variant's
// verdict is in; the serif font + @font-face are removed).
// Pure motion only. SFX-only audio (halal): NO music key, no music bed.
// =====================================================================

export type SlamLine = {
  txt: string;
  at: number; // frame INSIDE the scene
  size: number;
  color: string; // 'cream' | 'bright' | 'ink' | 'red' | hex
  top: number;
};

export type PromoConfig = {
  product: string;
  brand: string;
  url: string;
  price: number;
  durationFrames: number;
  scenes: {type: 'hook' | 'agitate' | 'solve' | 'bars' | 'line' | 'cta'; frames: number}[];
  hook: {word: string; lines: SlamLine[]; underlineColor: string; cardBody: string; cardBadge?: number; debris: string[]};
  agitate: {questions: string[]; counterLabel: string; counterTo: number};
  solve: {faces: {head: string; benefit: string; rows?: {label: string; val: string; hot?: boolean}[]; tabs?: string[]}[]};
  bars: {values: number[]; months: string[]; total: number; totalAt: number; totalFrames: number; pctAt: number};
  line: {rent: number[]; expenses: number[]; profit: number[]; total: number; totalAt: number; totalFrames: number};
  proof: {collected: number; pct: number; profit: number; at: number[]};
  cta: {cover: string; logo: string; priceAt: number; coverAt: number; linkAt: number; logoAt: number; printAt: number};
  audio: {
    voice?: string;
    voiceOffsetSec: number;
    musicStartSec: number;
    musicVolume: number;
    whooshAtSec: number[];
    popAtSec: number[];
    pingAtSec?: number[];
    pingHighAtSec?: number[];
    clickAtSec?: number[];
    tickAtSec?: number[];
    bassAtSec?: number[];
    thudAtSec?: number[];
    riserAtSec?: number[];
    softPopAtSec?: number[];
    softTickAtSec?: number[];
  };
};

export const CONFIG: PromoConfig = {
  product: 'Small Landlord Rental Tracker',
  brand: 'Benessere Official',
  url: 'benessereofficial.pages.dev',
  price: 24,
  durationFrames: 900,
  scenes: [
    {type: 'hook', frames: 51},
    {type: 'agitate', frames: 187},
    {type: 'solve', frames: 84},
    {type: 'bars', frames: 140},
    {type: 'line', frames: 54},
    {type: 'cta', frames: 384},
  ],
  hook: {
    word: '',
    lines: [],
    underlineColor: '#7ED957',
    cardBody: "Rent's late again?",
    cardBadge: 1,
    debris: ['June rent never came.'],
  },
  agitate: {
    questions: ['Oak Ave · $0'], // round 4 (fix D): the 'Jun · $0' pill is
    // gone — it read as "June collected $0" and contradicted the $2,400
    // June bar. (The scene hardcodes its badges; this array is kept in
    // sync for the record.)
    counterLabel: 'OVERDUE',
    counterTo: 1350,
  },
  solve: {
    faces: [
      {
        head: 'DASHBOARD',
        benefit: 'One spreadsheet. Every dollar, seen.',
        rows: [
          {label: 'Rent due', val: '$22,500'},
          {label: 'Collected', val: '$21,150'},
          {label: 'Overdue', val: '$1,350', hot: true},
          {label: 'Net profit', val: '$2,015'},
        ],
        tabs: ['Setup', 'Dashboard', 'Monthly Income', 'Expenses', 'Tenant Tracker', 'Repair Log', 'Tax Summary', 'Instructions'],
      },
    ],
  },
  bars: {
    // Real monthly rent collected, Jan-Jun 2026 (plan §3). June $2,400
    // is the short red-edged bar; the other five are $3,750.
    values: [3750, 3750, 3750, 3750, 3750, 2400],
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    total: 21150,
    totalAt: 3, // scene-local: STEPPED count-up (round 6, fix 1) —
    // phase 1 $0->$21,000 by "$21" end (film f338, scene-local 16),
    // phase 2 $21,000->$21,150 by ",150" end (film f376,
    // scene-local 54). The final value displays AT the number word's
    // end (the count rides the spoken number). Window f325-376.
    totalFrames: 51,
    pctAt: 63, // scene-local f385: "94%" chip, 20f BEFORE "94" (f405, RMS onset) — round-2 verdict B4: earlier entry so it is visible in the hero still
  },
  line: {
    // Real monthly points (plan §3). Rent flat $3,750 then the June dip
    // to $2,400; expenses $3,040-$3,520; profit per month on the Money
    // Stacks below the chart (round 6, fix 5 — off the chart).
    rent: [3750, 3750, 3750, 3750, 3750, 2400],
    expenses: [3040, 3225, 3125, 3520, 3235, 3040],
    profit: [710, 525, 675, 230, 515, -640],
    total: 2015,
    totalAt: 5, // scene-local: STEPPED count-up (round 6, fix 1) —
    // phase 1 $0->$2,000 by "$2" end (film f471, scene-local 9),
    // phase 2 $2,000->$2,015 by ",015" end (film f494,
    // scene-local 32). The final value displays AT the number word's
    // end. Window f467-494.
    totalFrames: 27,
  },
  proof: {
    collected: 21150,
    pct: 94,
    profit: 2015,
    at: [57, 66, 77], // scene-local (CTA f573/582/593): chip pops ON the new line "Every dollar, seen." (round 2, B6); round 6: was [58,67,78] (f580/589/600), moved -7f with the splice
  },
  cta: {
    cover: 'cover.png',
    logo: 'logo-leaf.png',
    priceAt: 7, // scene-local f523 — ON "Twenty-four" (round 6: CTA starts f516, word f523)
    coverAt: 0, // f516 — cover visible from the CTA cut (V11 lesson:
    // never leave the CTA opening empty; the $24 slams at f523 over it)
    linkAt: 26, // f542 — ON "Link" (round 6: CTA starts f516, word f542)
    logoAt: 124, // f640 — beam sweep, ON the closing line "See every
    // dollar." (round 6: was 157 (f679), moved -39f with the splice +
    // closing-gap cut). Hold to f900.
    printAt: 184, // f700 — small print (round 6: after the closing line
    // ends f680, so the tail has a late arrival)
  },
  audio: {
    voice: 'voice.mp3',
    voiceOffsetSec: 0.4,
    musicStartSec: 0,
    musicVolume: 0,
    // Round 6 (retime_audio_r6.py): all slots re-derived from the
    // round-6 word times + cuts (51/238/322/462/516); ping f0 (DM at
    // f0, fix 13); no line-2 pause fillers (V5 has no pause, fix 2);
    // thud f640 (logo ON "See"); tail fillers to the new tail
    // arrivals (print f700, chip re-pops f740/750/760, cover sweep
    // f800-830, leaf pulses f845/f885). See qa/sound-plan.md.
    whooshAtSec: [7.933], // round 7 (fix 4b): moved 7.825 -> 7.933 (film
    // f235 -> f238, ON the solve cut). It was 3f early as a J-cut lead-in;
    // the lead-in is sacrificed because the f238 cut's only other SFX
    // (the click, 1.38 float) is already at the check-14 cap and cannot
    // beat the "One" onset alone — the whoosh peak must land IN the
    // audibility window at the cut. Nearest onset 7.825 is 3.2f away;
    // passes check 16 via the "One" word span [238,241] (Whisper-only)
    // and the new "Solve cut (whoosh)" cue frame f238 in qa/cue-map.json.
    popAtSec: [1.672, 2.276, 12.585, 12.817, 17.903], // round 7 (fix 4a):
    // pop at 12.817s (film f385) ADDED — ON the 94% pill. The nearest
    // existing pop+tick was f378, 7f early, and the pill failed
    // acceptance (iv) under every definition (SFX 11.2 dB under the
    // voice there). Snapped to the librosa onset 12.817s (f384.5, 0.5f).
    // Round 4 (fix G): the pop
    // at 11.819s (film f355) is REMOVED — it sat exactly on the
    // "Ninety-four" word onset (librosa onset f356, pop energy -16.9 dB
    // in that 100 ms slice, louder than the voice) and served NO visual
    // (the 94% chip popped at f335); it is the measured masker behind
    // Whisper hearing "24%" on the mix. Its softPop/softTick twins at
    // 11.819s go with it.
    pingAtSec: [0.000],
    pingHighAtSec: [],
    clickAtSec: [7.964, 8.661, 9.381, 10.167, 19.156, 19.389, 19.767], // round 7 (fix 4c): the Repair Log click moved 10.000 -> 10.167 (film f300 -> f305), inside the "Every" (repair) word span [304,312] — the round-6 click sat 4f before the word and failed the onset check (no onset, no word span, no cue frame within +-3f).
    tickAtSec: [4.087, 4.319, 4.621, 4.900, 5.132, 10.751, 10.960, 11.076, 11.633, 11.981, 12.098, 12.353, 12.585, 14.867, 15.372, 15.500, 15.604, 15.813, 15.975], // round 4 (fix F): the tick at 11.099s (film f333) is REMOVED — it was the old $21,150 landing tick (landing was f331); the count-up now lands f323 and the tick at 10.774s is already ON it.
    bassAtSec: [0.333, 0.929, 1.672, 5.132, 10.733, 12.533, 15.400, 16.467, 17.200, 17.433], // round 4 (fix F): the landing basses move WITH the count-ups — 11.099s (f333) -> 10.767s (f323, the new $21,150 landing) and 14.095s (f423) -> 13.933s (f418, the new $2,015 landing). Round 4 (fix H): bass at 14.800s (film f444) ADDED — the CTA cut had no transient (only the riser ending 4f before it).
    thudAtSec: [21.333], // round 4 (fix E): logo land moved f554 -> f600 (ON "See")
    riserAtSec: [17.067],
    softPopAtSec: [20.933, 23.333, 24.133, 24.667, 25.333, 26.133, 26.667, 27.467, 28.167, 29.067, 29.833], // round 7 (fix 4b, loudness): the softPop at 1.672s (film f50) is REMOVED — it was a redundant third coincident SFX on the f51 cut pile (bass+pop+softPop), and the pile (1.394 float) is the SFX-track peak that caps loudnorm's gain. The cut hit (bass+pop) is unchanged. Round 4 (fix E): tail fillers are now visual-tied, irregular (f560 gap, f592 gap, f650 line-end, f720/740 chip re-pops, f810 gap, f840 $24 pulse) — not the old ~26f metronome. 11.819s removed with the pop (fix G). Round 4b (gate check 5): AUDIO bridge fillers added at f700/f795/f880 — the irregular visual-tied gaps (up to 40f) left quiet stretches >=0.5s in the mix and check 5 failed (7 silence windows f662-900). The bridges are AUDIO-ONLY (no visual), so the visual cadence stays irregular; they keep the audio floor above -50dB between the visual arrivals. Round 4c: the 4b bridges were too sparse (max gap 20f = 0.67s; a softPop/softTick is only ~0.07s above -50dB, so the quiet stretch was still 0.60s). Seven more bridges at f750/f770/f870/f890 (softPop) fill the 20f gaps to max 15f — the quiet stretch is now ~0.43s, under the 0.5s detector floor.
    softTickAtSec: [23.733, 24.400, 25.000, 25.733, 26.533, 27.067, 27.667, 28.600, 29.500], // round 4 (fix E): f576 gap, f660 occupancy, f680 print, f730 chip re-pop, f780 cover sweep, f860 leaf pulse. 11.819s removed (fix G). Round 4b (gate check 5): audio bridge fillers at f670/f760/f825. Round 4c: three more bridges at f690/f710/f850 (same reason as the softPop 4c bridges).
  },
};
