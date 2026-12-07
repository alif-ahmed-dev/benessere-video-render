// Shared primitives — every scene is built from these. All of them were
// proven in v6/v7/v8; the gotchas are baked in (gate EVERYTHING that must
// start hidden with `if (f < at) return null` — a spring at frame < delay
// renders at its 0-state and shows slivers).
import React from 'react';
import {
	AbsoluteFill,
	Easing,
	Img,
	interpolate,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {THEME} from './theme';
import {mapLinear, pingpong} from './math';

const {cream, ink, accent, bright, darkGreen, grey, line, red} = THEME;
const FONT = THEME.font;

export const GRAIN =
	"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)'/%3E%3C/svg%3E\")";

// Resolve a config colour name ('bright' | 'cream' | 'ink' | 'red' | hex).
export const col = (c: string): string => {
	switch (c) {
		case 'bright':
			return bright;
		case 'cream':
			return cream;
		case 'ink':
			return ink;
		case 'red':
			return red;
		default:
			return c;
	}
};

// Spring helpers — one pop family only (expo-out arrivals, long tails).
export const pop = (frame: number, fps: number, delay = 0) =>
	spring({frame: frame - delay, fps, config: {damping: 11, stiffness: 190}});
export const rise = (frame: number, fps: number, delay = 0) =>
	spring({frame: frame - delay, fps, config: {damping: 100, stiffness: 220}});
// v11: the SLAM spring (plan fix #3) — overshoot that lands, not floats.
// damping 14 / stiffness 160 per the v11 plan + remotion-motion-graphics.
export const slam = (frame: number, fps: number, delay = 0) =>
	spring({frame: frame - delay, fps, config: {damping: 14, stiffness: 160}});

// Idle breathing for anything on screen >2s (remotion-motion-graphics
// §12): scale 1 + sin(f/22)*0.015, float sin(f/30)*3px. No frame is ever
// fully still outside the designed 15-20f holds.
export const breathe = (frame: number) => ({
	scale: 1 + Math.sin(frame / 22) * 0.015,
	y: Math.sin(frame / 30) * 3,
});

// ---------------------------------------------------------------- five-layer stack
// Layer 4 — color grade (above content, below grain). Unifies the stack
// into one look; light themes take 0.10-0.15 opacity.
export const Grade: React.FC = () => (
	<AbsoluteFill style={{pointerEvents: 'none'}}>
		<AbsoluteFill
			style={{
				backgroundColor: THEME.accent,
				mixBlendMode: 'soft-light',
				opacity: 0.12,
			}}
		/>
		<AbsoluteFill
			style={{
				background:
					'linear-gradient(180deg, rgba(30,91,58,0.08), transparent 28%, transparent 72%, rgba(30,91,58,0.14))',
			}}
		/>
	</AbsoluteFill>
);

// Content exit — the last 10 frames of a scene lift the content up and
// out (faster than any entrance, no opacity dip to black: the ground
// stays, only the content leaves). Wrap a scene's CONTENT in this,
// never the background or the grain/vignette.
export const ContentExit: React.FC<{duration: number; children: React.ReactNode}> = ({
	duration,
	children,
}) => {
	const f = useCurrentFrame();
	const y = interpolate(f, [duration - 10, duration], [0, -160], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.in(Easing.quad),
	});
	const s = interpolate(f, [duration - 10, duration], [1, 0.96], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<AbsoluteFill
			style={{transform: `translateY(${y}px) scale(${s})`, transformOrigin: 'center 30%'}}
		>
			{children}
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- designed ground
export const Glow: React.FC<{dark?: boolean}> = ({dark}) => {
	const f = useCurrentFrame();
	// Ambient drift via three.js pingpong (§13.9) — triangle wave,
	// deterministic, same slow feel as the old Math.sin drift.
	const dx = mapLinear(pingpong(f, 240), 0, 240, -40, 40);
	const dy = mapLinear(pingpong(f + 120, 300), 0, 300, -30, 30);
	return (
		<>
			<div
				style={{
					position: 'absolute',
					top: -260 + dy,
					left: -260 + dx,
					width: 760,
					height: 760,
					borderRadius: '50%',
					background: dark
						? 'radial-gradient(circle, rgba(126,217,87,0.22) 0%, rgba(126,217,87,0) 65%)'
						: 'radial-gradient(circle, rgba(126,217,87,0.28) 0%, rgba(126,217,87,0) 65%)',
					pointerEvents: 'none',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					bottom: -300 - dy,
					right: -280 - dx,
					width: 820,
					height: 820,
					borderRadius: '50%',
					background: dark
						? 'radial-gradient(circle, rgba(37,107,66,0.35) 0%, rgba(37,107,66,0) 65%)'
						: 'radial-gradient(circle, rgba(30,91,58,0.16) 0%, rgba(30,91,58,0) 65%)',
					pointerEvents: 'none',
				}}
			/>
		</>
	);
};

export const Bg: React.FC = () => (
	<AbsoluteFill
		style={{
			backgroundColor: cream,
			backgroundImage:
				'radial-gradient(circle, rgba(30,91,58,0.09) 1.6px, transparent 1.6px)',
			backgroundSize: '40px 40px',
		}}
	>
		<Glow />
	</AbsoluteFill>
);

export const DarkBg: React.FC = () => (
	<AbsoluteFill
		style={{
			backgroundColor: darkGreen,
			backgroundImage:
				'radial-gradient(circle, rgba(126,217,87,0.14) 1.6px, transparent 1.6px)',
			backgroundSize: '44px 44px',
		}}
	>
		<Glow dark />
	</AbsoluteFill>
);

export const Grain: React.FC = () => (
	<AbsoluteFill
		style={{backgroundImage: GRAIN, opacity: 0.1, pointerEvents: 'none'}}
	/>
);

export const Vignette: React.FC = () => (
	<AbsoluteFill
		style={{
			background:
				'radial-gradient(ellipse at center, rgba(0,0,0,0) 62%, rgba(30,91,58,0.08) 100%)',
			pointerEvents: 'none',
		}}
	/>
);

// Slow-drifting product pages in the second plane (never a bare frame).
// v11: Ken Burns on every still (remotion-motion-graphics §8) — slow
// scale 1 -> 1.06 across the scene, plus the drift.
export const BgPages: React.FC<{dark?: boolean; pages?: string[]}> = ({
	dark,
	pages = ['kit-page-02.png', 'kit-page-05.png', 'kit-page-11.png'],
}) => {
	const f = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const drift = Math.sin(f / 90) * 14;
	const kb = interpolate(f, [0, durationInFrames], [1, 1.06], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.inOut(Easing.quad),
	});
	const spots = [
		{top: 260, left: -90, r: -10, o: 0.16},
		{top: 1150, left: 900, r: 8, o: 0.14},
		{top: 1500, left: -70, r: 6, o: 0.12},
	];
	return (
		<>
			{spots.map((p, i) => (
				<div
					key={i}
					style={{
						position: 'absolute',
						top: p.top + (i % 2 === 0 ? drift : -drift),
						left: p.left,
						width: 220,
						transform: `rotate(${p.r}deg) scale(${kb})`,
						opacity: p.o,
						borderRadius: 14,
						overflow: 'hidden',
						border: `2px solid ${dark ? 'rgba(255,255,255,0.25)' : line}`,
					}}
				>
					<Img
						src={staticFile(pages[i % pages.length])}
						style={{width: '100%', display: 'block'}}
					/>
				</div>
			))}
		</>
	);
};

export const Bug: React.FC<{light?: boolean}> = ({light}) => (
	<div
		style={{
			position: 'absolute',
			top: 56,
			left: 0,
			right: 0,
			textAlign: 'center',
			color: light ? cream : ink,
			fontFamily: FONT,
			fontSize: 26,
			fontWeight: 800,
			letterSpacing: '0.32em',
			opacity: 0.9,
		}}
	>
		BENESSERE OFFICIAL
	</div>
);

// ---------------------------------------------------------------- type & marks
// Word that slams in: scale maxScale -> 1, y 60 -> 0. Gated — nothing
// before `at`. v11: payoff words use the slam spring + a capped
// overshoot (maxScale 1.15-1.3 per the plan); the old 1.7x slam cropped
// long words at the frame edges (v7/v8 lesson), so 1.7 stays only as
// the default for short words.
export const SlamWord: React.FC<{
	txt: string;
	at: number;
	size: number;
	color: string;
	top: number;
	weight?: number;
	maxScale?: number;
	snappy?: boolean;
}> = ({txt, at, size, color, top, weight, maxScale, snappy}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (f < at) return null;
	const s = snappy ? slam(f, fps, at) : pop(f, fps, at);
	const peak = maxScale ?? 1.7;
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
				fontWeight: weight ?? 800,
				color: col(color),
				lineHeight: 1.02,
				transform: `scale(${interpolate(s, [0, 1], [peak, 1])}) translateY(${interpolate(s, [0, 1], [60, 0])}px)`,
				transformOrigin: 'center top',
			}}
		>
			{txt}
		</div>
	);
};

