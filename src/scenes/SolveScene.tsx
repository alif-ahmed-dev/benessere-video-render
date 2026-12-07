// SCENE 3 — SOLVE / PRODUCT ARRIVES (cream, 84f = 6.3-9.1s).
// V12 plan §4: chaos collapses into ONE spreadsheet. The tracker opens
// — Dashboard face (light glass card, real tab names + real totals),
// 8 tab chips fan out. Measured voice round 6: One f238, spreadsheet
// f241, Every rent f259, bill f283, repair f304. Card flips to the
// Dashboard face ON "spreadsheet" (scene-local f3); the whoosh (f236)
// is the ONLY whoosh — chaos -> card. The match-cut collapse IS the
// versus beat (scattered red badges -> one file); no separate versus
// scene. Round 6 (fix 9): the product name "Small Landlord Rental
// Tracker" is ON the dashboard card (under DASHBOARD). Round 6
// (fix 10): the Expenses chip flashes ON "Every bill" (f283-296) and
// the Repair Log chip flashes ON "Every repair" (f304-320). Round 2
// (B3): headline shrunk into the x safe zone (80px); card enlarged
// ~10% (700 -> 770 wide) and the composition shifted down to fill the
// empty bottom third. Card content unchanged.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {CONFIG} from '../config';
import {Bg, Bug, ContentExit, FaceHead, FaceRow, GlassCard, Grade, Grain, slam, Vignette} from '../primitives';
import {THEME} from '../theme';

export const SolveScene: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {solve} = CONFIG;
	const face = solve.faces[0];
	// Card collapses in from 1.25x with the whoosh, then flips (gentle
	// 25deg turn-in) ON "spreadsheet" (scene-local f3).
	const collapse = slam(f, fps, 0);
	const flip = interpolate(f, [3, 9], [25, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.out(Easing.quad),
	});
	const headS = slam(f, fps, 0);
	const subS = slam(f, fps, 10); // "EVERY DOLLAR, SEEN." f248
	const rowAt = [7, 21, 45, 66]; // film f245/259/283/304 — on spreadsheet/rent/bill/repair
	const grow = interpolate(f, [0, 120], [1, 1.03]); // V14: scene 120f
	const breathe = 1 + Math.sin(f / 22) * 0.012;
	return (
		<AbsoluteFill>
			<Bg />
			<Bug />
			<ContentExit duration={120}>
				<div
					style={{
						position: 'absolute',
						top: 400,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: THEME.font,
						lineHeight: 1.05,
					}}
				>
					<div
						style={{
							fontSize: 74,
							fontWeight: 800,
							color: THEME.ink,
							transform: `scale(${interpolate(headS, [0, 1], [1.15, 1])})`,
							whiteSpace: 'nowrap',
						}}
					>
						ONE SPREADSHEET.
					</div>
					<div
						style={{
							fontSize: 50,
							fontWeight: 800,
							color: THEME.accent,
							letterSpacing: '0.06em',
							marginTop: 14,
							opacity: interpolate(subS, [0, 1], [0, 1]),
							transform: `translateY(${interpolate(subS, [0, 1], [30, 0])}px)`,
						}}
					>
						EVERY DOLLAR, SEEN.
					</div>
				</div>
				{/* the Dashboard face — light glass card, real totals.
				    Round 4 (fix I): enlarged (770 -> 800 wide, left
				    155 -> 140, so it still ends at x940) and shifted
				    down (top 660 -> 690) to re-centre the scene; the
				    footer moves into the bottom band (see below). */}
				<div
					style={{
						position: 'absolute',
						left: 140,
						top: 690,
						width: 800,
						transform: `scale(${interpolate(collapse, [0, 1], [1.25, 1]) * grow * breathe}) rotateY(${flip}deg)`,
						transformOrigin: 'center',
					}}
				>
					<GlassCard>
						<div style={{padding: 30}}>
							<FaceHead txt={face.head} />
							{/* Round 6 (fix 9): the product name ON the
							    dashboard card, under DASHBOARD. */}
							<div
								style={{
									fontFamily: THEME.font,
									fontSize: 30,
									fontWeight: 700,
									color: THEME.grey,
									marginBottom: 16,
									letterSpacing: '0.02em',
								}}
							>
								Small Landlord Rental Tracker
							</div>
							{face.rows?.map((r, i) => (
								<FaceRow
									key={i}
									label={r.label}
									val={r.val}
									at={rowAt[i]}
									hot={r.hot}
								/>
							))}
						</div>
					</GlassCard>
				</div>
				{/* 8 tab chips fan out below the card, 6f stagger.
				    Round 6 (fix 10): the Expenses chip (i=3) flashes
				    ON "Every bill" (scene-local f45-58 = film f283-296)
				    and the Repair Log chip (i=5) flashes ON "Every
				    repair" (scene-local f66-82 = film f304-320) — the
				    words finally have a visual. */}
				<div
					style={{
						position: 'absolute',
						top: 1260,
						left: 90,
						width: 900,
						display: 'flex',
						flexWrap: 'wrap',
						justifyContent: 'center',
						gap: 14,
					}}
				>
					{face.tabs?.map((t, i) => {
						const at = 15 + i * 6;
						if (f < at) return null;
						const s = slam(f, fps, at);
						const hot =
							(i === 3 && f >= 45 && f <= 58) ||
							(i === 5 && f >= 66 && f <= 82);
						return (
							<div
								key={i}
								style={{
									backgroundColor: hot
										? THEME.accent
										: i === 1
											? THEME.accent
											: 'rgba(255,255,255,0.85)',
									color: hot || i === 1 ? THEME.cream : THEME.ink,
									border: `1px solid ${THEME.line}`,
									borderRadius: 999,
									padding: '12px 26px',
									fontFamily: THEME.font,
									fontSize: 30,
									fontWeight: 700,
									boxShadow: hot
										? '0 0 30px rgba(126,217,87,0.55)'
										: '0 10px 24px rgba(30,91,58,0.14)',
									transform: `scale(${interpolate(s, [0, 1], [0.6, 1]) * (hot ? 1.12 : 1)})`,
									whiteSpace: 'nowrap',
								}}
							>
								{t}
							</div>
						);
					})}
				</div>
				{/* footer — round 4 (fix J): contrast bumped (grey ->
				    ink, weight 700 -> 800) so it reads at feed size;
				    and round 4 (fix I): moved into the bottom band
				    (top 1460 -> 1560, secondary footer, below the
				    y1500 safe-zone edge by design). */}
				<div
					style={{
						position: 'absolute',
						top: 1560,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: THEME.font,
						fontSize: 36,
						fontWeight: 800,
						color: THEME.ink,
						opacity: interpolate(f, [60, 66], [0, 1], {
							extrapolateLeft: 'clamp',
							extrapolateRight: 'clamp',
						}),
					}}
				>
					8 tabs · one file · Google Sheets + Excel
				</div>
			</ContentExit>
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};
