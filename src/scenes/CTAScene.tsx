// SCENE 6 — CTA + SHOWCASE (cream, 384f = 17.2-30.0s). // round 6: was 378f, moved -6f/+6f with the splice
// V12 plan §4: $24 slam, cover, leaf logo reveal, LINK IN BIO.
// Measured voice round 6: $24 f523 (scene-local f7), Link f542 (f26),
// bio ends f565. The Result beat folds in here (plan re-timing — the
// new line "Every dollar, seen." runs f573-615, so the proof widgets
// pop ON it at f573/582/593 and the logo comes in at f640, ON the
// closing line "See every dollar." (round 4, fix E; round 6 re-time:
// closing line at film f640-680, voice ends f688 now). The riser
// J-cut sits at f512, 11f before the $24 slam.
// $24 is brand sans Montserrat (round 6, fix 11 — the serif variant's
// verdict is in; Playfair is gone from the project). In brand dark
// green #1E5B3A, NOT the plan's bright green: bright #7ED957 on cream
// measures ~1.9:1 contrast and is unreadable; dark green keeps the
// price legible and the bright green lives in the glow + chips instead
// (deviation logged in BUILD-REPORT.md). The $24 pulses gently on a
// loop from f700 (round 6, fix 8 — tail motion). Logo reveal: beam
// sweep, hold f640-900 (260f). The closing words "See every dollar."
// sit inside the logo lockup (round 6, fix 8), popping word by word
// ON the spoken words (f640/645/663). The occupancy line is GONE
// (round 6, fix 12 — dropped, not spoken or connected). Small print
// (both lines) at f700. Tail beats (round 6, fix 8): small print
// f700, chip re-pops f740/750/760, cover micro-sweep f800-830, leaf
// pulses f840-850 and f880-890. Round 2 (B6/B7): corrected cover art
// (film figures $21,150 / $19,185, leaf mark, no tagline); footer
// stack lifted ~70px so the small print clears the bottom edge.
// Beam sweep uses three.js smoothstep (§13.9) via mapLinear.
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CONFIG} from '../config';
import {mapLinear, smoothstep} from '../math';
import {Bg, Bug, Grade, Grain, pop, SansWord, slam, Vignette} from '../primitives';
import {THEME} from '../theme';

