// =====================================================================
// V18 — TRUE EXACT COPY of the Budgeting App Demo Ad's STYLING
// (https://www.youtube.com/watch?v=LYg6PAtHpx0, 17 s). AL's verdict on
// V17 (2026-12-08 13:05 +06): "a bit nicer, but NOT an exact copy —
// the styling, design elements and editing don't match." Measured
// V17 failures (see style-spec.md): dark field #256B42 vs ref
// #4EA860; ExtraBold 110-130 px type vs ref ~55-95 px at weight
// ~600-700; 440 px logo tile vs ref ~150 px icon + 80 px wordmark on
// ONE line; ghost white 0.08 on dark vs ref tone-on-tone ~4%
// lighter; empty cream card vs ref's dense phone cropped by the
// frame; swoosh off-frame (r=1050 circle bug) vs ref's visible arc
// every second; beige row-cards vs ref's white rows with pastel
// icon tiles, chips, red amounts.
//
// V18 is a RESTYLE of V17, not a rebuild: same voice (one continuous
// Rumi pass, md5 7596b6ca64122fcdbd5b68a639290c38), same script, same
// beat timings, same 510 f / 17.00 s. ONLY the styling/design/motion
// changes, to match the reference frame by frame (style-spec.md).
//
// KEY RULE: the palette lives HERE and in SentenceScenes.tsx as local
// constants — theme.ts is NOT pushed to the repo (only build.py,
// Main.tsx, config.ts, SentenceScenes.tsx are), so nothing in the
// pushed files may depend on theme.ts values.
// =====================================================================

export const DURATION_FRAMES = 510; // 17.00 s @ 30 fps

// Sentences — word times MEASURED (qa/words-final.json). start/end are
// film frames; a sentence's visual runs from its start to the NEXT
// sentence's start (the pause belongs to the sentence just spoken).
// words: kinetic headline tokens — the FULL sentence, word by word,
// arriving ON their word (absolute film frames). `line` groups words
// into visual lines (vertical layout); `caps` renders ALL CAPS like
// the reference's emphasised words.
export type Sentence = {
	id: string;
	type:
		| 'hook'
		| 'question'
		| 'reveal'
		| 'sheet'
		| 'rest'
		| 'payments'
		| 'know'
		| 'endcard';
	text: string;
	from: number; // film frame the sentence (and its visual) starts
	frames: number; // how long the visual holds (to next sentence)
	voiceStart: number; // seconds, first word onset
	voiceEnd: number; // seconds, last word end
	words: {t: string; at: number; line: number; caps?: boolean}[];
	ghost?: string; // giant translucent background glyph
};

export const SENTENCES: Sentence[] = [
	{
		id: 's1',
		type: 'hook',
		text: "Rent's late again,",
		from: 0,
		frames: 40,
		voiceStart: 0.0,
		voiceEnd: 0.76,
		words: [
			{t: "Rent's", at: 0, line: 0},
			{t: 'late', at: 13, line: 0},
			{t: 'again,', at: 14, line: 0},
		],
		ghost: '$1,350',
	},
	{
		id: 's2',
		type: 'question',
		text: "so who paid, and who didn't?",
		from: 40,
		frames: 78,
		voiceStart: 1.34,
		voiceEnd: 3.06,
		words: [
			{t: 'so', at: 40, line: 0},
			{t: 'who', at: 43, line: 0},
			{t: 'paid,', at: 53, line: 0},
			{t: 'and', at: 61, line: 1},
			{t: 'who', at: 73, line: 1},
			{t: "didn't?", at: 81, line: 1},
		],
		ghost: '?',
	},
	{
		id: 's3',
		type: 'reveal',
		text: 'Meet Rent Tracker.',
		from: 118,
		frames: 52,
		voiceStart: 3.92,
		voiceEnd: 4.64,
		words: [
			{t: 'Meet', at: 118, line: 0},
			{t: 'Rent', at: 121, line: 0},
			{t: 'Tracker.', at: 129, line: 0},
		],
	},
	{
		id: 's4',
		type: 'sheet',
		text: 'Just open one sheet.',
		from: 170,
		frames: 47,
		voiceStart: 5.68,
		voiceEnd: 6.72,
		words: [
			{t: 'Just', at: 170, line: 0},
			{t: 'open', at: 175, line: 0},
			{t: 'one', at: 184, line: 1},
			{t: 'sheet.', at: 193, line: 1},
		],
	},
	{
		id: 's5',
		type: 'rest',
		text: 'It does the rest.',
		from: 217,
		frames: 43,
		voiceStart: 7.22,
		voiceEnd: 7.9,
		words: [
			{t: 'IT', at: 217, line: 0, caps: true},
			{t: 'DOES', at: 219, line: 0, caps: true},
			{t: 'the', at: 223, line: 1},
			{t: 'rest.', at: 228, line: 1},
		],
	},
	{
		id: 's6',
		type: 'payments',
		text: 'Every payment gets tracked and sorted automatically.',
		from: 260,
		frames: 91,
		voiceStart: 8.68,
		voiceEnd: 11.28,
		words: [
			{t: 'Every', at: 260, line: 0},
			{t: 'payment', at: 270, line: 0},
			{t: 'gets', at: 279, line: 0},
			{t: 'TRACKED', at: 286, line: 0, caps: true},
			{t: 'and', at: 299, line: 1},
			{t: 'sorted', at: 306, line: 1},
			{t: 'AUTOMATICALLY', at: 316, line: 1, caps: true},
		],
	},
	{
		id: 's7',
		type: 'know',
		text: "So you always know who paid and what's left.",
		from: 351,
		frames: 86,
		voiceStart: 11.7,
		voiceEnd: 13.9,
		words: [
			{t: 'So', at: 351, line: 0},
			{t: 'you', at: 353, line: 0},
			{t: 'always', at: 356, line: 0},
			{t: 'know', at: 369, line: 0},
			{t: 'who', at: 376, line: 1},
			{t: 'PAID', at: 385, line: 1, caps: true},
			{t: 'and', at: 392, line: 1},
			{t: "what's", at: 401, line: 1},
			{t: 'left.', at: 412, line: 1},
		],
	},
	{
		id: 's8',
		type: 'endcard',
		text: 'Twenty-four dollars. Once.',
		from: 437,
		frames: 73,
		voiceStart: 14.58,
		voiceEnd: 15.75,
		words: [], // NO type on the end card: leaf logo + "$24 once" only.
		ghost: 'Rent Tracker',
	},
];

