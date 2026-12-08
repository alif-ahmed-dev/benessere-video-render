// =====================================================================
// V19 — EXACT-COPY REBUILD from MEASURED data (not guesses).
// Source: Budgeting App Demo Ad (https://www.youtube.com/watch?v=LYg6PAtHpx0,
// 17 s). Motion: ~/workspace/benessere-official/landlord-tracker/v19/motion/
// handoff-spec.md — fitted curves (error < 0.03) + measured corrections:
// THREE hard cuts the old beat map missed (phone teleports f220->221,
// f270->271, exits f370->371 — use CUTS, not slides); type size varies
// by beat (50 / 115 / 110 / 150 px — never one uniform size); end-card
// icon is 1.5x the beat-3 icon; ghost alphas measured (0.044 / 0.024 /
// 0.031); field #4EA860; ring sweep = value/2000 x 360.
// Voice: Kokoro-82M am_michael, 17.04 s, md5
// 0134a47e01a1ce06ef8cbc742540d430, 200 wpm (ref 203), all 39 words
// Whisper-verified. Word timings are the master clock (voice-words.json).
//
// KEY RULE: the palette lives HERE and in SentenceScenes.tsx as local
// constants — theme.ts is NOT pushed to the repo (only build.py,
// Main.tsx, config.ts, SentenceScenes.tsx are), so nothing in the
// pushed files may depend on theme.ts values.
//
// VERTICAL REFLOW: the reference is 1280x720 horizontal; this film is
// 1080x1920 vertical. Type is scaled by frame width (x0.84375); card
// contents are scaled by card width (our 900 px card vs the ref's
// 437 px phone = x2.06). The phone/type side-swap of the reference
// (beat 4: type left / phone right; beat 5: phone left / type right)
// becomes a vertical swap: beat 4 type TOP / card BOTTOM; beat 5 card
// TOP / type BOTTOM — both teleport in ONE frame at the cut, exactly
// like the reference's 464 px single-frame teleport.
// =====================================================================

export const DURATION_FRAMES = 510; // 17.00 s @ 30 fps

// Sentences — word times from the Kokoro voice (v19/assets/voice-words.json).
// `at` = absolute film frame of the word onset (t * 30). A sentence's
// visual runs from its `from` to the NEXT sentence's `from`.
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
		frames: 31,
		voiceStart: 0.0,
		voiceEnd: 0.86,
		words: [
			{t: "Rent's", at: 0, line: 0},
			{t: 'late', at: 10, line: 0},
			{t: 'again,', at: 14, line: 0},
		],
		ghost: '$1,350',
	},
	{
		id: 's2',
		type: 'question',
		text: "so who paid, and who didn't?",
		from: 31,
		frames: 56,
		voiceStart: 1.04,
		voiceEnd: 2.42,
		words: [
			{t: 'so', at: 31, line: 0},
			{t: 'who', at: 34, line: 0},
			{t: 'paid,', at: 37, line: 0},
			{t: 'and', at: 47, line: 1},
			{t: 'who', at: 55, line: 1},
			{t: "didn't?", at: 61, line: 1},
		],
		ghost: '?',
	},
	{
		id: 's3',
		type: 'reveal',
		text: 'Meet Rent Tracker.',
		from: 87,
		frames: 61,
		voiceStart: 3.0,
		voiceEnd: 4.06,
		words: [
			{t: 'Meet', at: 90, line: 0},
			{t: 'Rent', at: 100, line: 0},
			{t: 'Tracker?', at: 108, line: 0},
		],
	},
	{
		id: 's4',
		type: 'sheet',
		text: 'Just open one sheet.',
		from: 148,
		frames: 69,
		voiceStart: 4.92,
		voiceEnd: 6.18,
		words: [
			{t: 'Just', at: 148, line: 0},
			{t: 'open', at: 155, line: 0},
			{t: 'one', at: 168, line: 1},
			{t: 'sheet,', at: 176, line: 1},
		],
	},
	{
		id: 's5',
		type: 'rest',
		text: 'It does the rest.',
		from: 217,
		frames: 41,
		voiceStart: 7.22,
		voiceEnd: 8.14,
		words: [
			{t: 'IT', at: 222, line: 0, caps: true},
			{t: 'DOES', at: 222, line: 0, caps: true},
			{t: 'the', at: 225, line: 1},
			{t: 'rest.', at: 231, line: 1},
		],
	},
	{
		id: 's6',
		type: 'payments',
		text: 'Every payment gets tracked and sorted automatically.',
		from: 258,
		frames: 103,
		voiceStart: 8.6,
		voiceEnd: 11.24,
		words: [
			{t: 'Every', at: 259, line: 0},
			{t: 'payment', at: 267, line: 0},
			{t: 'gets', at: 277, line: 0},
			{t: 'TRACKED', at: 284, line: 0, caps: true},
			{t: 'and', at: 298, line: 1},
			{t: 'sorted', at: 305, line: 1},
			{t: 'AUTOMATICALLY', at: 317, line: 1, caps: true},
		],
	},
	{
		id: 's7',
		type: 'know',
		text: "So you always know who paid and what's left.",
		from: 361,
		frames: 86,
		voiceStart: 12.02,
		voiceEnd: 14.36,
		words: [
			{t: 'So', at: 361, line: 0},
			{t: 'you', at: 366, line: 0},
			{t: 'always', at: 370, line: 0},
			{t: 'know', at: 382, line: 0},
			{t: 'who', at: 389, line: 1},
			{t: 'PAID', at: 396, line: 1, caps: true},
			{t: 'and', at: 407, line: 1},
			{t: "what's", at: 415, line: 1},
			{t: 'left.', at: 424, line: 1},
		],
	},
	{
		id: 's8',
		type: 'endcard',
		text: 'Twenty-four dollars. Once.',
		from: 447,
		frames: 63,
		voiceStart: 14.9,
		voiceEnd: 16.64,
		words: [], // NO type on the end card: leaf logo + "$24 once" only.
		ghost: 'Rent Tracker',
	},
];