// Drawn check: green circle + white check path that draws itself.
export const Check: React.FC<{at: number; size?: number}> = ({at, size = 64}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (f < at) return null;
	const s = pop(f, fps, at);
	const draw = interpolate(f, [at, at + 12], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 64 64"
			style={{transform: `scale(${interpolate(s, [0, 1], [0.4, 1])})`}}
		>
			<circle cx="32" cy="32" r="30" fill={accent} />
			<path
				d="M18 33 L28 43 L46 22"
				stroke="#fff"
				strokeWidth="7"
				fill="none"
				strokeLinecap="round"
				strokeLinejoin="round"
				strokeDasharray="100"
				strokeDashoffset={100 - draw * 100}
			/>
		</svg>
	);
};

// Number that counts up LINEARLY (money, pages, lost bookings).
// Round 3: the old expo-out easing front-loaded the count — the 16 hit
// full value 8f early (f641, not f649) and read as a pop, not a count.
// A count-up is a value changing at a constant rate: linear is the
// honest motion (each step takes the same time). Entrances/exits still
// use springs/ease-out (pro-video-editor's "never linear" is about
// entrances, not about a number counting).
export const CountUp: React.FC<{
	to: number;
	at: number;
	frames: number;
	prefix?: string;
	size: number;
	color: string;
	top: number;
	weight?: number;
}> = ({to, at, frames, prefix, size, color, top, weight}) => {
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
				fontWeight: weight ?? 800,
				color: col(color),
				lineHeight: 1,
			}}
		>
			{prefix ?? ''}
			{v}
		</div>
	);
};

