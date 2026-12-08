// V19 — EXACT-COPY REBUILD from MEASURED data.
// (reference: https://www.youtube.com/watch?v=LYg6PAtHpx0).
// What changed vs V18 (all from v19/motion/handoff-spec.md, measured):
// - THREE hard cuts, not slides: phone teleports at f222 (S5) and f259
//   (S6, + content swap) and vanishes in ONE frame at f361 (S7).
// - Phone entry is a 1-frame opacity POP + 46-frame ease-out RISE
//   (measured progress keyframes), NOT a slide-in from the right.
// - Type size varies by beat: hook 44 px, "Just open" 97/59 px,
//   wordmark 93 px, end card "$24" 128 px — never one uniform size.
// - Weight 600 (regular) / 700 (caps), NOT 700/800. NO scale on text
//   (the spec: words never grow/shrink — only slide/fade/rotate).
//   V18's slam (scale 1.3) is gone.
// - Word entry (measured §5.1): opacity + translateY +14->0 +
//   translateX +10->0 + rotate -12deg->0 over 6 frames. Old line exits
//   with an opacity fade over 7 frames, NO slide (V18 slid it right).
// - Ring: digits type in (~1 char / 2.5 f) and the arc sweeps a fast
//   ease-out fitted to ref frame_07 (~200 deg with "$1,2" showing) —
//   the spec's discrete tick frames conflict with that frame, so the
//   arc uses (1-(1-t)^8) and the digits type in behind it.
// - Card contents scaled by card width (x2.06 vs the ref phone):
//   header 56 px, ring O560, count 110 px, rows 52-56 px — V18's
//   contents were sized as if the card were half its width, which is
//   why the card read as sparse.
// - Logo tile: 118 px (beat 3) and 175 px (end card, 1.5x) — V18
//   used one 130 px tile for both.
// - Ghosts: measured alphas (0.044 / 0.024 / 0.031) and sizes
//   ("$1,350" 300 px, "?" 320 px, "Rent Tracker" 150 px).
// - Swoosh: measured per-second presence + orbital drift, 3 px stroke.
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
import {
	GHOSTS,
	MOTION,
	RING,
	RISE_KEYS,
	SENTENCES,
	SWOOSH_PRESENCE,
} from '../config';

const FONT = '"Montserrat", sans-serif';
// V19 palette — sampled from the reference (handoff-spec §6.4).
const FIELD = '#4EA860'; // ref field green
const CARD = '#FFFFFF'; // phone surface (pure white, not cream)
const CARD_WARM = '#F5EFEA'; // phone interior warm off-white
const INK = '#1A1A1A'; // card ink (headers, counts, names)
const GREY = '#8A8A8A'; // card grey (totals, dates, subtitles)
const TRACK = '#EDEDED'; // bar track / hairline
const GREEN = '#4EA860'; // in-card green = field green
const RING_GREEN = '#5DBC86'; // ring arc (measured mean)
const RED = '#D64545'; // overdue / amounts
const CREAM = '#FDFBF6'; // leaf tile only
const BANNER_BG = '#D9F0DD'; // auto-sorted pill

const ENTER_EASE = Easing.bezier(0.22, 1, 0.36, 1); // measured §5.1
const ROW_OP_EASE = Easing.bezier(0.093, 0.371, 0.206, 0.5); // measured §3
const ROW_TR_EASE = Easing.bezier(0.208, 0.584, 0.73, 0.5); // measured §3
const SCROLL_EASE = Easing.bezier(0.302, 0.767, 0.706, 0.923); // measured §3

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

