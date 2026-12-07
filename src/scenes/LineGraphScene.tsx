// SCENE 5 — MAGIC 2: LINE GRAPH DRAW (dark glass, 54f = 15.4-17.2s). // round 6: was 55f, moved -5f/+1f with the splice
// V12 plan §4 + §3: rent line ($3,750 flat, then the June dip to
// $2,400) + grey expense line ($3,040-$3,520) draw through the REAL
// monthly points only (baseline zero, y range 0-4,500 — round 2, B5:
// YMAX 4000 -> 4500 so the profit labels clear the panel top edge).
// A glowing dot leads the rent draw. Total $2,015 counts up STEPPED
// (round 6, fix 1): $0->$2,000 by "$2" end (film f471) then
// $2,000->$2,015 by ",015" end (film f494); the "total profit" label
// stays hidden until the count lands (fix 1). The draws are FAST now
// (round 6, fix 5): rent [0,15], expenses [3,18] — the chart completes
// within ~0.5s of the scene start (was 40-50f). The monthly profit
// values moved OFF the chart (round 6, fix 5 — the $ labels sat on
// the flat rent line and read as its values) onto the Money Stacks
// below, and the grey expenses line's endpoints are labelled $3,040.
// Callout 2 of 2: JUNE DIPS at the dip (scene-local f18). Money Stacks
// (plan §6): the 6 mini profit stacks under the chart, heights
// proportional, June below the zero line in red. The profit
// reconciliation is explicit under the total (round 6, fix 6):
// "Collected $21,150 - Expenses $19,185 + $50 late fee (Mar) =
// $2,015 profit". Dot position uses three.js math by name (§13.9):
// mapLinear / inverseLerp — the same arithmetic as the hand-rolled lerp.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {CONFIG} from '../config';
import {inverseLerp, mapLinear} from '../math';
import {Bug, ContentExit, DarkGlassBg, GlassCard, Grade, Grain, slam, SmallPrint, Vignette} from '../primitives';
import {THEME} from '../theme';

const PLOT_W = 800;
const PLOT_H = 400;
const X0 = 50;
const YMAX = 4500;
const yOf = (v: number) => PLOT_H - (v / YMAX) * PLOT_H;
const xOf = (i: number) => X0 + (i * (PLOT_W - 40)) / 5;

