// V18 — TRUE EXACT COPY of the Budgeting App Demo Ad's STYLING
// (reference: https://www.youtube.com/watch?v=LYg6PAtHpx0).
// Restyle of V17: same voice/script/beat timings (style-spec.md).
// What changed vs V17 (all measured from ref/frame_*.png):
// - Field #4EA860 (ref's bright green), NOT our dark #256B42.
// - Type Montserrat 700 at 56-96 px (ref ratios), NOT ExtraBold
//   110-130 px. Hook type was 2.6x the ref's size ratio.
// - Logo lockup: 130 px tile + 68 px wordmark, ONE line, centred
//   (ref: icon + wordmark lockup, 55% of width). No giant tile.
// - Ghosts: rgba(255,255,255,0.05) tone-on-tone whisper (ref ghost
//   is only ~4% lighter than the field), smaller sizes.
// - Swoosh: keyframed arc visiting the ref's per-second positions
//   (V17's r=1050 rotating circle was off-frame — invisible).
// - Card: WHITE, light shadow, header in DARK ink + icons, thick
//   ring (Ø460, no track), bottom cropped by the frame (no empty
//   slab). Rows: white bg, pastel icon tiles, category chips, RED
//   amounts, hairlines, fade+rise entrances (not scale-pop).
// - End card: lockup ROW (tile + "$24 once" one line), like the
//   ref's icon + "Budget" lockup.
// Palette lives HERE as local constants — theme.ts is NOT pushed to
// the repo, so nothing in this file may depend on it.
import React from 'react';
import {
	AbsoluteFill,
	Easing,
	Img,
	interpolate,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {pop, slam} from '../primitives';
import {RING, SENTENCES, SWOOSH_KEYS} from '../config';

const FONT = '"Montserrat", sans-serif';
// V18 palette — sampled from the reference (style-spec.md §1).
const FIELD = '#4EA860'; // ref field green
const CARD = '#FFFFFF'; // phone surface (pure white, not cream)
const INK = '#1A1A1A'; // card ink (headers, counts, names)
const GREY = '#8A8A8A'; // card grey (totals, dates, subtitles)
const TRACK = '#EDEDED'; // bar track / hairline
const GREEN = '#4EA860'; // in-card green = field green
const RED = '#D64545'; // overdue / amounts
const CREAM = '#FDFBF6'; // leaf tile only
const BANNER_BG = '#D9F0DD'; // auto-sorted pill
const GHOST = 'rgba(255,255,255,0.05)'; // tone-on-tone whisper

// ---------------------------------------------------------------- field
export const GreenField: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: FIELD}} />
);

// The brand leaf on its cream rounded-square tile (the favicon mark).
const LeafMark: React.FC<{size: number}> = ({size}) => (
	<div
		style={{
			width: size,
			height: size,
			backgroundColor: CREAM,
			borderRadius: size * 0.22,
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
		}}
	>
		<Img
			src={staticFile('logo-leaf.png')}
			style={{width: size * 0.78, height: size * 0.78, objectFit: 'contain'}}
		/>
	</div>
);

// Linear keyframe lookup for one numeric prop.
const keyAt = (
	f: number,
	keys: {f: number}[],
	prop: 'x' | 'y' | 'rot' | 'op',
): number => {
	const ks = keys as {f: number; x: number; y: number; rot: number; op: number}[];
	if (f <= ks[0].f) return ks[0][prop];
	for (let i = 0; i < ks.length - 1; i++) {
		const a = ks[i];
		const b = ks[i + 1];
		if (f >= a.f && f <= b.f) {
			if (b.f === a.f) return b[prop];
			const t = (f - a.f) / (b.f - a.f);
			return a[prop] + (b[prop] - a[prop]) * t;
		}
	}
	return ks[ks.length - 1][prop];
};