// Giant translucent background glyphs — GLOBAL (they outlive their
// sentence: "$1,350" holds into beat 2, "?" into beat 3). Measured
// alphas: 0.044 / 0.024 / 0.031 — barely there, tone on tone.
export const Ghosts: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<>
			{GHOSTS.map((g, i) => {
				const fadeIn = interpolate(f, [g.inAt, g.inEnd], [0, 1], {
					extrapolateLeft: 'clamp',
					extrapolateRight: 'clamp',
				});
				// A ghost with outAt == outEnd (9999) never fades out —
				// Remotion's interpolate rejects a zero-width range, so
				// skip the fade entirely instead of passing [9999, 9999].
				const fadeOut =
					g.outEnd > g.outAt
						? interpolate(f, [g.outAt, g.outEnd], [1, 0], {
								extrapolateLeft: 'clamp',
								extrapolateRight: 'clamp',
							})
						: 1;
				const op = fadeIn * fadeOut;
				if (op <= 0) return null;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							top: g.top,
							left: 0,
							width: '100%',
							textAlign: 'center',
							fontFamily: FONT,
							fontSize: g.size,
							fontWeight: 700,
							color: `rgba(255,255,255,${g.alpha})`,
							whiteSpace: 'nowrap',
							opacity: op,
							lineHeight: 1,
						}}
					>
						{g.txt}
					</div>
				);
			})}
		</>
	);
};

// The white swoosh arc — GLOBAL. Measured: thin (2-3 px) white arc,
// near-full opacity, drifting on a roughly circular path around the
// frame centre (~200 deg/s, reversing at beat boundaries), fading out
// entirely during beats 2, 6-scroll and the end card (presence table
// in config). Reproduce the drift + presence; the exact arc geometry
// could not be measured (handoff-spec §8).
const BEAT_BOUNDS = [0, 31, 87, 148, 217, 258, 361, 447, 510];
const swooshOpacity = (f: number): number => {
	const s = Math.min(16, Math.floor(f / 30));
	const cur = SWOOSH_PRESENCE[s][1] / 30;
	const nxt =
		s < 16 ? SWOOSH_PRESENCE[s + 1][1] / 30 : 0;
	// 8-frame crossfade straddling each second boundary.
	const intoNext = interpolate(f, [s * 30 + 22, s * 30 + 30], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (cur + (nxt - cur) * intoNext) * 0.9;
};
const swooshAngle = (f: number): number => {
	// ~200 deg/s = 6.67 deg/frame, direction alternates per beat.
	let angle = -30;
	let dir = 1;
	for (let i = 0; i < BEAT_BOUNDS.length - 1; i++) {
		const a = BEAT_BOUNDS[i];
		const b = BEAT_BOUNDS[i + 1];
		if (f <= a) break;
		angle += dir * 6.67 * (Math.min(f, b) - a);
		dir = -dir;
	}
	return angle;
};
export const Swoosh: React.FC = () => {
	const f = useCurrentFrame();
	const op = swooshOpacity(f);
	if (op <= 0.01) return null;
	const ang = (swooshAngle(f) * Math.PI) / 180;
	const cx = 540 + 420 * Math.cos(ang);
	const cy = 960 + 420 * Math.sin(ang);
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
			<div
				style={{
					position: 'absolute',
					left: cx - 250,
					top: cy - 80,
					width: 500,
					height: 160,
					transform: `rotate(${swooshAngle(f)}deg)`,
					opacity: op,
				}}
			>
				<svg width={500} height={160} viewBox="0 0 500 160">
					<path
						d="M 10 120 Q 250 10 490 110"
						fill="none"
						stroke="#ffffff"
						strokeWidth={3}
						strokeLinecap="round"
					/>
				</svg>
			</div>
		</div>
	);
};

