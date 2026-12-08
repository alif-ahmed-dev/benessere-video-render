// =====================================================================
// V17 — EXACT STRUCTURAL COPY of the Budgeting App Demo Ad
// (https://www.youtube.com/watch?v=LYg6PAtHpx0, 17 s, VO, 36 words),
// rebuilt with OUR product and brand. AL ordered it (2026-12-08
// 11:09 +06) after rejecting V16: the voice was choppy and the film
// felt laggy. Root cause was measured, not guessed: the choppiness
// was IN the V16 voice file (9 stitched clips, 0.25-1.53 s gaps).
// V17's voice is ONE continuous Rumi pass (speed 120) whose natural
// silences were LENGTHENED to the reference's measured pauses —
// no sentence files, no stitching (assemble_voice.py).
//
// The reference was analysed fresh (reference-beatmap.md): 1280x720,
// 30 fps, 16.99 s, Whisper word timings (qa/ref-words.json), 1 fps
// frames + half-second transition frames in ref/. Every beat below
// maps 1:1 onto the reference's beats.
//
// - VOICE IS THE MASTER CLOCK (V15 lesson kept): word times below
//   are MEASURED on the assembled track (qa/words-final.json).
//   Articulation 10.44 s for 39 words (224 wpm — the reference is
//   203 wpm; 39 words vs 36 costs ~10%). Pauses copied EXACTLY from
//   the reference: 0.58 / 0.86 / 1.04 / 0.50 / 0.78 / 0.42 / 0.68 s
//   (longest before beat 4, the product-intro turn — NOT before the
//   CTA, as the reference measures it).
// - REFERENCE GRAMMAR, not V16's: NO separate karaoke caption — the
//   kinetic headline IS the full sentence (words arrive on voice
//   times). NO hard cuts — one continuous shot: the green field and
//   the swoosh never cut (Main.tsx renders them globally); only the
//   type and the product slide. Key words in ALL CAPS (TRACKED,
//   AUTOMATICALLY, PAID) exactly like the reference.
// - BRAND ADAPTATION (structure unchanged): the reference's flat
//   green field #4EA860 becomes OUR green #256B42; phone/card
//   surfaces are cream #FDFBF6; Montserrat; leaf logo.
// - NO music (halal — the reference HAS a bed, RMS -18 dB in the
//   gaps; we do not copy it). NO SFX. Voice only.
// - END CARD (f437-510, 2.43 s): leaf logo + "$24 once" ONLY, ghost
//   "Rent Tracker" behind. "Twenty-four dollars. Once." is SPOKEN
//   OVER the card (f437-473), like the reference speaks "Budget."
//   over its logo card. Then a 0.91 s silent hold (film 17.00 s).
// - STRUCTURE (reference): hook problem (f0-118) -> product reveal
//   (f118-170) -> product as PROOF (f170-437) -> price/CTA last
//   (f437-510). Visual numbers only ($1,350 collected of $2,000 due,
//   $650 overdue); the only SPOKEN number is $24.
// - Film = voice (16.09 s) + 0.91 s tail = 17.00 s (510f).
// Pure motion only. Faceless, halal, brand green #256B42 on cream.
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
