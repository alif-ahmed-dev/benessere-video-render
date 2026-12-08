// V16 — scenes built FROM the 52-video study. Three-layer vertical
// layout (pattern 58): headline top / product centre / karaoke
// caption bottom. EVERY spoken sentence is also on screen as text
// (patterns 5/19/22/59) — the caption is the sync device, the
// headline is the punch. All times are SCENE-LOCAL frames unless
// noted; word arrivals use absolute film frames from config.ts.
// No SFX, no music — voice only (pattern 7, halal).
import React from 'react';
import {
	AbsoluteFill,
	Img,
	interpolate,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {
	Bg,
	Bug,
	ContentExit,
	DarkGlassBg,
	FaceHead,
	FaceRow,
	GlassCard,
	Grade,
	Grain,
	breathe,
	pop,
	slam,
	SlamWord,
	Vignette,
} from '../primitives';
import {COUNTERS, SENTENCES} from '../config';
import {THEME} from '../theme';

const FONT = THEME.font;
const HEADLINE_TOP = 190;
const CAPTION_TOP = 1560;

// ---------------------------------------------------------------- shared
// Kinetic headline: words slam in ON their word (absolute film
// frames), in their final positions (upcoming words are laid out but
// invisible, so nothing reflows as words land).
const KineticHeadline: React.FC<{
	words: {t: string; at: number}[];
	from: number;
	size: number;
	color: string;
	top?: number;
}> = ({words, from, size, color, top}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<div
			style={{
				position: 'absolute',
				top: top ?? HEADLINE_TOP,
				left: 60,
				width: 960,
				textAlign: 'center',
				fontFamily: FONT,
				fontSize: size,
				fontWeight: 800,
				color,
				lineHeight: 1.08,
			}}
		>
			{words.map((w, i) => {
				const local = w.at - from;
				if (f < local) {
					return (
						<span key={i} style={{visibility: 'hidden'}}>
							{w.t}{' '}
						</span>
					);
				}
				const s = slam(f, fps, local);
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							transform: `scale(${interpolate(s, [0, 1], [1.3, 1])}) translateY(${interpolate(s, [0, 1], [36, 0])}px)`,
						}}
					>
						{w.t}{' '}
					</span>
				);
			})}
		</div>
	);
};

// Karaoke caption (pattern 59): the full sentence at the bottom.
// Spoken words read, the CURRENT word is highlighted, upcoming words
// sit muted — the caption IS the sync device.
const KaraokeCaption: React.FC<{
	words: {t: string; at: number}[];
	from: number;
	dark?: boolean;
}> = ({words, from, dark}) => {
	const f = useCurrentFrame();
	const filmF = from + f;
	let current = -1;
	words.forEach((w, i) => {
		if (filmF >= w.at) current = i;
	});
	return (
		<div
			style={{
				position: 'absolute',
				top: CAPTION_TOP,
				left: 60,
				width: 960,
				textAlign: 'center',
				fontFamily: FONT,
				fontSize: 46,
				fontWeight: 700,
				lineHeight: 1.35,
			}}
		>
			{words.map((w, i) => (
				<span
					key={i}
					style={{
						color:
							i === current
								? dark
									? THEME.bright
									: THEME.accent
								: i < current
									? dark
										? THEME.cream
										: THEME.ink
									: dark
										? 'rgba(253,251,246,0.45)'
										: THEME.grey,
						opacity: i < current ? 0.9 : i === current ? 1 : 0.5,
						fontWeight: i === current ? 800 : 700,
					}}
				>
					{w.t}{' '}
				</span>
			))}
		</div>
	);
};

// Number that climbs LINEARLY (honest count, V11 rule) with thousands
// separators — CountUp has none, so this is the V16 counter.
const Climb: React.FC<{
	to: number;
	at: number;
	frames: number;
	size: number;
	color: string;
	top: number;
	prefix?: string;
}> = ({to, at, frames, size, color, top, prefix}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	const v = Math.round(
		interpolate(f, [at, at + frames], [0, to], {
			extrapolateLeft: 'clamp',
			extrapolateRight: 'clamp',
		}),
	);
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
				lineHeight: 1,
				fontVariantNumeric: 'tabular-nums',
			}}
		>
			{prefix ?? '$'}
			{v.toLocaleString('en-US')}
		</div>
	);
};

