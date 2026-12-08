// V17 — scenes built as an EXACT STRUCTURAL COPY of the Budgeting
// App Demo Ad (reference-beatmap.md). The reference's grammar, in
// vertical 1080x1920:
//
// - One continuous shot: the green field + the swoosh never cut
//   (Main.tsx renders them globally). Only the type and the product
//   slide. A sentence's visual runs to the NEXT sentence's start.
// - NO separate karaoke caption — the kinetic headline IS the full
//   sentence (words arrive ON their word, slight tilt on entry, like
//   the reference's flying words). Key words in ALL CAPS.
// - Giant translucent ghost glyphs behind the type ("$1,350", "?",
//   "Rent Tracker"), like the reference's ghost "500" / "?" / "Budget".
// - Product = OUR landlord dashboard, drawn as a cream card: the rent
//   ring counts $0 -> $1,350 during beat 4 (like the reference's
//   budget ring), rows build in beat 5, the payments list builds row
//   by row in beat 6 (like the reference's Transactions list).
// - NO Bug, NO grain, NO grade, NO vignette — the reference is clean
//   flat green. NO SFX, NO music — voice only (halal).
// All times are SCENE-LOCAL frames unless noted; word arrivals use
// absolute film frames from config.ts.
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
import {RING, SENTENCES} from '../config';
import {THEME} from '../theme';

const FONT = THEME.font;
const GREEN = THEME.accent; // #256B42 — the field (ref: #4EA860)
const CREAM = THEME.cream;

// ---------------------------------------------------------------- field
// Flat green field (the reference's field is flat — no gradient, no
// dots, no glow). Rendered globally in Main.tsx, never inside a
// Sequence, so it can never cut.
export const GreenField: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: GREEN}} />
);

// The brand leaf on its cream rounded-square tile (the favicon mark).
// The leaf PNG is transparent — on the green field it is invisible
// without the cream tile behind it (that is why S3/S8 showed no logo
// in the first render).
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
			boxShadow: '0 24px 60px rgba(0,0,0,0.25)',
		}}
	>
		<Img
			src={staticFile('logo-leaf.png')}
			style={{width: size * 0.78, height: size * 0.78, objectFit: 'contain'}}
		/>
	</div>
);

// The white swoosh arc — the reference's continuous-motion motif (one
// thin white curve sweeping across the frame, a different position
// every second). A 60-degree arc of a big circle, rotating slowly
// across the whole film. Rendered globally, behind the content.
export const Swoosh: React.FC = () => {
	const f = useCurrentFrame();
	const rot = interpolate(f, [0, 510], [-50, 70], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const driftX = Math.sin(f / 90) * 60;
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
			<svg
				width={1080}
				height={1920}
				viewBox="0 0 1080 1920"
				style={{
					transform: `rotate(${rot}deg)`,
					transformOrigin: '540px 960px',
				}}
			>
				<circle
					cx={540 + driftX}
					cy={960}
					r={1050}
					fill="none"
					stroke="#ffffff"
					strokeWidth={12}
					strokeDasharray="1100 5498"
					strokeLinecap="round"
					opacity={0.85}
				/>
			</svg>
		</div>
	);
};