// ---------------------------------------------------------------- the relay card
// Fixed anchor. The shell never moves between scenes; only its face changes
// — that is what carries every join. (v8's CARD anchor.)
export const CARD = {left: 190, top: 600, w: 700, h: 520};

export const RelayCard: React.FC<{
	children: React.ReactNode;
	scale?: number;
	rotateY?: number;
	rotate?: number;
	y?: number;
	x?: number;
	top?: number;
	accentBorder?: boolean;
}> = ({children, scale, rotateY, rotate, y, x, top, accentBorder}) => (
	<div
		style={{
			position: 'absolute',
			left: CARD.left + (x ?? 0),
			top: (top ?? CARD.top) + (y ?? 0),
			width: CARD.w,
			height: CARD.h,
			backgroundColor: '#FFFFFF',
			border: accentBorder ? `3px solid ${accent}` : `2px solid ${line}`,
			borderRadius: 28,
			boxShadow: '0 30px 70px rgba(30,91,58,0.22)',
			overflow: 'hidden',
			transform: `scale(${scale ?? 1}) rotateY(${rotateY ?? 0}deg) rotate(${rotate ?? 0}deg)`,
		}}
	>
		{children}
	</div>
);

export const CardBody: React.FC<{children: React.ReactNode; pad?: number}> = ({
	children,
	pad = 30,
}) => (
	<div
		style={{
			padding: pad,
			fontFamily: FONT,
			fontSize: 40,
			fontWeight: 400,
			color: ink,
			lineHeight: 1.3,
		}}
	>
		{children}
	</div>
);