// Fill bar that grows with a climb (same linear progress).
const FillBar: React.FC<{
	at: number;
	frames: number;
	color: string;
	top: number;
}> = ({at, frames, color, top}) => {
	const f = useCurrentFrame();
	const p = interpolate(f, [at, at + frames], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: 240,
				width: 600,
				height: 14,
				borderRadius: 7,
				backgroundColor: THEME.line,
				overflow: 'hidden',
			}}
		>
			<div
				style={{width: `${p * 100}%`, height: '100%', backgroundColor: color}}
			/>
		</div>
	);
};

// The drawn DM phone (V15 S1, kept). Typing dots pulse below the
// message and a red unread badge pops on the word — the first 3 s
// are alive (pattern 64), not a static card. `filmF` keeps the
// breathing continuous across the S1->S2 cut; `enter` runs the
// settle only in S1 (S2 renders the phone already settled, so the
// cut between the two is invisible — beats change by headline,
// pattern 61).
const PhoneCard: React.FC<{
	filmF: number;
	enter: boolean;
	badgeAt: number | null;
}> = ({filmF, enter, badgeAt}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const settle = enter
		? interpolate(f, [0, 12], [0.96, 1], {
				extrapolateLeft: 'clamp',
				extrapolateRight: 'clamp',
			})
		: 1;
	const riseY = enter
		? interpolate(f, [0, 12], [30, 0], {
				extrapolateLeft: 'clamp',
				extrapolateRight: 'clamp',
			})
		: 0;
	const b = breathe(filmF);
	const showBadge = badgeAt === null || f >= badgeAt;
	const badgeS = badgeAt === null ? 1 : pop(f, fps, badgeAt);
	return (
		<>
			<div
				style={{
					position: 'absolute',
					top: 620,
					left: 200,
					width: 680,
					height: 780,
					backgroundColor: THEME.carbon,
					border: '1px solid rgba(255,255,255,0.16)',
					borderRadius: 48,
					boxShadow:
						'0 30px 70px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.12)',
					transform: `scale(${settle * b.scale}) translateY(${riseY + b.y}px)`,
					transformOrigin: 'center',
					overflow: 'hidden',
				}}
			>
				<div
					style={{
						width: 200,
						height: 26,
						borderRadius: 13,
						backgroundColor: '#000',
						margin: '22px auto 0',
					}}
				/>
				<div
					style={{
						fontFamily: FONT,
						fontSize: 34,
						fontWeight: 700,
						color: THEME.cream,
						textAlign: 'center',
						marginTop: 26,
					}}
				>
					Tenant · Oak Ave
				</div>
				<div
					style={{
						height: 2,
						backgroundColor: 'rgba(255,255,255,0.10)',
						margin: '24px 40px 0',
					}}
				/>
				<div
					style={{
						margin: '48px 40px 0',
						backgroundColor: THEME.bubble,
						border: '1px solid rgba(255,255,255,0.10)',
						borderRadius: '28px 28px 28px 8px',
						padding: '30px 32px',
						fontFamily: FONT,
						fontSize: 52,
						fontWeight: 400,
						color: THEME.cream,
						lineHeight: 1.3,
					}}
				>
					Rent&apos;s late again?
				</div>
				<div
					style={{
						margin: '22px 48px 0',
						fontFamily: FONT,
						fontSize: 30,
						fontWeight: 400,
						color: 'rgba(253,251,246,0.5)',
					}}
				>
					June 1
				</div>
				<div
					style={{margin: '30px 48px 0', display: 'flex', gap: 14}}
				>
					{[0, 1, 2].map((i) => (
						<div
							key={i}
							style={{
								width: 16,
								height: 16,
								borderRadius: '50%',
								backgroundColor: 'rgba(253,251,246,0.55)',
								opacity:
									0.35 + 0.6 * Math.max(0, Math.sin(filmF / 6 + i * 2.1)),
							}}
						/>
					))}
				</div>
			</div>
			{showBadge ? (
				<div
					style={{
						position: 'absolute',
						left: 812,
						top: 596,
						width: 72,
						height: 72,
						borderRadius: '50%',
						backgroundColor: THEME.red,
						color: '#fff',
						fontFamily: FONT,
						fontSize: 40,
						fontWeight: 800,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						boxShadow: '0 10px 26px rgba(214,69,69,0.5)',
						transform: `scale(${interpolate(badgeS, [0, 1], [0.4, 1])})`,
					}}
				>
					1
				</div>
			) : null}
		</>
	);
};

