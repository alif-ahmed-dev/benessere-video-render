// SCENE 4 — MAGIC 1: BAR CHART RISE (dark glass, 140f = 10.7-15.4s). // round 6: was 138f, moved -7f/+2f with the splice
// V12 plan §4 + §3: real monthly rent collected Jan-Jun 2026.
// Bars rise left->right, 5f stagger, 20f draw each; heights EXACTLY
// proportional (baseline zero): $3,750 -> 530px, $2,400 -> 339px.
// $21,150 count-up is STEPPED (round 6, fix 1): $0->$21,000 by "$21"
// end (film f338) then $21,000->$21,150 by ",150" end (film f376) —
// the final value displays AT the number word's end, and the shown
// number agrees with the spoken number throughout. June bar gets the
// red edge + the ONE callout "Oak: $0" (scene-local f75 = film f397).
// 94% chip pops 20f BEFORE "94" (scene-local f63 = film f385, word
// f405; round-2 verdict B4 — earlier entry so it is visible in the
// hero still). Dark glass #0B0F0C, one hero colour (bright green), gold
// NOT used (June dip is the story). Round 2 (B4): the glass panel
// border is DROPPED — bars sit open on the dark background with a
// baseline rule (B5 keeps the glass panel, so the two data scenes no
// longer share a frame); bars enlarged (480 -> 530px) and the
// composition moved down; small print inside the safe zone.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {CONFIG} from '../config';
import {Bug, ContentExit, DarkGlassBg, Grade, Grain, slam, SmallPrint, Vignette} from '../primitives';
import {THEME} from '../theme';

const MAX_H = 530;