// The white swoosh arc — the reference's continuous-motion motif.
// One shallow arc (~480 px long, 7 px stroke) keyframed through the
// ref's measured per-second positions (style-spec.md §4). V17's
// rotating r=1050 circle was off-frame most of the film — invisible.
// Rendered globally, behind the content.
export const Swoosh: React.FC = () => {
	const f = useCurrentFrame();
	const x = keyAt(f, SWOOSH_KEYS, 'x');
	const y = keyAt(f, SWOOSH_KEYS, 'y');
	const rot = keyAt(f, SWOOSH_KEYS, 'rot');
	const op = keyAt(f, SWOOSH_KEYS, 'op');
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
			<div
				style={{
					position: 'absolute',
					left: x - 250,
					top: y - 80,
					width: 500,
					height: 160,
					transform: `rotate(${rot}deg)`,
					opacity: op,
				}}
			>
				<svg width={500} height={160} viewBox="0 0 500 160">
					<path
						d="M 10 120 Q 250 10 490 110"
						fill="none"
						stroke="#ffffff"
						strokeWidth={7}
						strokeLinecap="round"
					/>
				</svg>
			</div>
		</div>
	);
};

// Giant translucent background glyph (the reference's ghost "500" /
// "?" / "Budget" — tone on tone, barely there: sampled only ~4%
// lighter than the field).
const Ghost: React.FC<{
	txt: string;
	size: number;
	top: number;
	dur: number;
	exitAt?: number;
}> = ({txt, size, top, dur, exitAt}) => {
	const f = useCurrentFrame();
	const exit = exitAt ?? dur - 12;
	const op = interpolate(f, [exit, exit + 12], [1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: 0,
				width: '100%',
				textAlign: 'center',
				fontFamily: FONT,
				fontSize: size,
				fontWeight: 700,
				color: GHOST,
				whiteSpace: 'nowrap',
				opacity: op,
				lineHeight: 1,
			}}
		>
			{txt}
		</div>
	);
};

// Kinetic headline — the FULL sentence, word by word, arriving ON
// their word with the reference's tilted fly-in (rotate -7deg -> 0,
// scale 1.3 -> 1, y 36 -> 0). Upcoming words are laid out but
// invisible, so nothing reflows as words land. During the last 12
// frames the whole block slides right and fades, like the reference's
// old line ghosting out as the next arrives.
// V18: per-line sizes + left alignment (the ref's side headlines are
// left-aligned with line 1 indented right); `fadeIn` ramps the block
// from 0.55 opacity like the ref's type-only beat (f13 -> f14).
const KineticLines: React.FC<{
	words: {t: string; at: number; line: number; caps?: boolean}[];
	from: number;
	lines: number[];
	lineSizes?: number[];
	lineLefts?: number[];
	align?: 'center' | 'left';
	top: number;
	size: number;
	dur: number;
	exit?: boolean;
	fadeIn?: boolean;
}> = ({
	words,
	from,
	lines,
	lineSizes,
	lineLefts,
	align = 'center',
	top,
	size,
	dur,
	exit,
	fadeIn,
}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const exitAt = dur - 12;
	const exitOp = !exit
		? 1
		: interpolate(f, [exitAt, exitAt + 12], [1, 0], {
				extrapolateLeft: 'clamp',
				extrapolateRight: 'clamp',
			});
	const exitX = !exit
		? 0
		: interpolate(f, [exitAt, exitAt + 12], [0, 140], {
				extrapolateLeft: 'clamp',
				extrapolateRight: 'clamp',
			});
	const fadeOp = !fadeIn
		? 1
		: interpolate(f, [0, 15], [0.55, 1], {
				extrapolateLeft: 'clamp',
				extrapolateRight: 'clamp',
			});
	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: 60,
				width: 960,
				fontFamily: FONT,
				fontWeight: 700,
				color: '#fff',
				lineHeight: 1.12,
				opacity: exitOp * fadeOp,
				transform: `translateX(${exitX}px)`,
			}}
		>
			{lines.map((ln, li) => (
				<div
					key={ln}
					style={{
						display: 'block',
						textAlign: align,
						fontSize: lineSizes?.[li] ?? size,
						marginLeft: align === 'left' ? (lineLefts?.[li] ?? 10) : 0,
					}}
				>
					{words
						.filter((w) => w.line === ln)
						.map((w, i) => {
							const local = w.at - from;
							if (f < local) {
								// The space is a SIBLING text node: a trailing space
								// inside an inline-block span collapses, which glued
								// every word together ("Justopen", "Everypayment").
								return (
									<React.Fragment key={i}>
										<span style={{visibility: 'hidden'}}>{w.t}</span>{' '}
									</React.Fragment>
								);
							}
							const s = slam(f, fps, local);
							return (
								<React.Fragment key={i}>
									<span
										style={{
											display: 'inline-block',
											fontWeight: w.caps ? 800 : 700,
											transform: `scale(${interpolate(s, [0, 1], [1.3, 1])}) translateY(${interpolate(s, [0, 1], [36, 0])}px) rotate(${interpolate(s, [0, 1], [-7, 0])}deg)`,
										}}
									>
										{w.t}
									</span>{' '}
								</React.Fragment>
							);
						})}
				</div>
			))}
		</div>
	);
};

