// V15 — sentence-driven scenes. ONE visual per sentence, and the
// visual changes ONLY when the sentence changes. At any second, the
// thing on screen is the thing being said at that second.
// Word-level arrivals (a word's visual lands ON its word, never
// before it) use WORD_FRAMES from config.ts. All times below are
// SCENE-LOCAL frames (useCurrentFrame inside the Sequence).
// No captions — all text is kinetic motion text (AL's rule, v5+).
import React from 'react';
import {
	AbsoluteFill,
	interpolate,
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
	slam,
	Vignette,
} from '../primitives';
import {WORD_FRAMES} from '../config';
import {THEME} from '../theme';

const FONT = THEME.font;

// ---------------------------------------------------------------- S1
// "Rent's late again." (0.00-0.94 s, film f0-40).
// Screen: ONLY the overdue message card — the drawn phone with the
// tenant's DM. Visible from the very first frame (the voice starts
// at f0): a gentle settle, never a gated entrance.
export const S1Phone: React.FC = () => {
	const f = useCurrentFrame();
	const settle = interpolate(f, [0, 12], [0.96, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const rise = interpolate(f, [0, 12], [30, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<AbsoluteFill>
			<DarkGlassBg />
			<Bug light />
			<ContentExit duration={40}>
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
						transform: `scale(${settle}) translateY(${rise}px)`,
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
				</div>
			</ContentExit>
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S2
// "One thousand, three hundred and fifty dollars overdue."
// (1.32-4.42 s, film f40-139). Screen: ONLY "$1,350" big, then
// "OVERDUE" — the word arrives ON the word "overdue" (film f86,
// scene-local f46), never before it.
export const S2Overdue: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const amountS = slam(f, fps, 0);
	const headS = slam(f, fps, WORD_FRAMES.overdue - 40);
	return (
		<AbsoluteFill>
			<Bg />
			<Bug />
			<ContentExit duration={99}>
				<div
					style={{
						position: 'absolute',
						top: 520,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: FONT,
						fontSize: 250,
						fontWeight: 800,
						color: THEME.red,
						lineHeight: 1,
						fontVariantNumeric: 'tabular-nums',
						transform: `scale(${interpolate(amountS, [0, 1], [1.2, 1])})`,
					}}
				>
					$1,350
				</div>
				{f < WORD_FRAMES.overdue - 40 ? null : (
					<div
						style={{
							position: 'absolute',
							top: 820,
							left: 0,
							width: '100%',
							textAlign: 'center',
							fontFamily: FONT,
							fontSize: 150,
							fontWeight: 800,
							color: THEME.red,
							lineHeight: 1,
							transform: `scale(${interpolate(headS, [0, 1], [1.15, 1])})`,
						}}
					>
						OVERDUE
					</div>
				)}
			</ContentExit>
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S3
// "You don't know who paid." (4.64-5.52 s, film f139-179).
// Screen: ONLY the question — "Who paid?" big on cream. The phone
// was cut (2026-12-08 02:01 note): one element per moment, and the
// question IS the sentence.
export const S3WhoPaid: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const qS = slam(f, fps, 0);
	return (
		<AbsoluteFill>
			<Bg />
			<Bug />
			<ContentExit duration={40}>
				<div
					style={{
						position: 'absolute',
						top: 800,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: FONT,
						fontSize: 130,
						fontWeight: 800,
						color: THEME.ink,
						lineHeight: 1,
						transform: `scale(${interpolate(qS, [0, 1], [1.15, 1])}) translateY(${interpolate(qS, [0, 1], [40, 0])}px)`,
					}}
				>
					Who paid?
				</div>
			</ContentExit>
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S4+S5
// "One sheet." (5.96-6.56 s) + "Every tenant, every month."
// (7.10-8.70 s) — ONE continuous shot (film f179-273): the dashboard
// card ALONE, held. No headline, no footer, no bars — cut per the
// 2026-12-08 02:01 note (one element per moment; the dashboard alone
// is the beat). The card arrives on "One sheet." and holds through
// "Every tenant, every month." — the viewer reads one sheet, calmly.
export const S4Sheet: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const cardS = slam(f, fps, 0);
	return (
		<AbsoluteFill>
			<Bg />
			<Bug />
			<ContentExit duration={94}>
				{/* the Dashboard face — light glass card, real totals. */}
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
							<FaceRow label="Rent due" val="$22,500" at={4} />
							<FaceRow label="Collected" val="$21,150" at={9} />
							<FaceRow label="Overdue" val="$1,350" at={14} hot />
							<FaceRow label="Net profit" val="$2,015" at={19} />
						</div>
					</GlassCard>
				</div>
			</ContentExit>
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S6
// "Two thousand and fifteen dollars profit." (9.10-11.32 s, film
// f273-353). Screen: ONLY "$2,015" big, then "PROFIT" — the word
// arrives ON the word "profit" (film f316, scene-local f43).
export const S6Profit: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const amountS = slam(f, fps, 0);
	const wordS = slam(f, fps, WORD_FRAMES.profit - 273);
	return (
		<AbsoluteFill>
			<Bg />
			<Bug />
			<ContentExit duration={80}>
				<div
					style={{
						position: 'absolute',
						top: 560,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: FONT,
						fontSize: 250,
						fontWeight: 800,
						color: THEME.accent,
						lineHeight: 1,
						fontVariantNumeric: 'tabular-nums',
						transform: `scale(${interpolate(amountS, [0, 1], [1.2, 1])})`,
					}}
				>
					$2,015
				</div>
				{f < WORD_FRAMES.profit - 273 ? null : (
					<div
						style={{
							position: 'absolute',
							top: 860,
							left: 0,
							width: '100%',
							textAlign: 'center',
							fontFamily: FONT,
							fontSize: 120,
							fontWeight: 800,
							color: THEME.ink,
							lineHeight: 1,
							letterSpacing: '0.08em',
							transform: `scale(${interpolate(wordS, [0, 1], [1.15, 1])})`,
						}}
					>
						PROFIT
					</div>
				)}
			</ContentExit>
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- S7
// "Twenty-four dollars. Once. Link in bio." (11.78-14.70 s, film
// f353-510). Screen: the price message, one phrase. Each element
// arrives ON its word: "$24" at f0, "Once." on "once" (film f372,
// local f19), "LINK IN BIO" pill on "Link" (film f421, local f68).
// No logo, no product name — cut per the 2026-12-08 02:01 note;
// the Bug already carries the brand. The price card holds through
// the 2 s tail so the viewer has time to act.
export const S7Price: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const priceS = slam(f, fps, 0);
	const onceS = slam(f, fps, WORD_FRAMES.once - 353);
	const pillS = slam(f, fps, WORD_FRAMES.link - 353);
	return (
		<AbsoluteFill>
			<Bg />
			<Bug />
			<ContentExit duration={157}>
				<div
					style={{
						position: 'absolute',
						top: 360,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: FONT,
						fontSize: 320,
						fontWeight: 800,
						color: THEME.accent,
						lineHeight: 1,
						transform: `scale(${interpolate(priceS, [0, 1], [1.2, 1])})`,
					}}
				>
					$24
				</div>
				{f < WORD_FRAMES.once - 353 ? null : (
					<div
						style={{
							position: 'absolute',
							top: 760,
							left: 0,
							width: '100%',
							textAlign: 'center',
							fontFamily: FONT,
							fontSize: 100,
							fontWeight: 800,
							color: THEME.ink,
							lineHeight: 1,
							transform: `scale(${interpolate(onceS, [0, 1], [1.15, 1])})`,
						}}
					>
						Once.
					</div>
				)}
				{f < WORD_FRAMES.link - 353 ? null : (
					<div
						style={{
							position: 'absolute',
							top: 960,
							left: 0,
							width: '100%',
							display: 'flex',
							justifyContent: 'center',
							transform: `scale(${interpolate(pillS, [0, 1], [0.6, 1])})`,
						}}
					>
						<div
							style={{
								backgroundColor: THEME.accent,
								color: THEME.cream,
								borderRadius: 999,
								padding: '24px 56px',
								fontFamily: FONT,
								fontSize: 56,
								fontWeight: 800,
								letterSpacing: '0.06em',
								boxShadow: '0 14px 34px rgba(37,107,66,0.35)',
								whiteSpace: 'nowrap',
							}}
						>
							LINK IN BIO
						</div>
					</div>
				)}
			</ContentExit>
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};
