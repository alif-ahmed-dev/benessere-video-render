// =====================================================================
// V14 — MIDDLE version (2026-12-08). Round 7 was too fast, V13 too slow;
// this is the NORMAL stage: round-7 editing + V13 clarity + normal pace.
// 28 s, 6 scenes, 3 beats. Voice: Rumi TTS speed 100 (normal).
// Word times (RMS-measured onsets on the assembled voice.mp3):
//   "$1,350" phrase 3.05-5.00, "overdue" 5.10-6.35, "One sheet" 10.05,
//   "$2,015" phrase 17.65-19.65 (number ends 19.65), "Twenty-four"
//   22.65, "Link" 24.65, "See" 26.00, "every" 26.55, "dollar." 26.94.
// Scenes (film frames): hook 0-90, agitate 90-285, solve 285-405,
//   bars 405-525, line 525-660, cta 660-840.
// SFX: THREE only — softPop at the dashboard cut (9.5 s), bass at the
//   $2,015 landing (19.67 s), pop at the $24 reveal (22.65 s).
//   No music, no other SFX. Voice is the star; SFX are punctuation.
// Audio: voice already loudnormed I=-16 at assembly; build.py mixes
//   the 3 SFX at modest gain with NO final loudnorm/limiter chain
//   (the round-6/7 trap: loudnorm re-normalised every SFX gain away).
// Pure motion only. Faceless, halal, brand green #256B42 on cream.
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
  durationFrames: 840,
  scenes: [
    {type: 'hook', frames: 90},
    {type: 'agitate', frames: 195},
    {type: 'solve', frames: 120},
    {type: 'bars', frames: 120},
    {type: 'line', frames: 135},
    {type: 'cta', frames: 180},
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
    totalFrames: 100,
    pctAt: 80, // scene-local f385: "94%" chip, 20f BEFORE "94" (f405, RMS onset) — round-2 verdict B4: earlier entry so it is visible in the hero still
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
    totalFrames: 60,
  },
  proof: {
    collected: 21150,
    pct: 94,
    profit: 2015,
    at: [10, 19, 28], // scene-local (CTA f573/582/593): chip pops ON the new line "Every dollar, seen." (round 2, B6); round 6: was [58,67,78] (f580/589/600), moved -7f with the splice
  },
  cta: {
    cover: 'cover.png',
    logo: 'logo-leaf.png',
    priceAt: 20, // V14: film f680 = 22.67 s, ON "Twenty-four" (RMS 22.65 s)
    coverAt: 0, // cover visible from the CTA cut (film f660)
    linkAt: 80, // V14: film f740 = 24.67 s, ON "Link" (RMS 24.65 s)
    logoAt: 120, // V14: film f780 = 26.0 s, ON "See" (RMS 26.00 s)
    printAt: 170, // V14: film f830 = 27.67 s, last arrival before the end
  },
  audio: {
    voice: 'voice.mp3',
    voiceOffsetSec: 0,
    musicStartSec: 0,
    musicVolume: 0,
    // V14: THREE SFX only. No whoosh, ping, click, tick, thud, riser.
    whooshAtSec: [],
    popAtSec: [22.65], // V14: ON the $24 reveal ("Twenty-four", RMS 22.65 s)
    pingAtSec: [],
    pingHighAtSec: [],
    clickAtSec: [],
    tickAtSec: [],
    bassAtSec: [19.67], // V14: ON the $2,015 count-up landing ("fifteen" ends 19.65 s)
    thudAtSec: [],
    riserAtSec: [],
    softPopAtSec: [9.5], // V14: ON the solve cut — the dashboard appears (film f285)
    softTickAtSec: [],
  },
};