export const FakeLine: React.FC<{w: string; h?: number; mb?: number}> = ({
	w,
	h,
	mb,
}) => (
	<div
		style={{
			height: h ?? 18,
			width: w,
			backgroundColor: '#D8D2C2',
			borderRadius: 9,
			marginBottom: mb ?? 16,
		}}
	/>
);

export const UnreadBadge: React.FC<{n: number; at: number}> = ({n, at}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (f < at) return null;
	const s = pop(f, fps, at);
	return (
		<div
			style={{
				position: 'absolute',
				top: -24,
				right: -20,
				width: 72,
				height: 72,
				borderRadius: '50%',
				backgroundColor: red,
				color: '#fff',
				fontFamily: FONT,
				fontSize: 40,
				fontWeight: 800,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
				transform: `scale(${interpolate(s, [0, 1], [0.4, 1])})`,
				boxShadow: '0 10px 24px rgba(214,69,69,0.45)',
			}}
		>
			{n}
		</div>
	);
};

export const QBubble: React.FC<{
	txt: string;
	top: number;
	left: number;
	w: number;
	rotate?: number;
}> = ({txt, top, left, w, rotate}) => (
	<div
		style={{
			position: 'absolute',
			top,
			left,
			width: w,
			backgroundColor: '#FFFFFF',
			border: `2px solid ${line}`,
			borderRadius: 28,
			padding: '26px 30px',
			transform: `rotate(${rotate ?? 0}deg)`,
			boxShadow: '0 18px 40px rgba(30,91,58,0.12)',
			fontFamily: FONT,
			fontSize: 40,
			fontWeight: 400,
			color: ink,
			lineHeight: 1.3,
		}}
	>
		{txt}
		<div
			style={{
				position: 'absolute',
				top: -22,
				right: -18,
				width: 52,
				height: 52,
				borderRadius: '50%',
				backgroundColor: red,
				color: '#fff',
				fontFamily: FONT,
				fontSize: 32,
				fontWeight: 800,
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',
			}}
		>
			?
		</div>
	</div>
);

// Card face header: the product page's real name.
export const FaceHead: React.FC<{txt: string}> = ({txt}) => (
	<div
		style={{
			fontFamily: FONT,
			fontSize: 34,
			fontWeight: 800,
			color: accent,
			letterSpacing: '0.08em',
			marginBottom: 20,
		}}
	>
		{txt}
	</div>
);