const pathOf = (vals: number[]) =>
	vals.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i)} ${yOf(v)}`).join(' ');

// Dot position along the rent line at draw progress p (0-1), easing
// through the 6 points (slow-down at the June dip: last segment takes
// longer — progress is eased with in-out so the tip lingers at the dip).
const dotAt = (vals: number[], p: number) => {
	const seg = Math.min(4, Math.floor(p * 5));
	const t = inverseLerp(seg / 5, (seg + 1) / 5, p);
	const x = mapLinear(t, 0, 1, xOf(seg), xOf(seg + 1));
	const y = mapLinear(t, 0, 1, yOf(vals[seg]), yOf(vals[seg + 1]));
	return {x, y, seg};
};

export const LineGraphScene: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const {line} = CONFIG;
	const kickS = slam(f, fps, 0);
	// Round 6 (fix 5): FAST draws — the chart completes within ~0.5s
	// of the scene start (rent 15f, expenses 18f; was 40f/50f, so the
	// chart finished near the scene's end).
	const rentP = interpolate(f, [0, 15], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.inOut(Easing.quad),
	});
	const expP = interpolate(f, [3, 18], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.inOut(Easing.quad),
	});
	const dot = dotAt(line.rent, rentP);
	// Total profit count-up, STEPPED (round 6, fix 1): phase 1 races
	// $0->$2,000 by "$2" end (scene-local f9 = film f471), phase 2
	// creeps $2,000->$2,015 by ",015" end (scene-local f32 = film
	// f494). The final value displays AT the number word's end.
	const PHASE1_END = 9; // scene-local: "$2" ends (film f471)
	const total =
		f < PHASE1_END
			? Math.round(
					interpolate(f, [line.totalAt, PHASE1_END], [0, 2000], {
						extrapolateLeft: 'clamp',
						extrapolateRight: 'clamp',
					}),
				)
			: Math.round(
					interpolate(
						f,
						[PHASE1_END, line.totalAt + line.totalFrames],
						[2000, line.total],
						{
							extrapolateLeft: 'clamp',
							extrapolateRight: 'clamp',
						},
					),
				);
	const dipS = slam(f, fps, 18);
	const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
	return (
		<AbsoluteFill>
			<DarkGlassBg />
			<Bug light />
			<ContentExit duration={135}>
				<div
					style={{
						position: 'absolute',
						top: 260,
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
					RENT vs EXPENSES
				</div>
				{/* legend — Rent (green) and Expenses (grey). Round 6
				    (fix 5): the third item ("$710 · monthly profit") is
				    gone with the chart profit labels — the monthly profit
				    values live on the Money Stacks below now. */}
				<div
					style={{
						position: 'absolute',
						top: 340,
						left: 0,
						width: '100%',
						display: 'flex',
						justifyContent: 'center',
						gap: 40,
						fontFamily: THEME.font,
						fontSize: 32,
						fontWeight: 700,
						color: 'rgba(253,251,246,0.75)',
					}}
				>
					<span>
						<span style={{color: THEME.bright}}>●</span> Rent
					</span>
					<span>
						<span style={{color: THEME.mist}}>●</span> Expenses
					</span>
				</div>
				{/* the glass chart panel (kept — B4 drops its border, B5 keeps it) */}
				<div style={{position: 'absolute', left: 90, top: 420, width: 900}}>
					<GlassCard dark>
						<div style={{height: 510, padding: '30px 30px 10px', position: 'relative'}}>
							<svg width={840} height={PLOT_H + 60} viewBox={`0 0 840 ${PLOT_H + 60}`}>
								{/* gridlines */}
								{[0, 1000, 2000, 3000, 4000].map((v) => (
									<line
										key={v}
										x1={20}
										x2={830}
										y1={yOf(v)}
										y2={yOf(v)}
										stroke="rgba(255,255,255,0.10)"
										strokeWidth={2}
									/>
								))}
								{/* expense line (grey, draws second; round 2, B5:
								    thickened 5 -> 7 and brightened so it reads
								    as a line, not a gridline) */}
								<path
									d={pathOf(line.expenses)}
									fill="none"
									stroke={THEME.mistBright}
									strokeWidth={7}
									strokeLinecap="round"
									pathLength={100}
									strokeDasharray="100"
									strokeDashoffset={100 - expP * 100}
								/>
								{/* rent line (bright green, glowing, draws first) */}
								<path
									d={pathOf(line.rent)}
									fill="none"
									stroke={THEME.bright}
									strokeWidth={6}
									strokeLinecap="round"
									pathLength={100}
									strokeDasharray="100"
									strokeDashoffset={100 - rentP * 100}
									style={{filter: 'drop-shadow(0 0 10px rgba(126,217,87,0.7))'}}
								/>
								{/* glowing dot leading the rent draw */}
								<circle
									cx={dot.x}
									cy={dot.y}
									r={13}
									fill={THEME.bright}
									style={{filter: 'drop-shadow(0 0 14px rgba(126,217,87,0.9))'}}
								/>
								{/* expenses line endpoint labels (round 6,
								    fix 5): the grey line starts and ends at
								    $3,040 — labelled so it reads as a line
								    with values, not a gridline. Start label
								    with the draw (f3), end label when the
								    draw completes (f18). */}
								{f >= 3 ? (
									<text
										x={xOf(0)}
										y={yOf(line.expenses[0]) - 25}
										fill={THEME.mistBright}
										fontSize={26}
										fontWeight={700}
										fontFamily="Montserrat, sans-serif"
										textAnchor="middle"
									>
										$3,040
									</text>
								) : null}
								{f >= 18 ? (
									<text
										x={830}
										y={yOf(line.expenses[5]) - 25}
										fill={THEME.mistBright}
										fontSize={26}
										fontWeight={700}
										fontFamily="Montserrat, sans-serif"
										textAnchor="end"
									>
										$3,040
									</text>
								) : null}
								{/* month labels */}
								{months.map((m, i) => (
									<text
										key={m}
										x={xOf(i)}
										y={PLOT_H + 44}
										fill="rgba(253,251,246,0.7)"
										fontSize={28}
										fontWeight={700}
										fontFamily="Montserrat, sans-serif"
										textAnchor="middle"
									>
										{m}
									</text>
								))}
							</svg>
							{/* Round 6 (fix 5): the monthly profit $ labels
							    are OFF the chart — they sat on the flat rent
							    line and read as its values. The values live
							    on the Money Stacks below now. */}
							{/* callout 2 of 2: JUNE DIPS */}
							{f < 18 ? null : (
								<div
									style={{
										position: 'absolute',
										left: 560,
										top: 330,
										backgroundColor: THEME.red,
										color: '#fff',
										borderRadius: 999,
										padding: '10px 28px',
										fontFamily: THEME.font,
										fontSize: 36,
										fontWeight: 800,
										boxShadow: '0 14px 34px rgba(214,69,69,0.4)',
										transform: `scale(${interpolate(dipS, [0, 1], [0.6, 1])})`,
										whiteSpace: 'nowrap',
									}}
								>
									JUNE DIPS
								</div>
							)}
						</div>
					</GlassCard>
				</div>
				{/* Money Stacks: 6 mini profit stacks, heights proportional,
				    June below the zero line in red (710 max -> 70px).
				    Round 6 (fix 5): the $ values are ON the stacks now
				    (moved off the chart, where they read as rent values);
				    stagger 8f -> 2f so June lands by f10 (fast draw).
				    Absolute positioning so the zero line (y108) aligns
				    across columns: positive bars rise to it, June hangs
				    below it. */}
				<div
					style={{
						position: 'absolute',
						top: 960,
						left: 0,
						width: '100%',
						display: 'flex',
						justifyContent: 'center',
						alignItems: 'flex-start',
						gap: 30,
					}}
				>
					{line.profit.map((p, i) => {
						const at = 0 + i * 2;
						if (f < at) return null;
						const h = Math.round((Math.abs(p) / 710) * 70);
						const val = p < 0 ? `-$${Math.abs(p)}` : `$${p}`;
						return (
							<div key={i} style={{position: 'relative', width: 110, height: 240}}>
								{p >= 0 ? (
									<>
										<div
											style={{
												position: 'absolute',
												top: 0,
												left: 0,
												width: 110,
												textAlign: 'center',
												fontFamily: THEME.font,
												fontSize: 28,
												fontWeight: 800,
												color: THEME.cream,
												whiteSpace: 'nowrap',
											}}
										>
											{val}
										</div>
										<div
											style={{
												position: 'absolute',
												bottom: 132,
												left: 19,
												width: 72,
												height: Math.max(2, h),
												backgroundColor: THEME.accent,
												borderRadius: '8px 8px 0 0',
											}}
										/>
									</>
								) : (
									<>
										<div
											style={{
												position: 'absolute',
												top: 110,
												left: 19,
												width: 72,
												height: Math.max(2, h),
												backgroundColor: THEME.red,
												borderRadius: '0 0 8px 8px',
											}}
										/>
										<div
											style={{
												position: 'absolute',
												top: 110 + h + 8,
												left: 0,
												width: 110,
												textAlign: 'center',
												fontFamily: THEME.font,
												fontSize: 28,
												fontWeight: 800,
												color: THEME.red,
												whiteSpace: 'nowrap',
											}}
										>
											{val}
										</div>
									</>
								)}
								<div
									style={{
										position: 'absolute',
										bottom: 0,
										left: 0,
										width: 110,
										textAlign: 'center',
										fontFamily: THEME.font,
										fontSize: 24,
										fontWeight: 700,
										color: p < 0 ? THEME.red : 'rgba(253,251,246,0.7)',
									}}
								>
									{months[i]}
								</div>
							</div>
						);
					})}
				</div>
				{/* total profit count-up, STEPPED (round 6, fix 1): the
				    "total profit" label and the reconciliation stay hidden
				    until the count lands (scene-local f32 = film f494) —
				    the viewer never reads a wrong total. Moved down
				    (top 1160 -> 1220) for the taller Money Stacks. */}
				<div
					style={{
						position: 'absolute',
						top: 1220,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: THEME.font,
						lineHeight: 1.05,
					}}
				>
					<div
						style={{
							fontSize: 120,
							fontWeight: 800,
							color: THEME.bright,
							fontVariantNumeric: 'tabular-nums',
							textShadow: '0 0 50px rgba(126,217,87,0.4)',
						}}
					>
						${total.toLocaleString('en-US')}
					</div>
					{f >= line.totalAt + line.totalFrames ? ( // V14: label appears only once the count lands
						<>
							<div style={{fontSize: 38, fontWeight: 700, color: 'rgba(253,251,246,0.7)'}}>
								total profit · 6 months
							</div>
							{/* round 6 (fix 6): the full reconciliation, where
							    the total first appears — Collected $21,150 −
							    Expenses $19,185 + $50 late fee (Mar) = $2,015
							    profit. The $50 late fee is why profit exceeds
							    rent−expenses ($21,150 − $19,185 = $1,965) by
							    $50. The bottom-band "Expenses $19,185"
							    footer is gone — it is inside the equation now. */}
							<div
								style={{
									fontSize: 30,
									fontWeight: 700,
									color: 'rgba(253,251,246,0.7)',
									marginTop: 10,
								}}
							>
								Collected $21,150 − Expenses $19,185
							</div>
							<div
								style={{
									fontSize: 30,
									fontWeight: 700,
									color: 'rgba(253,251,246,0.7)',
								}}
							>
								+ $50 late fee (Mar) = $2,015 profit
							</div>
						</>
					) : null}
				</div>
				<SmallPrint txt="Sample data · example" top={1490} dark />
			</ContentExit>
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};