// Rent ring climb (absolute film frames): $0 -> $1,350 DURING beat 4,
// landing just after "sheet." (f193) so the "/ $2,000" label can
// appear with the completed ring as beat 5 starts.
export const RING = {to: 1350, of: 2000, at: 170, frames: 40};

// Swoosh keyframes (absolute film frames) — the reference's thin white
// arc, a different spot every second (measured from ref/frame_*.png,
// style-spec.md §4). {f, x, y, rot (deg), op}. Linear interpolation
// between keys; op fades over ~8 f at the boundaries.
export const SWOOSH_KEYS = [
	{f: 0, x: 950, y: 1490, rot: -15, op: 0.9},
	{f: 30, x: 990, y: 1650, rot: -10, op: 0.9},
	{f: 60, x: 1150, y: 1750, rot: 0, op: 0},
	{f: 120, x: 1150, y: 1750, rot: 0, op: 0},
	{f: 150, x: 540, y: 560, rot: 0, op: 0.9},
	{f: 180, x: 1000, y: 1600, rot: -20, op: 0.9},
	{f: 210, x: 280, y: 1550, rot: -25, op: 0.9},
	{f: 240, x: 80, y: 1010, rot: -55, op: 0.9},
	{f: 270, x: 930, y: 1390, rot: -15, op: 0.9},
	{f: 300, x: 280, y: 1230, rot: -30, op: 0.9},
	{f: 330, x: 790, y: 530, rot: 0, op: 0.9},
	{f: 360, x: 1000, y: 560, rot: 0, op: 0.9},
	{f: 390, x: 1150, y: 800, rot: 0, op: 0},
	{f: 420, x: 870, y: 930, rot: -40, op: 0.9},
	{f: 450, x: 1150, y: 1000, rot: 0, op: 0},
	{f: 510, x: 1150, y: 1000, rot: 0, op: 0},
];

export const CONFIG = {
	product: 'Small Landlord Rental Tracker',
	brand: 'Benessere Official',
	url: 'benessereofficial.pages.dev',
	price: 24,
	durationFrames: DURATION_FRAMES,
	audio: {
		voice: 'voice.mp3',
		voiceOffsetSec: 0,
		musicStartSec: 0,
		musicVolume: 0,
		// V17: voice ONLY. No SFX, no music (halal). The reference has
		// a music bed; we do not copy it.
		whooshAtSec: [],
		popAtSec: [],
		pingAtSec: [],
		pingHighAtSec: [],
		clickAtSec: [],
		tickAtSec: [],
		bassAtSec: [],
		thudAtSec: [],
		riserAtSec: [],
		softPopAtSec: [],
		softTickAtSec: [],
	},
};