// Type-in wordmark (the reference's "Budget" types in letter by
// letter, ref f05 "Budge…"). Each character appears 2 f after the
// previous, starting at its word's arrival frame.
const TypeIn: React.FC<{
	words: {t: string; at: number}[];
	from: number;
	size: number;
}> = ({words, from, size}) => {
	const f = useCurrentFrame();
	return (
		<span
			style={{
				fontFamily: FONT,
				fontSize: size,
				fontWeight: 700,
				color: '#fff',
				whiteSpace: 'nowrap',
				lineHeight: 1,
			}}
		>
			{words.map((w, wi) => (
				<React.Fragment key={wi}>
					{w.t.split('').map((ch, ci) => {
						const at = w.at - from + ci * 2;
						const vis = f >= at ? 1 : 0;
						return (
							<span key={ci} style={{opacity: vis}}>
								{ch}
							</span>
						);
					})}
					{wi < words.length - 1 ? ' ' : ''}
				</React.Fragment>
			))}
		</span>
	);
};

// Slide-in from the right (the reference's phone slides in from the
// edge). 14 frames, ease-out. `settled` renders already in place
// (the S4->S5 join: same card, no entrance, so the cut is invisible).
const SlideIn: React.FC<{
	children: React.ReactNode;
	settled?: boolean;
}> = ({children, settled}) => {
	const f = useCurrentFrame();
	const x = settled
		? 0
		: interpolate(f, [0, 14], [1080, 0], {
				extrapolateLeft: 'clamp',
				extrapolateRight: 'clamp',
				easing: Easing.out(Easing.quad),
			});
	return (
		<div style={{transform: `translateX(${x}px)`}}>{children}</div>
	);
};

// Slide-out down + fade in the last 10 frames (the reference's phone
// is already gone 0.5 s into the gap — ref t12.5).
const SlideOut: React.FC<{
	children: React.ReactNode;
	duration: number;
}> = ({children, duration}) => {
	const f = useCurrentFrame();
	const y = interpolate(f, [duration - 10, duration], [0, 220], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.in(Easing.quad),
	});
	const op = interpolate(f, [duration - 10, duration], [1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<div style={{transform: `translateY(${y}px)`, opacity: op}}>
			{children}
		</div>
	);
};

// ---------------------------------------------------------------- card
// The white product card (the reference's white phone). Fixed geometry
// across beats 4-5 so the join is invisible. The card is TALLER than
// the visible area (top 700, height 1400 -> bottom off-frame at 2100)
// so its bottom edge never shows — exactly like the reference, whose
// phone bottom is cropped by the frame. No empty slab ever shows.
const CARD_GEO = {left: 90, top: 700, width: 900};

const CardShell: React.FC<{children: React.ReactNode; height: number; top?: number}> = ({
	children,
	height,
	top,
}) => (
	<div
		style={{
			position: 'absolute',
			left: CARD_GEO.left,
			top: top ?? CARD_GEO.top,
			width: CARD_GEO.width,
			height,
			backgroundColor: CARD,
			borderRadius: 48,
			boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
			overflow: 'hidden',
		}}
	>
		{children}
	</div>
);