export const CTAScene: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {cta, proof, url, brand} = CONFIG;
	const cam = interpolate(f, [0, 180], [1, 1.03]); // V14: scene 180f
	const coverS = slam(f, fps, cta.coverAt);
	const linkS = slam(f, fps, cta.linkAt);
	const logoS = interpolate(f, [cta.logoAt, cta.logoAt + 12], [0.5, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	// Beam sweep across the logo (light sweep, 20f) — smoothstep eased.
	const sweepT = smoothstep(
		interpolate(f, [cta.logoAt, cta.logoAt + 20], [0, 1], {
			extrapolateLeft: 'clamp',
			extrapolateRight: 'clamp',
		}),
	);
	const sweep = mapLinear(sweepT, 0, 1, -220, 220);
	const breathe = 1 + Math.sin(f / 22) * 0.012;
	const driftY = Math.sin(f / 30) * 4;
	// Round 6 (fix 8): the leaf pulses TWICE in the tail — at
	// scene-local f324-334 (film f840-850) plus f364-374 (film
	// f880-890), so the last third has two late arrivals.
	const leafPulse = interpolate(f, [324, 329, 334, 364, 369, 374], [1, 1.08, 1, 1, 1.08, 1], { // round 6: leaf pulse 1 was [345,350,355] (film f867-877), now [324,329,334] (film f840-850)
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	// Round 6 (fix 8): a second light sweep across the cover late in
	// the tail (scene-local f284-314 = film f800-830) — cover micro-motion.
	const coverSweepT = smoothstep(
		interpolate(f, [284, 314], [0, 1], {
			extrapolateLeft: 'clamp',
			extrapolateRight: 'clamp',
		}),
	);
	const coverSweepX = mapLinear(coverSweepT, 0, 1, -200, 980);
	// Round 6 (fix 8): chip re-pop — each proof chip pulses once more
	// late in the tail (scene-local f224/234/244 = film f740/750/760),
	// staggered, so the proof row moves again after the voice ends.
	const repopAt = [224, 234, 244];
	const repop = (at: number) => 1 + 0.12 * Math.max(0, 1 - Math.abs(f - at) / 12);
	// Ken Burns on the cover — capped at 1.01: at 1.06 the zoom cropped
	// the cover's own edge text ("Sample data included", f650 still).
	const kb = interpolate(f, [0, 180], [1, 1.01], { // V14: scene 180f
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.inOut(Easing.quad),
	});
	const chips = [
		{txt: '$21,150 collected', at: proof.at[0]},
		{txt: '94%', at: proof.at[1]},
		{txt: '$2,015 profit', at: proof.at[2]},
	];
	return (
		<AbsoluteFill style={{transform: `scale(${cam})`}}>
			<Bg />
			<Bug />
			{/* cover art — 16:9, never stretched (880x495 = same ratio) */}
			{f < cta.coverAt ? null : (
				<div
					style={{
						position: 'absolute',
						top: 280 + driftY,
						left: 100,
						width: 880,
						height: 495,
						borderRadius: 28,
						overflow: 'hidden',
						border: `2px solid ${THEME.line}`,
						boxShadow: '0 30px 70px rgba(30,91,58,0.22)',
						transform: `scale(${interpolate(coverS, [0, 1], [0.92, 1])})`,
					}}
				>
					<Img
						src={staticFile(cta.cover)}
						style={{
							width: '100%',
							height: '100%',
							objectFit: 'cover',
							transform: `scale(${kb})`,
						}}
					/>
					{/* round 6 (fix 8): second light sweep across the
					    cover, film f800-830 — cover micro-motion. */}
					{f < 284 || f > 314 ? null : (
						<div
							style={{
								position: 'absolute',
								top: 0,
								left: coverSweepX,
								width: 90,
								height: 495,
								background:
									'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)',
								transform: 'skewX(-18deg)',
								pointerEvents: 'none',
							}}
						/>
					)}
				</div>
			)}
			{/* $24 — brand sans Montserrat payoff (round 6, fix 11),
			    slams ON "Twenty-four" (film f523). Pulse loop from
			    scene-local f184 (film f700) — gentle tail motion. */}
			<SansWord txt="$24" at={cta.priceAt} size={210} color="ink" top={820} maxScale={1.25} pulseLoopFrom={184} />
			<div
				style={{
					position: 'absolute',
					top: 1050,
					left: 0,
					width: '100%',
					textAlign: 'center',
					fontFamily: THEME.font,
					fontSize: 42,
					fontWeight: 700,
					color: THEME.grey,
					opacity: interpolate(pop(f, fps, cta.priceAt + 10), [0, 1], [0, 1]),
				}}
			>
				one-time · Google Sheets + Excel
			</div>
			{/* LINK IN BIO — ON "Link" (film f542) */}
			{f < cta.linkAt ? null : (
				<div
					style={{
						position: 'absolute',
						top: 1150,
						left: 0,
						width: '100%',
						display: 'flex',
						justifyContent: 'center',
						transform: `scale(${interpolate(linkS, [0, 1], [1.3, 1])}) translateY(${interpolate(linkS, [0, 1], [60, 0])}px)`,
					}}
				>
					<div
						style={{
							backgroundColor: THEME.darkGreen,
							color: THEME.cream,
							borderRadius: 999,
							padding: '18px 44px',
							fontFamily: THEME.font,
							fontSize: 64,
							fontWeight: 800,
							letterSpacing: '0.08em',
							boxShadow: '0 14px 34px rgba(30,91,58,0.35)',
							whiteSpace: 'nowrap',
						}}
					>
						LINK IN BIO
					</div>
				</div>
			)}
			<div
				style={{
					position: 'absolute',
					top: 1300,
					left: 0,
					width: '100%',
					textAlign: 'center',
					fontFamily: THEME.font,
					fontSize: 44,
					fontWeight: 700,
					color: THEME.accent,
					opacity: interpolate(pop(f, fps, cta.linkAt + 13), [0, 1], [0, 1]),
				}}
			>
				{url}
			</div>
			{/* Result recap — proof widget chips (folded into the CTA
			    showcase because the measured voice ends at f688).
			    They pop ON "Every dollar, seen." — film f573/582/593. */}
			<div
				style={{
					position: 'absolute',
					top: 1400,
					left: 0,
					width: '100%',
					display: 'flex',
					justifyContent: 'center',
					gap: 16,
				}}
			>
				{chips.map((c, i) => {
					if (f < c.at) return null;
					const s = slam(f, fps, c.at);
					return (
						<div
							key={i}
							style={{
								backgroundColor: 'rgba(255,255,255,0.85)',
								border: `2px solid ${THEME.line}`,
								borderRadius: 999,
								padding: '14px 28px',
								fontFamily: THEME.font,
								fontSize: 36,
								fontWeight: 800,
								color: THEME.ink,
								boxShadow: '0 10px 24px rgba(30,91,58,0.14)',
								transform: `scale(${interpolate(s, [0, 1], [0.6, 1]) * repop(repopAt[i])})`,
								whiteSpace: 'nowrap',
							}}
						>
							{c.txt}
						</div>
					);
				})}
			</div>
			{/* round 6 (fix 12): the occupancy line is DROPPED — it
			    was never spoken and never connected to a story beat.
			    (Round 4 had it arriving late in the tail; it is gone
			    now, not moved.) */}
			{/* logo lockup — beam sweep reveal at f640 (round 4, fix E:
			    ON the closing line "See"), hold to f900. Round 6
			    (fix 8): the closing words "See every dollar." sit
			    inside the lockup, under the leaf, popping word by
			    word ON the spoken words (film f640/645/663). Lockup
			    top 1510 -> 1480 to fit them. Round 2 (B7): footer
			    stack lifted ~70px (top 1580 -> 1510). */}
			{f < cta.logoAt ? null : (
				<div
					style={{
						position: 'absolute',
						top: 1480,
						left: 0,
						width: '100%',
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						gap: 12,
					}}
				>
					<div style={{position: 'relative', transform: `scale(${logoS * breathe * leafPulse})`}}>
						<Img src={staticFile(cta.logo)} style={{width: 170, height: 170}} />
						{/* beam sweep: a light band crossing the leaf */}
						<div
							style={{
								position: 'absolute',
								top: 0,
								left: sweep,
								width: 60,
								height: 170,
								background:
									'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)',
								transform: 'skewX(-18deg)',
								pointerEvents: 'none',
							}}
						/>
					</div>
					{/* closing words — pop ON the spoken words */}
					<div
						style={{
							display: 'flex',
							gap: 14,
							fontFamily: THEME.font,
							fontSize: 40,
							fontWeight: 800,
							color: THEME.ink,
						}}
					>
						{[
							{txt: 'See', at: 120}, // V14: RMS onset 26.00 s
							{txt: 'every', at: 137}, // V14: RMS onset 26.55 s
							{txt: 'dollar.', at: 148}, // V14: RMS onset 26.94 s
						].map((w) => {
							if (f < w.at) return null;
							const s = slam(f, fps, w.at);
							return (
								<span
									key={w.txt}
									style={{
										transform: `scale(${interpolate(s, [0, 1], [1.3, 1])}) translateY(${interpolate(s, [0, 1], [20, 0])}px)`,
										display: 'inline-block',
									}}
								>
									{w.txt}
								</span>
							);
						})}
					</div>
					<div
						style={{
							fontFamily: THEME.font,
							fontSize: 34,
							fontWeight: 800,
							letterSpacing: '0.2em',
							color: THEME.ink,
							opacity: interpolate(f, [cta.logoAt + 6, cta.logoAt + 16], [0, 1], {
								extrapolateLeft: 'clamp',
								extrapolateRight: 'clamp',
							}),
						}}
					>
						{brand.toUpperCase()}
					</div>
				</div>
			)}
			{/* small print — both lines, at f700 (round 6, fix 8:
			    scene-local f184, after the closing line, so the tail
			    has a late arrival). Round 2 (B7): lifted ~70px (top
			    1830 -> 1760) so it clears the bottom edge; round 6
			    moves it to 1790 for the taller lockup. */}
			{f < cta.printAt ? null : (
				<div
					style={{
						position: 'absolute',
						top: 1790,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: THEME.font,
						fontSize: 26,
						fontWeight: 400,
						color: THEME.grey,
						lineHeight: 1.5,
						opacity: interpolate(f, [cta.printAt, cta.printAt + 8], [0, 1], {
							extrapolateLeft: 'clamp',
							extrapolateRight: 'clamp',
						}),
					}}
				>
					Sample data · example
					<br />
					Record-keeping tool, not tax advice
				</div>
			)}
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};