// The dashboard card (V15 S4, kept). `arrive` (S4): card slams in,
// rows 1-2 pop; rows 3-4 are laid out but invisible so the card is
// already full height. `fill` (S5): rows 1-2 static, row 3 pops in,
// row 4 counts up with its line+dot (FaceRow countTo) — the sheet
// builds as the voice names it (pattern 6).
const DashboardCard: React.FC<{phase: 'arrive' | 'fill'}> = ({phase}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const cardS = phase === 'arrive' ? slam(f, fps, 0) : 1;
	return (
		<div
			style={{
				position: 'absolute',
				left: 100,
				top: 620,
				width: 880,
				transform: `scale(${interpolate(cardS, [0, 1], [1.15, 1])})`,
				transformOrigin: 'center',
			}}
		>
			<GlassCard>
				<div style={{padding: 36}}>
					<FaceHead txt="DASHBOARD" />
					<div
						style={{
							fontFamily: FONT,
							fontSize: 32,
							fontWeight: 700,
							color: THEME.grey,
							marginBottom: 18,
							letterSpacing: '0.02em',
						}}
					>
						Small Landlord Rental Tracker
					</div>
					<FaceRow
						label="Rent due"
						val="$22,500"
						at={phase === 'arrive' ? 4 : -100}
					/>
					<FaceRow
						label="Collected"
						val="$21,150"
						at={phase === 'arrive' ? 14 : -100}
					/>
					{phase === 'arrive' ? (
						<div style={{visibility: 'hidden'}}>
							<FaceRow label="Overdue" val="$1,350" at={0} hot />
							<FaceRow label="Net profit" val="$2,015" at={0} />
						</div>
					) : (
						<>
							<FaceRow label="Overdue" val="$1,350" at={0} hot />
							<FaceRow
								label="Net profit"
								val="$2,015"
								at={12}
								countTo={2015}
								countFrames={45}
							/>
						</>
					)}
				</div>
			</GlassCard>
		</div>
	);
};