// Kinetic headline — words arrive ON their voice word, one by one.
// Measured entry (§5.1): opacity 0->1 + translateY +14->0 +
// translateX +10->0 + rotate -12deg->0 over 6 frames. NO scale (the
// spec: words never grow/shrink). Upcoming words are NOT rendered, so
// the line re-centres as words append (the reference reflows; V18
// pre-laid the full line invisibly, which froze it). Old line exits
// with an opacity fade over 7 frames, NO slide (V18 slid it right).
const KineticLines: React.FC<{
	words: {t: string; at: number; line: number; caps?: boolean}[];
	from: number;
	lines: number[];
	lineSizes?: number[];
	lineLefts?: number[];
	align?: 'center' | 'left' | 'right';
	top: number;
	size: number;
	dur: number;
	exitAt?: number; // local frame where the 7-frame fade-out starts
	lineFade?: boolean; // each line fades 0->1 over its first 7 frames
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
	exitAt,
	lineFade,
}) => {
	const f = useCurrentFrame();
	const exitOp =
		exitAt === undefined
			? 1
			: interpolate(f, [exitAt, exitAt + 7], [1, 0], {
					extrapolateLeft: 'clamp',
					extrapolateRight: 'clamp',
				});
	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: align === 'right' ? undefined : 60,
				right: align === 'right' ? 60 : undefined,
				width: align === 'right' ? undefined : 960,
				fontFamily: FONT,
				fontWeight: 600,
				color: '#fff',
				lineHeight: 1.12,
				opacity: exitOp,
			}}
		>
			{lines.map((ln, li) => {
				const lineWords = words.filter((w) => w.line === ln);
				const firstAt = Math.min(...lineWords.map((w) => w.at - from));
				const lineOp = !lineFade
					? 1
					: interpolate(f, [firstAt, firstAt + 7], [0, 1], {
							extrapolateLeft: 'clamp',
							extrapolateRight: 'clamp',
						});
				return (
					<div
						key={ln}
						style={{
							display: 'block',
							textAlign: align,
							fontSize: lineSizes?.[li] ?? size,
							marginLeft: align === 'left' ? (lineLefts?.[li] ?? 10) : 0,
							opacity: lineOp,
						}}
					>
						{lineWords.map((w, i) => {
							const local = w.at - from;
							if (f < local) return null; // not arrived yet: no space taken
							const p = interpolate(f, [local, local + 6], [0, 1], {
								extrapolateLeft: 'clamp',
								extrapolateRight: 'clamp',
								easing: ENTER_EASE,
							});
							return (
								<React.Fragment key={i}>
									<span
										style={{
											display: 'inline-block',
											fontWeight: w.caps ? 700 : 600,
											opacity: p,
											transform: `translateY(${interpolate(p, [0, 1], [14, 0])}px) translateX(${interpolate(p, [0, 1], [10, 0])}px) rotate(${interpolate(p, [0, 1], [-12, 0])}deg)`,
										}}
									>
										{w.t}
									</span>{' '}
								</React.Fragment>
							);
						})}
					</div>
				);
			})}
		</div>
	);
};

// Type-in wordmark (the reference's "Budget" types in letter by
// letter, 1 letter / 2 frames). Used for the logo lockups only.
// Chars that have not arrived yet are NOT rendered at all (not even
// as invisible spans): the flex group re-centres as the wordmark
// grows, so the icon slides left while it types — exactly like the
// reference. (V19 first render: invisible spans held the space, so
// the tile started offset-left and the end-card lockup sat left of
// centre until "once" arrived.)
const TypeIn: React.FC<{
	text: string;
	from: number; // absolute film frame typing starts
	size: number;
}> = ({text, from, size}) => {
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
			{text.split('').map((ch, ci) => {
				const at = from + ci * 2;
				if (f < at) return null; // not arrived yet: no space taken
				return <span key={ci}>{ch}</span>;
			})}
		</span>
	);
};