// Card top bar (the reference's phone header): hamburger left,
// title centred in DARK ink, bell right.
const CardHeader: React.FC<{title: string}> = ({title}) => (
	<div
		style={{
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'space-between',
			margin: '36px 40px 0',
			fontFamily: FONT,
		}}
	>
		<div style={{display: 'flex', flexDirection: 'column', gap: 5}}>
			{[0, 1, 2].map((i) => (
				<div
					key={i}
					style={{width: 26, height: 4, borderRadius: 2, backgroundColor: INK}}
				/>
			))}
		</div>
		<div
			style={{
				fontSize: 32,
				fontWeight: 700,
				color: INK,
				letterSpacing: '0.06em',
			}}
		>
			{title}
		</div>
		<svg width={30} height={30} viewBox="0 0 24 24" fill={INK}>
			<path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
		</svg>
	</div>
);

// Rent ring (the reference's budget ring): thick green arc counting
// $0 -> $1,350 of $2,000 due, count in DARK ink inside. NO track
// circle — the reference shows the arc only. Ø 460 (57% of card
// width, the ref's ratio); stroke 26 (5.6% of Ø).
const RentRing: React.FC<{settled?: boolean}> = ({settled}) => {
	const f = useCurrentFrame();
	const count = settled
		? RING.to
		: Math.round(
				interpolate(f, [RING.at - SENTENCES[3].from, RING.at - SENTENCES[3].from + RING.frames], [0, RING.to], {
					extrapolateLeft: 'clamp',
					extrapolateRight: 'clamp',
				}),
			);
	// Progress is the share of $2,000 due — $1,350 lands at 67.5%, NOT
	// a full circle (the first render drove the arc by the count
	// animation's own 0->1, so it closed the ring).
	const p = count / RING.of;
	const R = 230;
	const C = 2 * Math.PI * R;
	const labelAt = RING.at - SENTENCES[3].from + RING.frames;
	const showLabel = settled || f >= labelAt;
	return (
		<div style={{position: 'relative', width: 460, margin: '0 auto'}}>
			<div style={{position: 'relative', width: 460, height: 460}}>
				<svg width={460} height={460} viewBox="0 0 460 460">
					<circle
						cx={230}
						cy={230}
						r={R}
						fill="none"
						stroke={GREEN}
						strokeWidth={26}
						strokeLinecap="round"
						strokeDasharray={C}
						strokeDashoffset={C * (1 - p)}
						transform="rotate(-90 230 230)"
					/>
				</svg>
				<div
					style={{
						position: 'absolute',
						inset: 0,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontFamily: FONT,
					}}
				>
					<div
						style={{
							fontSize: 96,
							fontWeight: 700,
							color: INK,
							lineHeight: 1,
							fontVariantNumeric: 'tabular-nums',
						}}
					>
						${count.toLocaleString('en-US')}
					</div>
				</div>
			</div>
			{/* "/ $2,000" grey + "left" green below the ring, like the
			    reference (f08/f09). */}
			{showLabel ? (
				<div style={{textAlign: 'center', fontFamily: FONT, marginTop: 12}}>
					<div style={{fontSize: 30, fontWeight: 700, color: GREY}}>
						/ ${RING.of.toLocaleString('en-US')}
					</div>
					<div style={{fontSize: 30, fontWeight: 700, color: GREEN, marginTop: 2}}>
						left
					</div>
				</div>
			) : (
				<div style={{height: 84}} />
			)}
		</div>
	);
};

// Fade + rise entrance (the reference's rows fade in gently — no
// scale-pop). Shared by summary + payment rows.
const FadeRise: React.FC<{at: number; children: React.ReactNode}> = ({
	at,
	children,
}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	const op = interpolate(f, [at, at + 10], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.out(Easing.quad),
	});
	const y = interpolate(f, [at, at + 10], [24, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.out(Easing.quad),
	});
	return (
		<div style={{opacity: op, transform: `translateY(${y}px)`}}>
			{children}
		</div>
	);
};

