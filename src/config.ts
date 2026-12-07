// =====================================================================
// V15 — SYNC FIX (2026-12-08). AL's verdict on V14: the elements on
// screen do not match the voice — the voice says one thing while the
// screen shows another — and the voice pace is uneven (sometimes slow,
// sometimes fast). Root cause: the voice was assembled from separate
// TTS segments placed into fixed slots while the visuals ran on their
// own timeline. V15 inverts it: THE VOICE IS THE MASTER CLOCK.
//
// - ONE continuous Rumi TTS pass, speed 100, whole script in one go
//   (assets/voice.mp3, 15.00 s). No segments, no assembly, no mixed
//   speeds. Word times below are faster-whisper base measurements on
//   THAT single recording (qa/words.json). Whisper smears starts
//   ~0.1 s on this clean single pass (both test passes agreed within
//   0.1 s); visuals slam ON the measured onsets.
// - The visual timeline is BUILT FROM the voice: each sentence gets
//   exactly ONE visual, and the visual changes ONLY when the sentence
//   changes. At any second, the thing on screen is the thing being
//   said at that second. Nothing else on screen.
// - Film = voice (15.00 s) + 2.0 s tail on the price card = 17.00 s
//   (510f). The brief's ~25-28 s was an estimate; padding to 28 s
//   would mean dead air (V13's failure) or a slower voice (violates
//   speed 100). The master-clock rule governs.
// - SFX: TWO only, both mid-pause, never over words — pop at 5.74 s
//   (pause before "One sheet.", dashboard appears), pop at 11.55 s
//   (pause before "$24", price reveal). No music, no other SFX.
// Pure motion only. Faceless, halal, brand green #256B42 on cream.
// =====================================================================

export const DURATION_FRAMES = 510; // 17.00 s @ 30 fps

// Sentences — measured on the single voice pass (qa/words.json).
// start/end are film frames; a sentence's visual runs from its start
// to the NEXT sentence's start (the pause belongs to the sentence
// just spoken, so its visual holds through the pause).
export type Sentence = {
	id: string;
	type: 'phone' | 'overdue' | 'whopaid' | 'sheet' | 'profit' | 'price';
	text: string;
	from: number; // film frame the sentence (and its visual) starts
	frames: number; // how long the visual holds (to next sentence)
	voiceStart: number; // seconds, first word onset
	voiceEnd: number; // seconds, last word end
};

export const SENTENCES: Sentence[] = [
	{
		id: 's1',
		type: 'phone',
		text: "Rent's late again.",
		from: 0,
		frames: 40,
		voiceStart: 0.0,
		voiceEnd: 0.94,
	},
	{
		id: 's2',
		type: 'overdue',
		text: 'One thousand, three hundred and fifty dollars overdue.',
		from: 40,
		frames: 99,
		voiceStart: 1.32,
		voiceEnd: 4.42,
	},
	{
		id: 's3',
		type: 'whopaid',
		text: "You don't know who paid.",
		from: 139,
		frames: 40,
		voiceStart: 4.64,
		voiceEnd: 5.52,
	},
	{
		id: 's4s5',
		type: 'sheet',
		text: 'One sheet. Every tenant, every month.',
		from: 179,
		frames: 94,
		voiceStart: 5.96,
		voiceEnd: 8.7,
	},
	{
		id: 's6',
		type: 'profit',
		text: 'Two thousand and fifteen dollars profit.',
		from: 273,
		frames: 80,
		voiceStart: 9.1,
		voiceEnd: 11.32,
	},
	{
		id: 's7',
		type: 'price',
		text: 'Twenty-four dollars. Once. Link in bio.',
		from: 353,
		frames: 157,
		voiceStart: 11.78,
		voiceEnd: 14.7,
	},
];

// Word onsets inside sentences (film frames, Whisper-measured).
// A word's visual arrives ON its word, never before it.
export const WORD_FRAMES = {
	overdue: 86, // "overdue" 2.86 s — S2 local f46
	profit: 316, // "profit" 10.52 s — S6 local f43
	once: 372, // "once" 12.40 s — S7 local f19
	link: 421, // "Link" 14.02 s — S7 local f68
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
		// V15: TWO SFX only, both mid-pause, never over words.
		whooshAtSec: [],
		popAtSec: [5.74, 11.55], // pause before S4 (dashboard) + pause before S7 ($24)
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