// One labelled row inside a card face (label + value).
// v11: if countTo is set, the value counts $0 -> countTo from `at`
// over countFrames (LINEAR, tabular-nums) — the quote total on the
// CLEAR QUOTE face. The row is gated on `at` like every other row.
// Round 3 (Drive minimal-premium Graph scene, adapted to the card):
// a thin bright line draws along the bottom of the counting row while
// the number climbs, with a glowing dot riding the tip — the line and
// the number move together (same linear progress), so the eye follows
// the tip exactly like the graph ball in the skill. One accent colour
// only (bright green on the dark-green row).
export const FaceRow: React.FC<{
	label: string;
	val: string;
	at: number;
	hot?: boolean;
	countTo?: number;
	countFrames?: number;
}> = ({label, val, at, hot, countTo, countFrames}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (f < at) return null;
	const s = pop(f, fps, at);
	const counted =
		countTo !== undefined
			? Math.round(
					interpolate(f, [at, at + (countFrames ?? 30)], [0, countTo], {
						extrapolateLeft: 'clamp',
						extrapolateRight: 'clamp',
					}),
				)
			: null;
	const drawProgress =
		countTo !== undefined
			? interpolate(f, [at, at + (countFrames ?? 30)], [0, 1], {
					extrapolateLeft: 'clamp',
					extrapolateRight: 'clamp',
				})
			: 0;
	return (
		<div
			style={{
				display: 'flex',
				justifyContent: 'space-between',
				alignItems: 'center',
				backgroundColor: hot ? THEME.darkGreen : '#F4F1E8',
				borderRadius: 18,
				padding: '22px 26px',
				marginBottom: 14,
				transform: `scale(${interpolate(s, [0, 1], [0.85, 1])})`,
				position: 'relative',
				overflow: 'hidden',
			}}
		>
			<span
				style={{
					fontFamily: FONT,
					fontSize: 34,
					fontWeight: 400,
					color: hot ? cream : grey,
				}}
			>
				{label}
			</span>
			<span
				style={{
					fontFamily: FONT,
					fontSize: 38,
					fontWeight: 700,
					color: hot ? bright : ink,
					fontVariantNumeric: 'tabular-nums',
				}}
			>
				{counted !== null ? `$${counted}` : val}
			</span>
			{/* Graph line draw (count-up rows only): bright line + dot tip */}
			{countTo !== undefined ? (
				<>
					<div
						style={{
							position: 'absolute',
							bottom: 0,
							left: 0,
							height: 5,
							width: `${drawProgress * 100}%`,
							backgroundColor: bright,
						}}
					/>
					<div
						style={{
							position: 'absolute',
							bottom: -2,
							left: `calc(${drawProgress * 100}% - 9px)`,
							width: 18,
							height: 18,
							borderRadius: '50%',
							backgroundColor: bright,
							boxShadow: `0 0 14px 4px ${bright}`,
						}}
					/>
				</>
			) : null}
		</div>
	);
};

// One ticked line inside a card face.
// v11 fix (v8 lesson): the WHOLE row is gated on the check's frame —
// text first, check later reads as a mistake. Row + tick arrive together.
export const FaceTick: React.FC<{txt: string; at: number}> = ({txt, at}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	return (
		<div style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18}}>
			<Check at={at} size={52} />
			<span
				style={{
					fontFamily: FONT,
					fontSize: 36,
					fontWeight: 400,
					color: ink,
					lineHeight: 1.3,
				}}
			>
				{txt}
			</span>
		</div>
	);
};

// Bottom strip inside a relay card face (tick faces only): a divider +
// the kit's format line. Round 3: the 2-3-tick faces sat 35-40% blank
// white below their rows; the footer gives the card a finished bottom
// edge so the remaining whitespace reads as intentional spacing, not
// an unfinished card. It is absolute (bottom-anchored) so it never
// overlaps the rows — tick faces end well above it.
export const CardFooter: React.FC = () => (
	<div
		style={{
			position: 'absolute',
			bottom: 26,
			left: 30,
			right: 30,
			borderTop: `2px solid ${line}`,
			paddingTop: 18,
			textAlign: 'center',
			fontFamily: FONT,
			fontSize: 26,
			fontWeight: 700,
			color: grey,
			letterSpacing: '0.06em',
		}}
	>
		Editable in Canva &nbsp;•&nbsp; US Letter + A4
	</div>
);

// ---------------------------------------------------------------- V12 additions
// Glassmorphism (plan §5): rounded card, soft shadow, subtle glow,
// translucent fill + light top edge so the card reads as glass with
// depth, not a flat box. Dark glass on #0B0F0C, light glass on cream.
export const GlassCard: React.FC<{
	dark?: boolean;
	children: React.ReactNode;
	style?: React.CSSProperties;
}> = ({dark, children, style}) => (
	<div
		style={{
			backgroundColor: dark ? 'rgba(21,26,22,0.72)' : 'rgba(255,255,255,0.78)',
			border: dark
				? '1px solid rgba(255,255,255,0.14)'
				: '1px solid rgba(255,255,255,0.9)',
			borderRadius: 32,
			boxShadow: dark
				? '0 30px 70px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.12)'
				: '0 30px 70px rgba(30,91,58,0.18), inset 0 1px 0 rgba(255,255,255,0.9)',
			backdropFilter: 'blur(6px)',
			...style,
		}}
	>
		{children}
	</div>
);