// One summary row inside the dashboard card (the reference's category
// rows: pastel icon tile + label + amount/total + chevron + bar +
// hairline divider). Gated on `at`.
const SummaryRow: React.FC<{
	label: string;
	val: string;
	total: string;
	frac: number;
	hot?: boolean;
	at: number;
	initial: string;
}> = ({label, val, total, frac, hot, at, initial}) => {
	const f = useCurrentFrame();
	const bar = interpolate(f, [at, at + 20], [0, frac], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<FadeRise at={at}>
			<div style={{margin: '0 40px 8px'}}>
				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						gap: 18,
						fontFamily: FONT,
					}}
				>
					<div
						style={{
							width: 64,
							height: 64,
							borderRadius: 16,
							backgroundColor: hot ? 'rgba(214,69,69,0.12)' : '#E3F2E6',
							color: hot ? RED : GREEN,
							fontSize: 32,
							fontWeight: 700,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							flexShrink: 0,
						}}
					>
						{initial}
					</div>
					<div style={{flex: 1, fontSize: 34, fontWeight: 400, color: INK}}>
						{label}
					</div>
					<div style={{fontSize: 34, fontWeight: 700, color: INK}}>
						{val}
						<span style={{fontWeight: 400, color: GREY}}> {total}</span>
					</div>
					<div style={{fontSize: 30, fontWeight: 400, color: GREY}}>›</div>
				</div>
				<div
					style={{
						height: 10,
						borderRadius: 5,
						backgroundColor: TRACK,
						overflow: 'hidden',
						margin: '14px 0 0 82px',
					}}
				>
					<div
						style={{
							width: `${bar * 100}%`,
							height: '100%',
							backgroundColor: hot ? RED : GREEN,
						}}
					/>
				</div>
				<div
					style={{height: 1, backgroundColor: '#F0F0F0', margin: '18px 0 0 82px'}}
				/>
			</div>
		</FadeRise>
	);
};

// One payment row (the reference's transaction rows: pastel icon tile
// + name + category chip + date + RED amount + status). Gated on `at`.
const PayRow: React.FC<{
	name: string;
	chip: string;
	chipBg: string;
	chipColor: string;
	date: string;
	amt: string;
	status: string;
	hot?: boolean;
	at: number;
	tileBg: string;
	tileColor: string;
	initial: string;
}> = ({
	name,
	chip,
	chipBg,
	chipColor,
	date,
	amt,
	status,
	hot,
	at,
	tileBg,
	tileColor,
	initial,
}) => {
	return (
		<FadeRise at={at}>
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					gap: 20,
					margin: '0 40px',
					padding: '22px 0',
					borderBottom: '1px solid #F0F0F0',
					fontFamily: FONT,
				}}
			>
				<div
					style={{
						width: 72,
						height: 72,
						borderRadius: 18,
						backgroundColor: tileBg,
						color: tileColor,
						fontSize: 34,
						fontWeight: 700,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						flexShrink: 0,
					}}
				>
					{initial}
				</div>
				<div style={{flex: 1}}>
					<div style={{fontSize: 36, fontWeight: 700, color: INK}}>{name}</div>
					<div
						style={{
							display: 'flex',
							alignItems: 'center',
							gap: 12,
							marginTop: 6,
						}}
					>
						<span
							style={{
								fontSize: 24,
								fontWeight: 700,
								color: chipColor,
								backgroundColor: chipBg,
								borderRadius: 999,
								padding: '4px 14px',
							}}
						>
							{chip}
						</span>
						<span style={{fontSize: 26, fontWeight: 400, color: GREY}}>{date}</span>
					</div>
				</div>
				<div style={{textAlign: 'right'}}>
					<div
						style={{
							fontSize: 36,
							fontWeight: 700,
							color: hot ? RED : INK,
							fontVariantNumeric: 'tabular-nums',
						}}
					>
						{amt}
					</div>
					<div
						style={{
							fontSize: 26,
							fontWeight: 800,
							color: hot ? RED : GREEN,
							letterSpacing: '0.04em',
							marginTop: 4,
						}}
					>
						{status}
					</div>
				</div>
			</div>
		</FadeRise>
	);
};