// ---------------------------------------------------------------- S1
// "Rent's late again." (f0-57). Hook: kinetic headline + DM card
// sliding in with typing dots + unread badge popping on "late".
// The card breathes; the shot is alive from frame 0 (pattern 64).
export const S1Hook: React.FC = () => {
	const f = useCurrentFrame();
	const S = SENTENCES[0];
	return (
		<AbsoluteFill>
			<DarkGlassBg />
			<Bug light />
			<KineticHeadline
				words={S.headline}
				from={S.from}
				size={120}
				color={THEME.cream}
			/>
			<PhoneCard filmF={S.from + f} enter badgeAt={17} />
			<KaraokeCaption words={S.caption} from={S.from} dark />
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S2
// "You don't know who paid." (f57-130). The SAME phone, already
// settled (no entrance — the cut from S1 is invisible); the beat
// changes by headline: the QUESTION "Who paid?" slams in at f86/f94.
// Typing dots keep pulsing; the phone keeps breathing.
export const S2Question: React.FC = () => {
	const f = useCurrentFrame();
	const S = SENTENCES[1];
	return (
		<AbsoluteFill>
			<DarkGlassBg />
			<Bug light />
			<KineticHeadline
				words={S.headline}
				from={S.from}
				size={150}
				color={THEME.cream}
			/>
			<ContentExit duration={73}>
				<PhoneCard filmF={S.from + f} enter={false} badgeAt={null} />
			</ContentExit>
			<KaraokeCaption words={S.caption} from={S.from} dark />
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S3
// "One thousand, three hundred and fifty dollars overdue."
// (f130-248). The counter climbs $0 -> $1,350 DURING the number
// words and lands on "overdue" (f182), with a red fill bar growing
// under it — the number moves with the voice (pattern 6, EGIFI).
export const S3Overdue: React.FC = () => {
	const S = SENTENCES[2];
	const c = COUNTERS.overdue;
	return (
		<AbsoluteFill>
			<Bg />
			<Bug />
			<ContentExit duration={118}>
				<Climb
					to={c.to}
					at={c.at - S.from}
					frames={c.frames}
					size={250}
					color={THEME.red}
					top={540}
				/>
				<FillBar
					at={c.at - S.from}
					frames={c.frames}
					color={THEME.red}
					top={830}
				/>
				<SlamWord
					txt="OVERDUE"
					at={S.headline[0].at - S.from}
					size={110}
					color={THEME.red}
					top={900}
				/>
			</ContentExit>
			<KaraokeCaption words={S.caption} from={S.from} />
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S4
// "One sheet." (f248-285). The dashboard card slams in; rows 1-2 pop.
// Rows 3-4 are laid out but invisible (card already full height).
export const S4Sheet: React.FC = () => {
	const S = SENTENCES[3];
	return (
		<AbsoluteFill>
			<Bg />
			<Bug />
			<KineticHeadline
				words={S.headline}
				from={S.from}
				size={130}
				color={THEME.ink}
			/>
			<DashboardCard phase="arrive" />
			<KaraokeCaption words={S.caption} from={S.from} />
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S5
// "Every tenant, every month." (f285-365). SAME dashboard, no
// entrance — rows 3-4 arrive: Overdue pops in, Net profit counts up
// with its line+dot. The sheet builds as the voice names it.
export const S5Tenants: React.FC = () => {
	const S = SENTENCES[4];
	return (
		<AbsoluteFill>
			<Bg />
			<Bug />
			<KineticHeadline
				words={S.headline}
				from={S.from}
				size={110}
				color={THEME.ink}
			/>
			<ContentExit duration={80}>
				<DashboardCard phase="fill" />
			</ContentExit>
			<KaraokeCaption words={S.caption} from={S.from} />
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S6
// "Two thousand and fifteen dollars profit." (f365-455). The
// counter climbs $0 -> $2,015 during the number words and lands on
// "profit" (f409), green fill bar growing under it.
export const S6Profit: React.FC = () => {
	const S = SENTENCES[5];
	const c = COUNTERS.profit;
	return (
		<AbsoluteFill>
			<Bg />
			<Bug />
			<ContentExit duration={90}>
				<Climb
					to={c.to}
					at={c.at - S.from}
					frames={c.frames}
					size={250}
					color={THEME.accent}
					top={540}
				/>
				<FillBar
					at={c.at - S.from}
					frames={c.frames}
					color={THEME.accent}
					top={830}
				/>
				<SlamWord
					txt="PROFIT"
					at={S.headline[0].at - S.from}
					size={120}
					color={THEME.ink}
					top={900}
				/>
			</ContentExit>
			<KaraokeCaption words={S.caption} from={S.from} />
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S7
// "Twenty-four dollars." (f455-490). The price, huge and green.
// No exit — the card persists into S8.
export const S7Price: React.FC = () => {
	const S = SENTENCES[6];
	return (
		<AbsoluteFill>
			<Bg />
			<Bug />
			<div
				style={{
					position: 'absolute',
					top: 520,
					left: 0,
					width: '100%',
					textAlign: 'center',
					fontFamily: FONT,
					fontSize: 320,
					fontWeight: 800,
					color: THEME.accent,
					lineHeight: 1,
				}}
			>
				$24
			</div>
			<KaraokeCaption words={S.caption} from={S.from} />
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S8
// "Once." (f490-500). SAME price card, already settled; "Once."
// slams in below it. The price beat holds through the pause.
export const S8Once: React.FC = () => {
	const S = SENTENCES[7];
	return (
		<AbsoluteFill>
			<Bg />
			<Bug />
			<ContentExit duration={10}>
				<div
					style={{
						position: 'absolute',
						top: 520,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: FONT,
						fontSize: 320,
						fontWeight: 800,
						color: THEME.accent,
						lineHeight: 1,
					}}
				>
					$24
				</div>
				<SlamWord
					txt="Once."
					at={S.headline[0].at - S.from}
					size={100}
					color={THEME.ink}
					top={980}
				/>
			</ContentExit>
			<KaraokeCaption words={S.caption} from={S.from} />
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S9
// End card (f500-615, 3.83 s): leaf logo + "$24 once" ONLY.
// The CTA "Link in bio." is SPOKEN OVER this card (f545-575) —
// it is not shown as a third element (pattern 41/6).
export const S9EndCard: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = pop(f, fps, 0);
	return (
		<AbsoluteFill>
			<Bg />
			<div
				style={{
					position: 'absolute',
					left: 320,
					top: 500,
					width: 440,
					height: 440,
					transform: `scale(${interpolate(s, [0, 1], [0.85, 1])})`,
				}}
			>
				{/* logo-leaf.png's leaf fills only ~45% of its 512 canvas
				    (alpha bbox 138,102,368,400), so the box is 440 to
				    render the leaf at ~200 px wide. */}
				<Img
					src={staticFile('logo-leaf.png')}
					style={{width: '100%', height: '100%'}}
				/>
			</div>
			<div
				style={{
					position: 'absolute',
					top: 960,
					left: 0,
					width: '100%',
					textAlign: 'center',
					fontFamily: FONT,
					fontSize: 110,
					fontWeight: 800,
					color: THEME.ink,
					lineHeight: 1,
				}}
			>
				$24 once
			</div>
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};