// Dark magic-scene ground: #0B0F0C (plan §5) with a faint dot grid,
// drifting green glows, never flat black. Grain + grade sit above.
export const DarkGlassBg: React.FC = () => {
	const f = useCurrentFrame();
	const dx = mapLinear(pingpong(f, 240), 0, 240, -40, 40);
	const dy = mapLinear(pingpong(f + 120, 300), 0, 300, -30, 30);
	return (
		<AbsoluteFill
			style={{
				backgroundColor: THEME.dark,
				backgroundImage:
					'radial-gradient(circle, rgba(126,217,87,0.10) 1.6px, transparent 1.6px)',
				backgroundSize: '44px 44px',
			}}
		>
			<div
				style={{
					position: 'absolute',
					top: -260 + dy,
					left: -260 + dx,
					width: 760,
					height: 760,
					borderRadius: '50%',
					background:
						'radial-gradient(circle, rgba(126,217,87,0.20) 0%, rgba(126,217,87,0) 65%)',
					pointerEvents: 'none',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					bottom: -300 - dy,
					right: -280 - dx,
					width: 820,
					height: 820,
					borderRadius: '50%',
					background:
						'radial-gradient(circle, rgba(37,107,66,0.32) 0%, rgba(37,107,66,0) 65%)',
					pointerEvents: 'none',
				}}
			/>
		</AbsoluteFill>
	);
};

// Sans slam word (brand Montserrat — round 6, fix 11: the Playfair
// serif variant's verdict is in, so $24 is sans now). Same slam spring
// as SerifWord had, capped 1.25x overshoot.
// Round 6: optional pulseAt/pulseAmp — a second, small scale pulse
// late in the tail (a re-pop, not a re-slam); and pulseLoopFrom — a
// repeating gentle pulse from that frame (period 40f) so a held hero
// word keeps moving in the tail instead of sitting still.
export const SansWord: React.FC<{
	txt: string;
	at: number;
	size: number;
	color: string;
	top: number;
	maxScale?: number;
	pulseAt?: number;
	pulseAmp?: number;
	pulseLoopFrom?: number;
}> = ({txt, at, size, color, top, maxScale, pulseAt, pulseAmp, pulseLoopFrom}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	if (f < at) return null;
	const s = slam(f, fps, at);
	const peak = maxScale ?? 1.25;
	const pulse =
		pulseAt !== undefined
			? 1 + (pulseAmp ?? 0.06) * Math.max(0, 1 - Math.abs(f - pulseAt) / 12)
			: 1;
	const loop =
		pulseLoopFrom !== undefined && f >= pulseLoopFrom
			? 1 + 0.04 * Math.max(0, Math.sin(((f - pulseLoopFrom) / 40) * Math.PI * 2))
			: 1;
	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: 0,
				width: '100%',
				textAlign: 'center',
				fontFamily: THEME.font,
				fontSize: size,
				fontWeight: 800,
				color: col(color),
				lineHeight: 1.05,
				whiteSpace: 'nowrap',
				transform: `scale(${interpolate(s, [0, 1], [peak, 1]) * pulse * loop}) translateY(${interpolate(s, [0, 1], [60, 0])}px)`,
				transformOrigin: 'center top',
			}}
		>
			{txt}
		</div>
	);
};

// Small print (data label / legal line). Always Montserrat, never serif,
// never an em dash on screen (slop ban §12.3 — use a middot).
export const SmallPrint: React.FC<{txt: string; top: number; dark?: boolean}> = ({
	txt,
	top,
	dark,
}) => (
	<div
		style={{
			position: 'absolute',
			top,
			left: 0,
			width: '100%',
			textAlign: 'center',
			fontFamily: FONT,
			fontSize: 28,
			fontWeight: 400,
			color: dark ? 'rgba(253,251,246,0.55)' : grey,
		}}
	>
		{txt}
	</div>
);