// Giant translucent background glyph (the reference's ghost "500" /
// "?" / "Budget" — tone on tone, barely there).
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
				fontWeight: 800,
				color: 'rgba(255,255,255,0.08)',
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
const KineticLines: React.FC<{
	words: {t: string; at: number; line: number; caps?: boolean}[];
	from: number;
	lines: number[];
	top: number;
	size: number;
	dur: number;
	exit?: boolean;
}> = ({words, from, lines, top, size, dur, exit}) => {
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
	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: 60,
				width: 960,
				textAlign: 'center',
				fontFamily: FONT,
				fontSize: size,
				fontWeight: 800,
				color: '#fff',
				lineHeight: 1.12,
				opacity: exitOp,
				transform: `translateX(${exitX}px)`,
			}}
		>
			{lines.map((ln) => (
				<div key={ln} style={{display: 'block'}}>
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

// Word that slams in (single hero word). Gated — nothing before `at`.
const SlamWord: React.FC<{
	txt: string;
	at: number;
	size: number;
	color: string;
	top: number;
}> = ({txt, at, size, color, top}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (f < at) return null;
	const s = slam(f, fps, at);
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
				fontWeight: 800,
				color,
				lineHeight: 1.02,
				transform: `scale(${interpolate(s, [0, 1], [1.25, 1])}) translateY(${interpolate(s, [0, 1], [60, 0])}px)`,
				transformOrigin: 'center top',
			}}
		>
			{txt}
		</div>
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
// slides out as the next beat arrives).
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
// The cream product card (the reference's white phone). Fixed geometry
// across beats 4-5 so the join is invisible: header + ring, then rows
// pop in below the ring in beat 5.
const CARD = {left: 90, top: 760, width: 900};

const CardShell: React.FC<{children: React.ReactNode; height: number}> = ({
	children,
	height,
}) => (
	<div
		style={{
			position: 'absolute',
			left: CARD.left,
			top: CARD.top,
			width: CARD.width,
			height,
			backgroundColor: CREAM,
			borderRadius: 36,
			boxShadow: '0 30px 70px rgba(0,0,0,0.35)',
			overflow: 'hidden',
		}}
	>
		{children}
	</div>
);

// Rent ring (the reference's budget ring): green progress ring counting
// $0 -> $1,350 of $2,000 due. `settled` shows the finished ring.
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
	const R = 150;
	const C = 2 * Math.PI * R;
	const labelAt = RING.at - SENTENCES[3].from + RING.frames;
	const showLabel = settled || f >= labelAt;
	return (
		<div style={{position: 'relative', width: 340, margin: '0 auto'}}>
			<div style={{position: 'relative', width: 340, height: 340}}>
				<svg width={340} height={340} viewBox="0 0 340 340">
					<circle
						cx={170}
						cy={170}
						r={R}
						fill="none"
						stroke={THEME.line}
						strokeWidth={26}
					/>
					<circle
						cx={170}
						cy={170}
						r={R}
						fill="none"
						stroke={GREEN}
						strokeWidth={26}
						strokeLinecap="round"
						strokeDasharray={C}
						strokeDashoffset={C * (1 - p)}
						transform="rotate(-90 170 170)"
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
							fontSize: 64,
							fontWeight: 800,
							color: THEME.ink,
							lineHeight: 1,
							fontVariantNumeric: 'tabular-nums',
						}}
					>
						${count.toLocaleString('en-US')}
					</div>
				</div>
			</div>
			{/* The "/ $2,000 collected" label sits BELOW the ring now: inside
			    the circle it collided with the count and crossed the stroke. */}
			{showLabel ? (
				<div
					style={{
						textAlign: 'center',
						fontFamily: FONT,
						fontSize: 30,
						fontWeight: 700,
						color: THEME.grey,
						marginTop: 14,
					}}
				>
					/ ${RING.of.toLocaleString('en-US')} collected
				</div>
			) : (
				<div style={{height: 44}} />
			)}
		</div>
	);
};

// One summary row inside the dashboard card (the reference's category
// rows: label + amount + progress bar). Gated on `at`.
const SummaryRow: React.FC<{
	label: string;
	val: string;
	frac: number;
	hot?: boolean;
	at: number;
}> = ({label, val, frac, hot, at}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (f < at) return null;
	const s = pop(f, fps, at);
	const bar = interpolate(f, [at, at + 20], [0, frac], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<div
			style={{
				margin: '0 36px 18px',
				transform: `scale(${interpolate(s, [0, 1], [0.9, 1])})`,
			}}
		>
			<div
				style={{
					display: 'flex',
					justifyContent: 'space-between',
					fontFamily: FONT,
					marginBottom: 10,
				}}
			>
				<span style={{fontSize: 36, fontWeight: 400, color: THEME.grey}}>
					{label}
				</span>
				<span
					style={{
						fontSize: 38,
						fontWeight: 700,
						color: hot ? THEME.red : THEME.ink,
						fontVariantNumeric: 'tabular-nums',
					}}
				>
					{val}
				</span>
			</div>
			<div
				style={{
					height: 12,
					borderRadius: 6,
					backgroundColor: THEME.line,
					overflow: 'hidden',
				}}
			>
				<div
					style={{
						width: `${bar * 100}%`,
						height: '100%',
						backgroundColor: hot ? THEME.red : GREEN,
					}}
				/>
			</div>
		</div>
	);
};