// --------------------------------------------------------------------
// MEASURED MOTION (handoff-spec.md) mapped onto OUR film frames.
// Reference beat boundaries (509 f) vs ours (510 f): the phone events
// are tied to VOICE onsets, so they are mapped by offset from the
// sentence onset, not by absolute frame:
//   phone pop-in  = S4 onset + 1  (ref f171 = onset f170 + 1)
//   phone cut L   = S5 onset + 5  (ref f221 = onset f216 + 5)
//   phone swap    = S6 onset + 1  (ref f271 = onset f270 + 1)
//   phone exit    = S7 onset      (ref f371 = beat-7 boundary)
//   logo icon pop = S3 onset - 3  (ref f111 = onset f114 - 3)
//   wordmark type = S3 onset + 14 (ref f128 = onset f114 + 14)
//   endcard icon  = S8 onset + 3  (ref f451 = onset f448 + 3)
//   endcard ghost = S8 onset + 14 (ref f462 = onset f448 + 14)
export const MOTION = {
	phonePopAt: 149, // S4 local 1
	phoneRiseFrames: 46, // f149-195
	phoneRisePx: 520, // +218 px in ref 720p space, reflowed to our card
	phoneCutLeftAt: 222, // S5 local 5 — TELEPORT, not a slide
	phoneSwapAt: 259, // S6 local 1 — TELEPORT + content swap
	phoneExitAt: 361, // S7 onset — 1-frame opacity cut, NOT a fade
	logoPopAt: 87, // S3 local 0
	wordmarkStartAt: 104, // S3 local 17
	endIconPopAt: 450, // S8 local 3
	endGhostAt: 461, // S8 local 14
};

// Phone entry rise — measured progress keyframes (handoff-spec §3):
// fraction of the rise per frame, f0..f45 of the 46-frame rise.
// Note the 15% jump in the first frame (pop-in) then a long tail.
export const RISE_KEYS = [
	0, 0.151, 0.229, 0.289, 0.344, 0.385, 0.427, 0.463, 0.495, 0.528, 0.555,
	0.583, 0.606, 0.633, 0.651, 0.674, 0.693, 0.711, 0.729, 0.748, 0.761,
	0.78, 0.794, 0.807, 0.821, 0.835, 0.844, 0.858, 0.867, 0.881, 0.89, 0.899,
	0.908, 0.917, 0.927, 0.936, 0.945, 0.95, 0.959, 0.963, 0.972, 0.977, 0.982,
	0.991, 0.995, 1.0,
];

// Rent ring climb: $0 -> $1,350 of $2,000 due. The arc follows the
// measured rise keyframes (verified against ref frame_07: ~210 deg arc
// with "$1,2" showing at ~f180 — the spec's discrete tick frames
// conflict with that frame, so the arc uses the rise curve and the
// digits type in ~1 char / 2.5 frames from the pop).
// Sweep = value / 2000 * 360 (final 243 deg at $1,350).
export const RING = {to: 1350, of: 2000, at: 149, frames: 46};

// Ghost choreography (absolute film frames, measured alphas/sizes):
// "$1,350" fades in near the end of beat 1, holds into beat 2, fades
// out as the logo approaches; "?" fades in at the end of beat 2;
// "Rent Tracker" fades in on the end card.
export const GHOSTS = [
	{txt: '$1,350', size: 300, alpha: 0.044, top: 850, inAt: 24, inEnd: 27, outAt: 50, outEnd: 60},
	{txt: '?', size: 320, alpha: 0.024, top: 845, inAt: 80, inEnd: 83, outAt: 88, outEnd: 98},
	{txt: 'Rent Tracker', size: 150, alpha: 0.031, top: 850, inAt: 461, inEnd: 464, outAt: 9999, outEnd: 9999},
];

// Swoosh presence by second (measured, handoff-spec §5.3): frames
// present out of 30 per second. The arc drifts on a circular path
// around the frame centre (~200 deg/s, reversing between beats) and
// fades out entirely during beats 2, 6-scroll and the end card.
export const SWOOSH_PRESENCE: [number, number][] = [
	[0, 17], [1, 0], [2, 0], [3, 0], [4, 21], [5, 5], [6, 13], [7, 11],
	[8, 20], [9, 8], [10, 0], [11, 0], [12, 7], [13, 16], [14, 0], [15, 0],
	[16, 0],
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
		// V19: voice ONLY. No SFX, no music (halal). The reference has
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