// ---------------------------------------------------------------- card
// The white product card (the reference's white phone). Geometry is
// set per beat — the card TELEPORTS between beats (measured cuts),
// so each scene positions it absolutely.
const CardShell: React.FC<{
	top: number;
	left?: number;
	width?: number;
	height: number;
	children: React.ReactNode;
}> = ({top, left = 90, width = 900, height, children}) => (
	<div
		style={{
			position: 'absolute',
			left,
			top,
			width,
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
// title centred in DARK ink, bell right. Sizes scaled by card width
// (x2.06 vs the ref phone): title 56 px.
const CardHeader: React.FC<{title: string}> = ({title}) => (
	<div
		style={{
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'space-between',
			margin: '40px 44px 0',
			fontFamily: FONT,
		}}
	>
		<div style={{display: 'flex', flexDirection: 'column', gap: 9}}>
			{[0, 1, 2].map((i) => (
				<div
					key={i}
					style={{width: 52, height: 8, borderRadius: 4, backgroundColor: INK}}
				/>
			))}
		</div>
		<div
			style={{
				fontSize: 56,
				fontWeight: 700,
				color: INK,
				letterSpacing: '0.06em',
			}}
		>
			{title}
		</div>
		<svg width={56} height={56} viewBox="0 0 24 24" fill={INK}>
			<path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
		</svg>
	</div>
);

// Rent ring (the reference's budget ring): thick green arc, count in
// DARK ink inside, NO track circle. Ø 560 (ref ring ~300 px in a
// 437 px phone = 69% of phone width; our 900 px card -> ~560 px).
// Digits TYPE IN ~1 char / 2.5 frames from the pop; the arc sweeps a
// fast ease-out fitted to ref frame_07 (~200 deg with "$1,2" showing):
// sweep = 243 * (1 - (1-t)^8), t over the 46-frame rise window.
// Final sweep = 1350/2000 * 360 = 243 deg.
const RentRing: React.FC<{popFrame: number; labelAt: number}> = ({
	popFrame,
	labelAt,
}) => {
	const f = useCurrentFrame();
	const t = interpolate(f, [popFrame, popFrame + RING.frames], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const sweep = 243 * (1 - Math.pow(1 - t, 8));
	const full = '$1,350';
	const shown = Math.min(
		full.length,
		Math.floor((f - popFrame - 2) / 2.25) + 1,
	);
	const digits = f < popFrame + 2 ? '' : full.slice(0, Math.max(0, shown));
	const R = 280;
	const C = 2 * Math.PI * R;
	const labelOp = interpolate(f, [labelAt, labelAt + 5], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<div style={{position: 'relative', width: 560, margin: '0 auto'}}>
			<div style={{position: 'relative', width: 560, height: 560}}>
				<svg width={560} height={560} viewBox="0 0 560 560">
					<circle
						cx={280}
						cy={280}
						r={R}
						fill="none"
						stroke={RING_GREEN}
						strokeWidth={34}
						strokeLinecap="round"
						strokeDasharray={C}
						strokeDashoffset={C * (1 - sweep / 360)}
						transform="rotate(-90 280 280)"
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
							fontSize: 110,
							fontWeight: 700,
							color: INK,
							lineHeight: 1,
							fontVariantNumeric: 'tabular-nums',
							whiteSpace: 'nowrap',
						}}
					>
						{digits}
					</div>
				</div>
			</div>
			<div
				style={{
					textAlign: 'center',
					fontFamily: FONT,
					marginTop: 16,
					opacity: labelOp,
				}}
			>
				<div style={{fontSize: 54, fontWeight: 700, color: GREY}}>
					/ ${RING.of.toLocaleString('en-US')}
				</div>
				<div style={{fontSize: 54, fontWeight: 700, color: GREEN, marginTop: 4}}>
					left
				</div>
			</div>
		</div>
	);
};

// Fade + rise entrance (the reference's rows fade in gently — no
// scale-pop). Measured: opacity 167 ms cubic-bezier(0.093, 0.371,
// 0.206, 0.5), translateY +10->0 167 ms cubic-bezier(0.208, 0.584,
// 0.73, 0.5). 167 ms = 5 frames at 30 fps.
const FadeRise: React.FC<{at: number; children: React.ReactNode}> = ({
	at,
	children,
}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	const op = interpolate(f, [at, at + 5], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: ROW_OP_EASE,
	});
	const y = interpolate(f, [at, at + 5], [10, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: ROW_TR_EASE,
	});
	return (
		<div style={{opacity: op, transform: `translateY(${y}px)`}}>
			{children}
		</div>
	);
};

// One summary row inside the dashboard card (the reference's category
// rows: pastel icon tile + label + amount/total + chevron + bar +
// hairline divider). Sizes scaled by card width (x2.06): tile 100 px,
// label/amount 56 px.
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
			<div style={{margin: '0 44px 10px'}}>
				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						gap: 24,
						fontFamily: FONT,
					}}
				>
					<div
						style={{
							width: 100,
							height: 100,
							borderRadius: 24,
							backgroundColor: hot ? 'rgba(214,69,69,0.12)' : '#E3F2E6',
							color: hot ? RED : GREEN,
							fontSize: 52,
							fontWeight: 700,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							flexShrink: 0,
						}}
					>
						{initial}
					</div>
					<div style={{flex: 1, fontSize: 56, fontWeight: 400, color: INK}}>
						{label}
					</div>
					<div style={{fontSize: 56, fontWeight: 700, color: INK}}>
						{val}
						<span style={{fontWeight: 400, color: GREY}}> {total}</span>
					</div>
					<div style={{fontSize: 48, fontWeight: 400, color: GREY}}>›</div>
				</div>
				<div
					style={{
						height: 14,
						borderRadius: 7,
						backgroundColor: TRACK,
						overflow: 'hidden',
						margin: '18px 0 0 124px',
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
					style={{height: 1, backgroundColor: '#F0F0F0', margin: '22px 0 0 124px'}}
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
					gap: 24,
					margin: '0 44px',
					padding: '27px 0',
					borderBottom: '1px solid #F0F0F0',
					fontFamily: FONT,
				}}
			>
				<div
					style={{
						width: 96,
						height: 96,
						borderRadius: 24,
						backgroundColor: tileBg,
						color: tileColor,
						fontSize: 52,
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
					<div style={{fontSize: 52, fontWeight: 700, color: INK}}>{name}</div>
					<div
						style={{
							display: 'flex',
							alignItems: 'center',
							gap: 14,
							marginTop: 8,
						}}
					>
						<span
							style={{
								fontSize: 26,
								fontWeight: 700,
								color: chipColor,
								backgroundColor: chipBg,
								borderRadius: 999,
								padding: '5px 16px',
							}}
						>
							{chip}
						</span>
						<span style={{fontSize: 28, fontWeight: 400, color: GREY}}>{date}</span>
					</div>
				</div>
				<div style={{textAlign: 'right'}}>
					<div
						style={{
							fontSize: 52,
							fontWeight: 700,
							color: hot ? RED : INK,
							fontVariantNumeric: 'tabular-nums',
						}}
					>
						{amt}
					</div>
					<div
						style={{
							fontSize: 28,
							fontWeight: 800,
							color: hot ? RED : GREEN,
							letterSpacing: '0.04em',
							marginTop: 6,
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
// "Rent's late again," (f0-31). Hook: kinetic type only, ghost
// "$1,350" behind (global), swoosh sweeping. No product yet —
// exactly like the reference's first 3 seconds (pure kinetic type
// on green). Type 44 px weight 600 (ref beat 1 ≈ 50 px at 720p).
export const S1Hook: React.FC = () => {
	const S = SENTENCES[0];
	return (
		<AbsoluteFill>
			<KineticLines
				words={S.words}
				from={S.from}
				lines={[0]}
				top={900}
				size={44}
				dur={S.frames}
				exitAt={S.frames}
			/>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S2
// "so who paid, and who didn't?" (f31-87). Same field, ghost "?"
// behind (global). Two lines, centred, 44 px. The old line fades
// out (7 f, opacity only) while the question builds.
export const S2Question: React.FC = () => {
	const S = SENTENCES[1];
	return (
		<AbsoluteFill>
			<KineticLines
				words={S.words}
				from={S.from}
				lines={[0, 1]}
				top={868}
				size={44}
				dur={S.frames}
				exitAt={S.frames}
			/>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S3
// "Meet Rent Tracker." (f87-148). Product reveal: ONE lockup row —
// leaf tile + wordmark typing in, centred — like the reference's
// wallet icon + "Budget" typing in. Icon pops at local 0 (1-frame
// opacity pop + scale 1.12->1.0 over 10 f); wordmark starts typing
// at local 17 (17-frame lead, measured) and the group re-centres
// as it grows (the icon slides left by reflow, like the ref).
// Tile 118 px (ref icon ~140x87 px at 720p); wordmark 93 px
// (ref ~110 px at 720p).
export const S3Reveal: React.FC = () => {
	const f = useCurrentFrame();
	const S = SENTENCES[2];
	const iconScale = interpolate(f, [0, 10], [1.12, 1.0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<AbsoluteFill>
			<div
				style={{
					position: 'absolute',
					top: 880,
					left: 0,
					width: '100%',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					gap: 24,
				}}
			>
				<div
					style={{
						transform: `scale(${iconScale})`,
						flexShrink: 0,
					}}
				>
					<LeafMark size={118} />
				</div>
				<TypeIn text="Rent Tracker" from={MOTION.wordmarkStartAt - S.from} size={93} />
			</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S4
// "Just open one sheet." (f148-217). Headline top-left (line 1
// indented right, like the ref's "Just set / your budget"); the card
// POPS in at local 1 (1-frame opacity pop — NOT a slide) and RISES
// 520 px over 46 frames on the measured progress keyframes, then
// drifts left ~0.8 px/frame. Ring counts $0 -> $1,350 with the arc
// fitted to ref frame_07. Card bottom sits exactly on the frame
// bottom (1450 tall from top 470), like the ref phone.
// riseProgress takes an ABSOLUTE film frame (the RISE_KEYS are
// indexed from the pop frame, 149). Callers must pass f + S.from.
const riseProgress = (filmFrame: number): number => {
	const i = Math.max(0, Math.min(45, filmFrame - MOTION.phonePopAt));
	return RISE_KEYS[i];
};
export const S4Sheet: React.FC = () => {
	const f = useCurrentFrame();
	const S = SENTENCES[3];
	const filmF = f + S.from;
	const pop = filmF >= MOTION.phonePopAt ? 1 : 0;
	const riseY = (1 - riseProgress(filmF)) * MOTION.phoneRisePx;
	const driftX = -0.8 * Math.max(0, filmF - MOTION.phonePopAt);
	return (
		<AbsoluteFill>
			<KineticLines
				words={S.words}
				from={S.from}
				lines={[0, 1]}
				lineSizes={[97, 59]}
				lineLefts={[10, 130]}
				align="left"
				top={170}
				size={97}
				dur={S.frames}
			/>
			<div
				style={{
					opacity: pop,
					transform: `translateY(${riseY}px) translateX(${driftX}px)`,
				}}
			>
				<CardShell top={470} height={1450}>
					<CardHeader title="RENT TRACKER" />
					<div style={{marginTop: 60}}>
						<RentRing
							popFrame={MOTION.phonePopAt - S.from}
							labelAt={183 - S.from}
						/>
					</div>
				</CardShell>
			</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S5
// "It does the rest." (f217-258). THE CUT (f222, local 5): the card
// TELEPORTS from the bottom to the top and the type TELEPORTS from
// the top to the bottom — the vertical reflow of the reference's
// side-swap (phone right->left, type left->right, 464 px in 1 frame).
// Card (top 120): NO header — the ring is shifted up so only its
// lower arc shows and the count stays hidden above the card top,
// exactly like ref frame_09 (partial ring + "/ $2,000 left" + rows).
// Rows build on the words (compressed stagger: our beat is 41 f,
// the ref's is 54 f); the "Open the sheet" button fades in during
// the pause. Type is RIGHT-aligned at the bottom (the ref's "AND IT"
// is right-aligned in its column).
export const S5Rest: React.FC = () => {
	const f = useCurrentFrame();
	const S = SENTENCES[4];
	// Rows build on the words (ref stagger 11-14 f; ours compressed
	// to 8 f because our beat is 41 f, not 54 f — and they start at
	// local 10, not 15, so the card is dense by mid-beat like the ref).
	const btnOp = interpolate(f, [30, 38], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const btnY = interpolate(f, [30, 38], [16, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const driftX = -2 * Math.max(0, f + S.from - MOTION.phoneCutLeftAt);
	return (
		<AbsoluteFill>
			<KineticLines
				words={S.words}
				from={S.from}
				lines={[0, 1]}
				lineSizes={[97, 63]}
				align="right"
				top={1330}
				size={97}
				dur={S.frames}
			/>
			<div style={{transform: `translateX(${driftX}px)`}}>
				<CardShell top={120} height={1080}>
					{/* Ring shifted up: centre sits above the card top, so
					    only the lower arc shows and the count stays hidden;
					    "/ $2,000 left" sits just below the top edge. */}
					<div style={{marginTop: -420}}>
						<RentRing popFrame={-999} labelAt={-999} />
					</div>
					<div style={{marginTop: 56}}>
						<SummaryRow
							label="Paid"
							val="$1,350"
							total="/ $2,000"
							frac={0.675}
							at={10}
							initial="P"
						/>
						<SummaryRow
							label="Overdue"
							val="$650"
							total="/ $2,000"
							frac={0.325}
							hot
							at={18}
							initial="!"
						/>
						<SummaryRow
							label="Due this month"
							val="$2,000"
							total=""
							frac={1}
							at={26}
							initial="D"
						/>
					</div>
					<div
						style={{
							margin: '36px 44px 0',
							backgroundColor: GREEN,
							borderRadius: 999,
							padding: '26px 0',
							textAlign: 'center',
							fontFamily: FONT,
							fontSize: 54,
							fontWeight: 800,
							color: '#fff',
							opacity: btnOp,
							transform: `translateY(${btnY}px)`,
						}}
					>
						Open the sheet
					</div>
				</CardShell>
			</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S6
// "Every payment gets tracked and sorted automatically." (f258-361).
// THE SWAP (f259, local 1): the card TELEPORTS down (top 120 -> 480)
// and its content swaps to the payments list — the ref's phone cuts
// right (x 99 -> 503) with a Budget -> Transactions swap. Type line 0
// top, line 1 bottom (the vertical reflow of the ref's left/right
// split). Rows appear one by one on the measured stagger; the list
// scrolls in two measured phases (fast -70 px, slow to -156 px);
// the footer fades in as the scroll settles. The card VANISHES in
// one frame at f361 (S7 onset) — no fade, no slide out.
// Scroll phases in LOCAL frames (S6 starts at film f258):
// fast f298-305 -> local 40-47 (0 -> -70 px, linear),
// gap f306-312 -> local 47-54 (-70 -> -90 px),
// slow f313-351 -> local 54-93 (-90 -> -156 px, measured bezier).
const scrollY = (f: number): number => {
	if (f < 40) return 0;
	if (f <= 47) return interpolate(f, [40, 47], [0, -70]);
	if (f <= 54) return interpolate(f, [47, 54], [-70, -90]);
	return interpolate(f, [54, 93], [-90, -156], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: SCROLL_EASE,
	});
};
export const S6Payments: React.FC = () => {
	const f = useCurrentFrame();
	const S = SENTENCES[5];
	const line0 = S.words.filter((w) => w.line === 0);
	const line1 = S.words.filter((w) => w.line === 1);
	const footOp = interpolate(f, [55, 60], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const driftX = -0.73 * Math.max(0, f + S.from - MOTION.phoneSwapAt);
	return (
		<AbsoluteFill>
			<KineticLines
				words={line0}
				from={S.from}
				lines={[0]}
				lineSizes={[44]}
				lineLefts={[10]}
				align="left"
				top={230}
				size={44}
				dur={S.frames}
			/>
			<div style={{transform: `translateX(${driftX}px)`}}>
				<div
					style={{
						position: 'absolute',
						left: 90,
						top: 480,
						width: 900,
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
							margin: '40px 44px 0',
							fontFamily: FONT,
						}}
					>
						<svg width={56} height={56} viewBox="0 0 24 24" fill={INK}>
							<path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
						</svg>
						<div style={{fontSize: 56, fontWeight: 700, color: INK}}>
							Payments
						</div>
						<svg width={56} height={56} viewBox="0 0 24 24" fill={INK}>
							<path d="M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z" />
						</svg>
					</div>
					<div
						style={{
							margin: '30px 44px 0',
							backgroundColor: BANNER_BG,
							borderRadius: 24,
							padding: '24px 28px',
							display: 'flex',
							alignItems: 'center',
							gap: 22,
							fontFamily: FONT,
						}}
					>
						<div
							style={{
								width: 72,
								height: 72,
								borderRadius: '50%',
								backgroundColor: '#fff',
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								flexShrink: 0,
							}}
						>
							<svg width={44} height={44} viewBox="0 0 24 24" fill="none">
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
							<div style={{fontSize: 52, fontWeight: 700, color: INK}}>
								Auto-sorted
							</div>
							<div style={{fontSize: 38, fontWeight: 400, color: GREY}}>
								All payments tracked
							</div>
						</div>
					</div>
					<div
						style={{
							height: 640,
							overflow: 'hidden',
							marginTop: 10,
						}}
					>
						<div style={{transform: `translateY(${scrollY(f)}px)`}}>
							<PayRow
								name="Rahman"
								chip="PAID"
								chipBg="#E3F2E6"
								chipColor={GREEN}
								date="Jun 1"
								amt="$450"
								status="PAID"
								at={1}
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
								at={15}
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
								at={27}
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
							<PayRow
								name="Sakib"
								chip="PAID"
								chipBg="#E3F2E6"
								chipColor={GREEN}
								date="Jun 6"
								amt="$450"
								status="PAID"
								at={49}
								tileBg="#E0F2F1"
								tileColor="#00897B"
								initial="S"
							/>
							<div
								style={{
									margin: '26px 44px 0',
									textAlign: 'center',
									fontFamily: FONT,
									fontSize: 40,
									fontWeight: 400,
									color: GREY,
									opacity: footOp,
								}}
							>
								Payments sorted automatically
							</div>
						</div>
					</div>
				</div>
			</div>
			<KineticLines
				words={line1}
				from={S.from}
				lines={[1]}
				lineSizes={[44]}
				lineLefts={[10]}
				align="left"
				top={1560}
				size={44}
				dur={S.frames}
			/>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S7
// "So you always know who paid and what's left." (f361-447). The
// product is GONE (cut at f361) — back to pure kinetic type, like
// the reference's last type-only beat. "PAID" in caps. Each line
// fades in over its first 7 frames (ref f371-378 / f405-414) while
// its words arrive on the voice. Old text fades out over the last
// 6 frames as the end card starts.
export const S7Know: React.FC = () => {
	const S = SENTENCES[6];
	return (
		<AbsoluteFill>
			<KineticLines
				words={S.words}
				from={S.from}
				lines={[0, 1]}
				top={880}
				size={44}
				dur={S.frames}
				exitAt={S.frames - 6}
				lineFade
			/>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S8
// End card (f447-510, 2.1 s): ONE lockup row — leaf tile + "$24
// once" — like the reference's wallet icon + "Budget" lockup, with
// the giant ghost "Rent Tracker" behind (global, alpha 0.031).
// Icon pops at local 3 (1.5x the beat-3 icon: 175 px vs 118 px,
// measured). "$24" TYPES IN letter by letter from local 0 (like the
// ref's wordmark type-in, NOT a slam); "once" slides in at local 38
// (voice onset 16.16 s). "Twenty-four dollars. Once." is SPOKEN
// OVER the card, then a silent hold to f510.
export const S8EndCard: React.FC = () => {
	const f = useCurrentFrame();
	const S = SENTENCES[7];
	const iconScale = interpolate(f, [3, 13], [1.12, 1.0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const onceOp = interpolate(f, [38, 44], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const onceX = interpolate(f, [38, 44], [24, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<AbsoluteFill>
			<div
				style={{
					position: 'absolute',
					top: 850,
					left: 0,
					width: '100%',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					gap: 24,
				}}
			>
				<div
					style={{
						transform: `scale(${iconScale})`,
						flexShrink: 0,
						opacity: f >= 3 ? 1 : 0,
					}}
				>
					<LeafMark size={175} />
				</div>
				<TypeIn text="$24" from={0} size={128} />
				{/* "once" is not rendered at all until its voice onset
				    (local 38): otherwise its invisible span holds space
				    and the lockup sits left of centre until it arrives. */}
				{f >= 38 && (
					<span
						style={{
							fontFamily: FONT,
							fontSize: 88,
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
				)}
			</div>
		</AbsoluteFill>
	);
};