// One payment row (the reference's transaction rows: icon dot + name +
// amount + status pill). Gated on `at`.
const PayRow: React.FC<{
	name: string;
	unit: string;
	amt: string;
	status: string;
	hot?: boolean;
	at: number;
}> = ({name, unit, amt, status, hot, at}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (f < at) return null;
	const s = pop(f, fps, at);
	return (
		<div
			style={{
				display: 'flex',
				alignItems: 'center',
				gap: 22,
				margin: '0 36px 16px',
				backgroundColor: '#F4F1E8',
				borderRadius: 20,
				padding: '20px 24px',
				transform: `scale(${interpolate(s, [0, 1], [0.9, 1])})`,
				fontFamily: FONT,
			}}
		>
			<div
				style={{
					width: 64,
					height: 64,
					borderRadius: '50%',
					backgroundColor: hot ? 'rgba(214,69,69,0.14)' : 'rgba(37,107,66,0.12)',
					color: hot ? THEME.red : GREEN,
					fontSize: 32,
					fontWeight: 800,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					flexShrink: 0,
				}}
			>
				{name[0]}
			</div>
			<div style={{flex: 1}}>
				<div style={{fontSize: 36, fontWeight: 700, color: THEME.ink}}>
					{name}
				</div>
				<div style={{fontSize: 28, fontWeight: 400, color: THEME.grey}}>
					{unit}
				</div>
			</div>
			<div style={{textAlign: 'right'}}>
				<div
					style={{
						fontSize: 38,
						fontWeight: 700,
						color: hot ? THEME.red : THEME.ink,
						fontVariantNumeric: 'tabular-nums',
					}}
				>
					{amt}
				</div>
				<div
					style={{
						fontSize: 26,
						fontWeight: 800,
						color: hot ? THEME.red : GREEN,
						letterSpacing: '0.04em',
					}}
				>
					{status}
				</div>
			</div>
		</div>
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
			<Ghost txt={S.ghost!} size={270} top={820} dur={S.frames} />
			<KineticLines
				words={S.words}
				from={S.from}
				lines={[0]}
				top={700}
				size={120}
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
			<Ghost txt={S.ghost!} size={700} top={620} dur={S.frames} />
			<KineticLines
				words={S.words}
				from={S.from}
				lines={[0, 1]}
				top={700}
				size={120}
				dur={S.frames}
				exit
			/>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S3
// "Meet Rent Tracker." (f118-170). Product reveal: the leaf logo pops
// on "Meet", the wordmark slams in word by word — like the reference's
// wallet icon + "Budget" typing in. Ghost "Budget" -> our leaf + name.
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
					left: 320,
					top: 640,
					width: 440,
					height: 440,
					transform: `scale(${interpolate(logoS, [0, 1], [0.6, 1])})`,
				}}
			>
				<LeafMark size={440} />
			</div>
			<div
				style={{
					position: 'absolute',
					top: 1120,
					left: 0,
					width: '100%',
					textAlign: 'center',
					fontFamily: FONT,
					fontSize: 110,
					fontWeight: 800,
					color: '#fff',
					lineHeight: 1.05,
				}}
			>
				{S.words.slice(1).map((w, i) => {
					const local = w.at - S.from;
					if (f < local) {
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
									transform: `scale(${interpolate(s, [0, 1], [1.3, 1])}) translateY(${interpolate(s, [0, 1], [36, 0])}px)`,
								}}
							>
								{w.t}
							</span>{' '}
						</React.Fragment>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S4
// "Just open one sheet." (f170-217). Headline top; the dashboard card
// slides in from the right with the rent ring counting $0 -> $1,350 —
// like the reference's phone sliding in with the budget ring counting.
export const S4Sheet: React.FC = () => {
	const S = SENTENCES[3];
	return (
		<AbsoluteFill>
			<KineticLines
				words={S.words}
				from={S.from}
				lines={[0, 1]}
				top={280}
				size={130}
				dur={S.frames}
				exit
			/>
			<SlideIn>
				<CardShell height={1000}>
					<div
						style={{
							fontFamily: FONT,
							fontSize: 34,
							fontWeight: 800,
							color: GREEN,
							letterSpacing: '0.08em',
							textAlign: 'center',
							marginTop: 40,
						}}
					>
						RENT TRACKER
					</div>
					<div
						style={{
							fontFamily: FONT,
							fontSize: 30,
							fontWeight: 400,
							color: THEME.grey,
							textAlign: 'center',
							marginTop: 8,
							marginBottom: 30,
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
				top={280}
				size={130}
				dur={S.frames}
				exit
			/>
			<SlideOut duration={S.frames}>
				<SlideIn settled>
					<CardShell height={1000}>
						<div
							style={{
								fontFamily: FONT,
								fontSize: 34,
								fontWeight: 800,
								color: GREEN,
								letterSpacing: '0.08em',
								textAlign: 'center',
								marginTop: 40,
							}}
						>
							RENT TRACKER
						</div>
						<div
							style={{
								fontFamily: FONT,
								fontSize: 30,
								fontWeight: 400,
								color: THEME.grey,
								textAlign: 'center',
								marginTop: 8,
								marginBottom: 30,
							}}
						>
							June · 4 units
						</div>
						<RentRing settled />
						<div style={{marginTop: 36}}>
							<SummaryRow label="Paid" val="$1,350" frac={0.67} at={0} />
							<SummaryRow label="Overdue" val="$650" frac={0.33} hot at={6} />
							<SummaryRow label="Due this month" val="$2,000" frac={1} at={11} />
						</div>
						<div
							style={{
								margin: '26px 36px 0',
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
// like the reference's left/right split of the same sentence.
export const S6Payments: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const S = SENTENCES[5];
	const line0 = S.words.filter((w) => w.line === 0);
	const line1 = S.words.filter((w) => w.line === 1);
	const bannerAt = 0; // "Every" — the Auto-sorted banner
	const bannerS = pop(f, fps, bannerAt);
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
				top={230}
				size={110}
				dur={S.frames}
				exit
			/>
			<SlideOut duration={S.frames}>
				<SlideIn>
					<div
						style={{
							position: 'absolute',
							left: CARD.left,
							top: 620,
							width: CARD.width,
							height: 900,
							backgroundColor: CREAM,
							borderRadius: 36,
							boxShadow: '0 30px 70px rgba(0,0,0,0.35)',
							overflow: 'hidden',
						}}
					>
						<div
							style={{
								fontFamily: FONT,
								fontSize: 34,
								fontWeight: 800,
								color: GREEN,
								letterSpacing: '0.08em',
								textAlign: 'center',
								marginTop: 36,
							}}
						>
							PAYMENTS
						</div>
						<div
							style={{
								margin: '22px 36px 26px',
								backgroundColor: 'rgba(37,107,66,0.12)',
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
									backgroundColor: GREEN,
									color: '#fff',
									fontSize: 34,
									fontWeight: 800,
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
									flexShrink: 0,
								}}
							>
								✓
							</div>
							<div>
								<div style={{fontSize: 36, fontWeight: 800, color: THEME.ink}}>
									Auto-sorted
								</div>
								<div style={{fontSize: 28, fontWeight: 400, color: THEME.grey}}>
									All payments tracked
								</div>
							</div>
						</div>
						<PayRow name="Rahman" unit="Unit 1 · Jun 1" amt="$450" status="PAID" at={10} />
						<PayRow name="Karim" unit="Unit 2 · Jun 2" amt="$450" status="PAID" at={19} />
						<PayRow name="Hossain" unit="Unit 3 · Jun 3" amt="$450" status="PAID" at={26} />
						<PayRow name="Ahmed" unit="Unit 4 · Jun 5" amt="$650" status="OVERDUE" hot at={39} />
						<div
							style={{
								margin: '10px 36px 0',
								textAlign: 'center',
								fontFamily: FONT,
								fontSize: 30,
								fontWeight: 400,
								color: THEME.grey,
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
				top={1560}
				size={110}
				dur={S.frames}
				exit
			/>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S7
// "So you always know who paid and what's left." (f351-437). The
// product is GONE — back to pure kinetic type, like the reference's
// last type-only beat (the phone slides out). "PAID" in caps.
export const S7Know: React.FC = () => {
	const S = SENTENCES[6];
	return (
		<AbsoluteFill>
			<KineticLines
				words={S.words}
				from={S.from}
				lines={[0, 1]}
				top={700}
				size={110}
				dur={S.frames}
				exit
			/>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S8
// End card (f437-510, 2.43 s): leaf logo + "$24 once" ONLY, ghost
// "Rent Tracker" behind. "Twenty-four dollars. Once." is SPOKEN OVER
// the card (f437-473) — the price words slam in on their words, like
// the reference's "Budget" wordmark typing in over its logo card.
export const S8EndCard: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const S = SENTENCES[7];
	const logoS = pop(f, fps, 0);
	const ghostOp = interpolate(f, [0, 12], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<AbsoluteFill>
			<div style={{opacity: ghostOp}}>
				<Ghost txt={S.ghost!} size={150} top={880} dur={S.frames} exitAt={999} />
			</div>
			<div
				style={{
					position: 'absolute',
					left: 320,
					top: 500,
					width: 440,
					height: 440,
					transform: `scale(${interpolate(logoS, [0, 1], [0.85, 1])})`,
				}}
			>
				<LeafMark size={440} />
			</div>
			{/* Price words slam in ON their words: "$24" onset 14.58 s =
			    local 0, "once" onset 15.48 s = local 27 (qa/words-
			    final.json). The first render had these right; do not
			    move them. No solid "Rent Tracker" wordmark here: the
			    voice never says the name on the end card — the ghost
			    IS the brand name, per the beat map (logo + "$24 once"
			    only). */}
			<SlamWord txt="$24" at={0} size={170} color="#fff" top={1180} />
			<SlamWord txt="once" at={27} size={110} color="#fff" top={1420} />
		</AbsoluteFill>
	);
};
