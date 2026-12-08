// =====================================================================
// V16 — FROM THE 52-VIDEO STUDY (2026-12-08). AL's order: learn from
// others' videos first, then make the video. The learning is done —
// this film applies the measured patterns (reference-study.md,
// patterns 1-64). AL warned: no more wrong videos.
//
// - VOICE IS THE MASTER CLOCK (V15 lesson kept): the voice is 9 Rumi
//   clips (ONE speed, 120) joined with EXPLICIT varied silences
//   (assemble_voice.py) — a single pass cannot vary pauses (V15
//   proved Rumi normalises every break to ~0.4-0.5 s). Word times
//   below are MEASURED on the assembled track (qa/words.json +
//   clip-level times + assembly offsets); visuals are built FROM
//   them. Spoken-word articulation 159 wpm (in the 140-160 band);
//   pauses 0.40-1.50 s, varied (longest before the CTA).
// - THREE-LAYER vertical layout (pattern 58): headline top / product
//   centre / karaoke caption bottom. EVERY spoken sentence is also
//   on screen as text (patterns 5/19/22/59) — the caption is the
//   sync device; the headline is the punch (2-5 words).
// - HOOK (pattern 64): a QUESTION in the first 3 s — "Who paid?"
//   slams in as kinetic type at f86/f94, over the DM card that
//   slides in with typing dots (motion, not V15's static card).
// - PRODUCT MOVES WITH THE WORDS (pattern 6): counters climb ON the
//   number words; dashboard rows fill one by one; the collected row
//   counts up with its line+dot (FaceRow countTo).
// - NO SFX AT ALL (pattern 7: references have no isolated pops;
//   rhythm comes from the voice cadence). No music (halal).
// - END CARD 3.83 s (pattern 41/6): leaf logo + "$24 once" ONLY.
//   The CTA "Link in bio." is SPOKEN OVER the card (f545-575),
//   not shown as a third element. Card lands at f500, at the start
//   of the 1.5 s pause before the CTA.
// - STRUCTURE (pattern 9): problem in the viewer's words (f0-130)
//   -> product as PROOF (f130-455) -> price/CTA last (f455-615).
//   Max 3 numbers narrated ($1,350 / $2,015 / $24).
// - Film = voice (19.21 s) + 1.29 s tail = 20.50 s (615f).
// Pure motion only. Faceless, halal, brand green #256B42 on cream.
// =====================================================================

export const DURATION_FRAMES = 615; // 20.50 s @ 30 fps

// Sentences — word times MEASURED (qa/words.json + clip-level times
// + assembly offsets). start/end are film frames; a sentence's visual
// runs from its start to the NEXT sentence's start (the pause belongs
// to the sentence just spoken, so its visual holds through the pause).
// headline: kinetic words (absolute film frames) — the punch phrase.
// caption: karaoke tokens (absolute film frames) — the full sentence
// as Whisper hears it (numbers as figures, exactly like the
// references' price tags).
export type Sentence = {
	id: string;
	type:
		| 'hook'
		| 'question'
		| 'overdue'
		| 'sheet'
		| 'tenants'
		| 'profit'
		| 'price'
		| 'once'
		| 'endcard';
	text: string;
	from: number; // film frame the sentence (and its visual) starts
	frames: number; // how long the visual holds (to next sentence)
	voiceStart: number; // seconds, first word onset
	voiceEnd: number; // seconds, last word end
	headline: {t: string; at: number}[];
	caption: {t: string; at: number}[];
};

export const SENTENCES: Sentence[] = [
	{
		id: 's1',
		type: 'hook',
		text: "Rent's late again.",
		from: 0,
		frames: 57,
		voiceStart: 0.0,
		voiceEnd: 1.5,
		headline: [
			{t: "Rent's", at: 0},
			{t: 'late', at: 17},
			{t: 'again.', at: 25},
		],
		caption: [
			{t: "Rent's", at: 0},
			{t: 'late', at: 17},
			{t: 'again.', at: 25},
		],
	},
	{
		id: 's2',
		type: 'question',
		text: "You don't know who paid.",
		from: 57,
		frames: 73,
		voiceStart: 1.9,
		voiceEnd: 3.42,
		headline: [
			{t: 'Who', at: 86},
			{t: 'paid?', at: 94},
		],
		caption: [
			{t: 'You', at: 57},
			{t: "don't", at: 67},
			{t: 'know', at: 80},
			{t: 'who', at: 86},
			{t: 'paid.', at: 94},
		],
	},
	{
		id: 's3',
		type: 'overdue',
		text: 'One thousand, three hundred and fifty dollars overdue.',
		from: 130,
		frames: 118,
		voiceStart: 4.32,
		voiceEnd: 7.28,
		headline: [{t: 'OVERDUE', at: 182}],
		caption: [
			{t: '$1,350', at: 130},
			{t: 'overdue.', at: 182},
		],
	},
	{
		id: 's4',
		type: 'sheet',
		text: 'One sheet.',
		from: 248,
		frames: 37,
		voiceStart: 8.28,
		voiceEnd: 9.1,
		headline: [
			{t: 'One', at: 248},
			{t: 'sheet.', at: 259},
		],
		caption: [
			{t: 'One', at: 248},
			{t: 'sheet.', at: 259},
		],
	},
	{
		id: 's5',
		type: 'tenants',
		text: 'Every tenant, every month.',
		from: 285,
		frames: 80,
		voiceStart: 9.5,
		voiceEnd: 11.26,
		headline: [
			{t: 'Every', at: 285},
			{t: 'tenant,', at: 295},
			{t: 'every', at: 320},
			{t: 'month.', at: 327},
		],
		caption: [
			{t: 'Every', at: 285},
			{t: 'tenant,', at: 295},
			{t: 'every', at: 320},
			{t: 'month.', at: 327},
		],
	},
	{
		id: 's6',
		type: 'profit',
		text: 'Two thousand and fifteen dollars profit.',
		from: 365,
		frames: 90,
		voiceStart: 12.16,
		voiceEnd: 14.36,
		headline: [{t: 'PROFIT', at: 409}],
		caption: [
			{t: '$2,015', at: 365},
			{t: 'profit.', at: 409},
		],
	},
	{
		id: 's7',
		type: 'price',
		text: 'Twenty-four dollars.',
		from: 455,
		frames: 35,
		voiceStart: 15.16,
		voiceEnd: 15.92,
		headline: [{t: '$24', at: 455}],
		caption: [{t: '$24.', at: 455}],
	},
	{
		id: 's8',
		type: 'once',
		text: 'Once.',
		from: 490,
		frames: 10,
		voiceStart: 16.32,
		voiceEnd: 16.68,
		headline: [{t: 'Once.', at: 490}],
		caption: [{t: 'Once.', at: 490}],
	},
	{
		id: 's9',
		type: 'endcard',
		text: 'Link in bio.',
		from: 500,
		frames: 115,
		voiceStart: 18.18,
		voiceEnd: 19.16,
		headline: [],
		caption: [], // NO caption on the end card: logo + "$24 once" only.
	},
];

// Counter climbs (absolute film frames): the number climbs DURING its
// spoken words and lands when the next word starts.
export const COUNTERS = {
	overdue: {to: 1350, at: 130, frames: 52}, // lands f182, on "overdue"
	profit: {to: 2015, at: 365, frames: 44}, // lands f409, on "profit"
};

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
		// V16: NO SFX AT ALL (pattern 7 — references have no isolated
		// pops; rhythm comes from the voice cadence). Voice only.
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