export const BarChartScene: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {bars} = CONFIG;
	const cam = interpolate(f, [0, 140], [1, 1.03]); // round 6: scene 140f
	// Count-up $0 -> $21,150, STEPPED (round 6, fix 1): phase 1 races
	// $0->$21,000 by "$21" end (scene-local f16 = film f338), phase 2
	// creeps $21,000->$21,150 by ",150" end (scene-local f54 = film
	// f376). The shown number agrees with the spoken number throughout;
	// the final value displays AT the number word's end. LINEAR within
	// each phase (honest count), formatted with a thousands comma.
	const PHASE1_END = 16; // scene-local: "$21" ends (film f338)
	const counted =
		f < PHASE1_END
			? Math.round(
					interpolate(f, [bars.totalAt, PHASE1_END], [0, 21000], {
						extrapolateLeft: 'clamp',
						extrapolateRight: 'clamp',
					}),
				)
			: Math.round(
					interpolate(
						f,
						[PHASE1_END, bars.totalAt + bars.totalFrames],
						[21000, bars.total],
						{
							extrapolateLeft: 'clamp',
							extrapolateRight: 'clamp',
						},
					),
				);
	const kickS = slam(f, fps, 0);
	const chipS = slam(f, fps, bars.pctAt);
	const callS = slam(f, fps, 75);
	return (
		<AbsoluteFill style={{transform: `scale(${cam})`}}>
			<DarkGlassBg />
			<Bug light />
			<ContentExit duration={140}>
				<div
					style={{
						position: 'absolute',
						top: 280,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: THEME.font,
						fontSize: 44,
						fontWeight: 800,
						letterSpacing: '0.3em',
						color: THEME.bright,
						transform: `scale(${interpolate(kickS, [0, 1], [0.7, 1])})`,
					}}
				>
					RENT, MONTH BY MONTH
				</div>
				{/* the count-up — rides the bar rise */}
				<div
					style={{
						position: 'absolute',
						top: 360,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: THEME.font,
						fontSize: 150,
						fontWeight: 800,
						color: THEME.bright,
						lineHeight: 1,
						fontVariantNumeric: 'tabular-nums',
						textShadow: '0 0 60px rgba(126,217,87,0.4)',
					}}
				>
					${counted.toLocaleString('en-US')}
				</div>
				<div
					style={{
						position: 'absolute',
						top: 530,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: THEME.font,
						fontSize: 40,
						fontWeight: 700,
						color: 'rgba(253,251,246,0.7)',
					}}
				>
					rent collected · Jan–Jun 2026
				</div>
				{/* the bars, open on the dark background (round 2, B4:
				    glass panel border dropped; a baseline rule grounds
				    them). Bar bottoms sit at container y580. */}
				<div style={{position: 'absolute', left: 90, top: 694, width: 900}}>
					<div
						style={{
							height: 620,
							position: 'relative',
							display: 'flex',
							alignItems: 'flex-end',
							justifyContent: 'center',
							gap: 26,
						}}
					>
						{bars.values.map((v, i) => {
							const start = 5 + i * 5;
							const h = Math.round((v / 3750) * MAX_H);
							const p = interpolate(f, [start, start + 20], [0, 1], {
								extrapolateLeft: 'clamp',
								extrapolateRight: 'clamp',
								easing: Easing.out(Easing.quad),
							});
							const isJun = i === 5;
							const landed = f >= start + 20;
							return (
								<div
									key={i}
									style={{
										display: 'flex',
										flexDirection: 'column',
										alignItems: 'center',
										justifyContent: 'flex-end',
										gap: 10,
										height: MAX_H + 90,
									}}
								>
									<div
										style={{
											fontFamily: THEME.font,
											fontSize: 28,
											fontWeight: 800,
											color: isJun ? THEME.red : THEME.cream,
											opacity: landed ? 1 : 0,
											whiteSpace: 'nowrap',
										}}
									>
										${v.toLocaleString('en-US')}
									</div>
									<div
										style={{
											width: 104,
											height: Math.max(2, h * p),
											backgroundColor: isJun ? 'rgba(214,69,69,0.85)' : THEME.accent,
											border: isJun
												? `3px solid ${THEME.red}`
												: `1px solid rgba(126,217,87,0.5)`,
											borderRadius: '14px 14px 0 0',
											boxShadow: isJun
												? '0 0 28px rgba(214,69,69,0.5)'
												: '0 0 28px rgba(126,217,87,0.25)',
										}}
									/>
									<div
										style={{
											fontFamily: THEME.font,
											fontSize: 30,
											fontWeight: 700,
											color: isJun ? THEME.red : 'rgba(253,251,246,0.7)',
										}}
									>
										{bars.months[i]}
									</div>
								</div>
							);
						})}
						{/* baseline rule under the bars AND the month labels.
						    Round 3 (QA): at top 612 it struck THROUGH the
						    month labels (labels end ~y620 in container
						    coords) — impeccable #36, text covered by
						    another element. Now 6px below the container,
						    clear of the labels, above the 94% chip. */}
						<div
							style={{
								position: 'absolute',
								left: 0,
								right: 0,
								top: 626,
								height: 3,
								backgroundColor: 'rgba(255,255,255,0.28)',
							}}
						/>
					</div>
				</div>
				{/* callout 1 of 2: the June dip is the story */}
				{f < 75 ? null : (
					<div
						style={{
							position: 'absolute',
							top: 590,
							left: 0,
							width: '100%',
							display: 'flex',
							justifyContent: 'center',
							transform: `scale(${interpolate(callS, [0, 1], [0.6, 1])})`,
						}}
					>
						<div
							style={{
								backgroundColor: THEME.red,
								color: '#fff',
								borderRadius: 999,
								padding: '12px 32px',
								fontFamily: THEME.font,
								fontSize: 38,
								fontWeight: 800,
								boxShadow: '0 14px 34px rgba(214,69,69,0.4)',
								whiteSpace: 'nowrap',
							}}
						>
							Oak: $0
						</div>
					</div>
				)}
				{/* 94% chip — pops 20f BEFORE "94" (film f385, word f405) */}
				{f < bars.pctAt ? null : (
					<div
						style={{
							position: 'absolute',
							top: 1360,
							left: 0,
							width: '100%',
							display: 'flex',
							justifyContent: 'center',
							transform: `scale(${interpolate(chipS, [0, 1], [0.6, 1])})`,
						}}
					>
						<div
							style={{
								backgroundColor: THEME.bright,
								color: THEME.dark,
								borderRadius: 999,
								padding: '16px 44px',
								fontFamily: THEME.font,
								fontSize: 52,
								fontWeight: 800,
								boxShadow: '0 0 50px rgba(126,217,87,0.45)',
								whiteSpace: 'nowrap',
							}}
						>
							94% COLLECTED
						</div>
					</div>
				)}
				<SmallPrint txt="Sample data · example" top={1470} dark />
				{/* bottom-band footer (round 4, fix I): secondary only —
				    the due/overdue pair that reconciles the count-up
				    ($22,500 due − $21,150 collected = $1,350 overdue).
				    Below the y1500 safe-zone edge by design. */}
				<div
					style={{
						position: 'absolute',
						top: 1580,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: THEME.font,
						fontSize: 30,
						fontWeight: 400,
						color: 'rgba(253,251,246,0.55)',
					}}
				>
					Rent due $22,500 · Overdue $1,350
				</div>
			</ContentExit>
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};