// ---------------------------------------------------------------- S1
// "Rent's late again," (f0-40). Hook: kinetic type only, ghost
// "$1,350" behind, swoosh sweeping. No product yet — exactly like the
// reference's first 3 seconds (pure kinetic type on green).
export const S1Hook: React.FC = () => {
	const S = SENTENCES[0];
	return (
		<AbsoluteFill>
			<Ghost txt={S.ghost!} size={190} top={1015} dur={S.frames} />
			<KineticLines
				words={S.words}
				from={S.from}
				lines={[0]}
				top={920}
				size={64}
				dur={S.frames}
				exit
			/>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S2
// "so who paid, and who didn't?" (f40-118). Same field, same ghost
// slot — now "?" behind. The old line slid out; the question flies
// in word by word. The hook is a QUESTION (the reference's hook is
// "so why is it always gone?").
export const S2Question: React.FC = () => {
	const S = SENTENCES[1];
	return (
		<AbsoluteFill>
			<Ghost txt={S.ghost!} size={420} top={620} dur={S.frames} />
			<KineticLines
				words={S.words}
				from={S.from}
				lines={[0, 1]}
				top={888}
				size={64}
				dur={S.frames}
				exit
			/>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S3
// "Meet Rent Tracker." (f118-170). Product reveal: ONE lockup row —
// leaf tile + wordmark typing in, centred — like the reference's
// wallet icon + "Budget" typing in (ref f05 "Budge…").
export const S3Reveal: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const S = SENTENCES[2];
	const logoS = pop(f, fps, 0);
	const exitAt = S.frames - 12;
	const exitOp = interpolate(f, [exitAt, exitAt + 12], [1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<AbsoluteFill style={{opacity: exitOp}}>
			<div
				style={{
					position: 'absolute',
					top: 900,
					left: 0,
					width: '100%',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					gap: 20,
				}}
			>
				<div
					style={{
						transform: `scale(${interpolate(logoS, [0, 1], [0.6, 1])})`,
						flexShrink: 0,
					}}
				>
					<LeafMark size={130} />
				</div>
				<TypeIn words={S.words.slice(1)} from={S.from} size={68} />
			</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S4
// "Just open one sheet." (f170-217). Headline top-left (line 1
// indented right, like the ref); the dashboard card slides in from
// the right with the rent ring counting $0 -> $1,350 — like the
// reference's phone sliding in with the budget ring counting.
export const S4Sheet: React.FC = () => {
	const S = SENTENCES[3];
	return (
		<AbsoluteFill>
			<KineticLines
				words={S.words}
				from={S.from}
				lines={[0, 1]}
				lineSizes={[84, 76]}
				lineLefts={[70, 170]}
				align="left"
				top={280}
				size={84}
				dur={S.frames}
				exit
			/>
			<SlideIn>
				<CardShell height={1400}>
					<CardHeader title="RENT TRACKER" />
					<div
						style={{
							fontFamily: FONT,
							fontSize: 28,
							fontWeight: 400,
							color: GREY,
							textAlign: 'center',
							marginTop: 10,
							marginBottom: 40,
						}}
					>
						June · 4 units
					</div>
					<RentRing />
				</CardShell>
			</SlideIn>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S5
// "It does the rest." (f217-260). SAME card, already settled (no
// entrance — the join from S4 is invisible). Rows build below the
// ring on the words; the "Open the sheet" button fades in during the
// pause, like the reference's "Set Budget" button.
export const S5Rest: React.FC = () => {
	const f = useCurrentFrame();
	const S = SENTENCES[4];
	const btnOp = interpolate(f, [33, 43], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<AbsoluteFill>
			<KineticLines
				words={S.words}
				from={S.from}
				lines={[0, 1]}
				lineSizes={[96, 72]}
				lineLefts={[70, 170]}
				align="left"
				top={280}
				size={96}
				dur={S.frames}
				exit
			/>
			<SlideOut duration={S.frames}>
				<SlideIn settled>
					<CardShell height={1400}>
						<CardHeader title="RENT TRACKER" />
						<div
							style={{
								fontFamily: FONT,
								fontSize: 28,
								fontWeight: 400,
								color: GREY,
								textAlign: 'center',
								marginTop: 10,
								marginBottom: 40,
							}}
						>
							June · 4 units
						</div>
						<RentRing settled />
						<div style={{marginTop: 40}}>
							<SummaryRow
								label="Paid"
								val="$1,350"
								total="/ $2,000"
								frac={0.675}
								at={0}
								initial="P"
							/>
							<SummaryRow
								label="Overdue"
								val="$650"
								total="/ $2,000"
								frac={0.325}
								hot
								at={6}
								initial="!"
							/>
							<SummaryRow
								label="Due this month"
								val="$2,000"
								total=""
								frac={1}
								at={11}
								initial="D"
							/>
						</div>
						<div
							style={{
								margin: '30px 40px 0',
								backgroundColor: GREEN,
								borderRadius: 999,
								padding: '24px 0',
								textAlign: 'center',
								fontFamily: FONT,
								fontSize: 36,
								fontWeight: 800,
								color: '#fff',
								opacity: btnOp,
							}}
						>
							Open the sheet
						</div>
					</CardShell>
				</SlideIn>
			</SlideOut>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S6
// "Every payment gets tracked and sorted automatically." (f260-351).
// NEW screen (the reference's Transactions list): the payments card
// slides in; rows appear one by one on the words; the footer fades
// in on "sorted". Split type: first half top, second half bottom —
// the vertical reflow of the reference's left/right split.
export const S6Payments: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const S = SENTENCES[5];
	const line0 = S.words.filter((w) => w.line === 0);
	const line1 = S.words.filter((w) => w.line === 1);
	const bannerS = pop(f, fps, 0);
	const footOp = interpolate(f, [46, 56], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<AbsoluteFill>
			<KineticLines
				words={line0}
				from={S.from}
				lines={[0]}
				lineSizes={[52]}
				lineLefts={[70]}
				align="left"
				top={230}
				size={52}
				dur={S.frames}
				exit
			/>
			<SlideOut duration={S.frames}>
				<SlideIn>
					<div
						style={{
							position: 'absolute',
							left: CARD_GEO.left,
							top: 480,
							width: CARD_GEO.width,
							height: 960,
							backgroundColor: CARD,
							borderRadius: 48,
							boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
							overflow: 'hidden',
						}}
					>
						<div
							style={{
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'space-between',
								margin: '36px 40px 0',
								fontFamily: FONT,
							}}
						>
							<svg width={34} height={34} viewBox="0 0 24 24" fill={INK}>
								<path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
							</svg>
							<div style={{fontSize: 32, fontWeight: 700, color: INK}}>
								Payments
							</div>
							<svg width={30} height={30} viewBox="0 0 24 24" fill={INK}>
								<path d="M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z" />
							</svg>
						</div>
						<div
							style={{
								margin: '26px 40px 10px',
								backgroundColor: BANNER_BG,
								borderRadius: 20,
								padding: '20px 26px',
								display: 'flex',
								alignItems: 'center',
								gap: 18,
								transform: `scale(${interpolate(bannerS, [0, 1], [0.85, 1])})`,
								fontFamily: FONT,
							}}
						>
							<div
								style={{
									width: 56,
									height: 56,
									borderRadius: '50%',
									backgroundColor: '#fff',
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
									flexShrink: 0,
								}}
							>
								<svg width={34} height={34} viewBox="0 0 24 24" fill="none">
									<path
										d="M4 12.5 L9.5 18 L20 6.5"
										stroke={GREEN}
										strokeWidth={3.5}
										strokeLinecap="round"
										strokeLinejoin="round"
									/>
								</svg>
							</div>
							<div>
								<div style={{fontSize: 36, fontWeight: 700, color: INK}}>
									Auto-sorted
								</div>
								<div style={{fontSize: 28, fontWeight: 400, color: GREY}}>
									All payments tracked
								</div>
							</div>
						</div>
						<PayRow
							name="Rahman"
							chip="PAID"
							chipBg="#E3F2E6"
							chipColor={GREEN}
							date="Jun 1"
							amt="$450"
							status="PAID"
							at={10}
							tileBg="#E3F2E6"
							tileColor={GREEN}
							initial="R"
						/>
						<PayRow
							name="Karim"
							chip="PAID"
							chipBg="#E3F2E6"
							chipColor={GREEN}
							date="Jun 2"
							amt="$450"
							status="PAID"
							at={19}
							tileBg="#EDE7F6"
							tileColor="#7E57C2"
							initial="K"
						/>
						<PayRow
							name="Hossain"
							chip="PAID"
							chipBg="#E3F2E6"
							chipColor={GREEN}
							date="Jun 3"
							amt="$450"
							status="PAID"
							at={26}
							tileBg="#FFF3E0"
							tileColor="#EF8A1A"
							initial="H"
						/>
						<PayRow
							name="Ahmed"
							chip="OVERDUE"
							chipBg="rgba(214,69,69,0.12)"
							chipColor={RED}
							date="Jun 5"
							amt="$650"
							status="OVERDUE"
							hot
							at={39}
							tileBg="rgba(214,69,69,0.12)"
							tileColor={RED}
							initial="A"
						/>
						<div
							style={{
								margin: '26px 40px 0',
								textAlign: 'center',
								fontFamily: FONT,
								fontSize: 30,
								fontWeight: 400,
								color: GREY,
								opacity: footOp,
							}}
						>
							Payments sorted automatically
						</div>
					</div>
				</SlideIn>
			</SlideOut>
			<KineticLines
				words={line1}
				from={S.from}
				lines={[1]}
				lineSizes={[52]}
				lineLefts={[70]}
				align="left"
				top={1560}
				size={52}
				dur={S.frames}
				exit
			/>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S7
// "So you always know who paid and what's left." (f351-437). The
// product is GONE — back to pure kinetic type, like the reference's
// last type-only beat (the phone slides out). "PAID" in caps. The
// first line fades in at ~0.55 opacity and firms up (ref f13 -> f14).
export const S7Know: React.FC = () => {
	const S = SENTENCES[6];
	return (
		<AbsoluteFill>
			<KineticLines
				words={S.words}
				from={S.from}
				lines={[0, 1]}
				top={888}
				size={64}
				dur={S.frames}
				exit
				fadeIn
			/>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S8
// End card (f437-510, 2.43 s): ONE lockup row — leaf tile + "$24
// once" — like the reference's wallet icon + "Budget" lockup, with
// the giant ghost "Rent Tracker" behind. "Twenty-four dollars. Once."
// is SPOKEN OVER the card: "$24" slams at local 0, "once" slides in
// at local 27 (voice onsets 14.58 s / 15.48 s).
export const S8EndCard: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const S = SENTENCES[7];
	const logoS = pop(f, fps, 0);
	const ghostOp = interpolate(f, [0, 12], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const onceOp = interpolate(f, [27, 33], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const onceX = interpolate(f, [27, 33], [24, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const priceS = slam(f, fps, 0);
	return (
		<AbsoluteFill>
			<div style={{opacity: ghostOp}}>
				<Ghost txt={S.ghost!} size={150} top={890} dur={S.frames} exitAt={999} />
			</div>
			<div
				style={{
					position: 'absolute',
					top: 900,
					left: 0,
					width: '100%',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					gap: 20,
				}}
			>
				<div
					style={{
						transform: `scale(${interpolate(logoS, [0, 1], [0.85, 1])})`,
						flexShrink: 0,
					}}
				>
					<LeafMark size={130} />
				</div>
				<span
					style={{
						fontFamily: FONT,
						fontSize: 84,
						fontWeight: 800,
						color: '#fff',
						lineHeight: 1,
						whiteSpace: 'nowrap',
						transform: `scale(${interpolate(priceS, [0, 1], [1.25, 1])}) translateY(${interpolate(priceS, [0, 1], [60, 0])}px)`,
					}}
				>
					$24
				</span>
				<span
					style={{
						fontFamily: FONT,
						fontSize: 64,
						fontWeight: 700,
						color: '#fff',
						lineHeight: 1,
						whiteSpace: 'nowrap',
						opacity: onceOp,
						transform: `translateX(${onceX}px)`,
					}}
				>
					once
				</span>
			</div>
		</AbsoluteFill>
	);
};
