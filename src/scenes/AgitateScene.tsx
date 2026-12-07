// SCENE 2 — AGITATE / BREAKING POINT (cream, 187f = 1.7-8.0s). // round 6: was 193f, moved -6f with the line-2 splice
// V12 plan §4: the June hole — Oak Ave $0, $1,350 overdue, the month
// goes -$640. Red = pain only. Measured voice round 6 (film frames):
// $1,350 f61, overdue f123-156, "Every dollar..." f163-232, money ends f232.
// Badges pop 3-6f stagger; the OVERDUE headline slams ON "overdue"
// (film f123, round 6 fix 3 — it used to slam on the cut f51, 2.4s
// before the word); the -$640 SLAMS (no count-down — June profit was
// never $0, round 6 fix 4) at f128; the mini-chart is PROFIT bars
// with a zero line (June hangs BELOW it in red, round 6 fix 4 — the
// old collected bars drew June as a positive-height red bar while the
// label said -$640). June math line states the $3,040 expenses.
// Round 2 (B2): recap is "June rent. Still missing." (never repeat the
// hook verbatim) and sits INSIDE the safe zone; the sub-line is rebroken
// to two balanced lines inside the safe zone; the redundant 'Profit ·
// -$640' pill is gone (two $0 pills stay); the whole layout is reflowed
// so every spoken/main element clears y250-1500. Match-cut: phone ->
// red badges. Planned silence #1 is now the kept 0.20s gap f232-238
// (round 6: was f238-244, moved -6f with the splice).
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Bg, Bug, ContentExit, Grade, Grain, slam, Vignette} from '../primitives';
import {THEME} from '../theme';

const PROFIT = [710, 525, 675, 230, 515, -640];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

export const AgitateScene: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const cam = interpolate(f, [0, 195], [1, 1.04]); // V14: scene 195f
	const headS = slam(f, fps, 63); // V14: scene-local f63 = film f153, ON "overdue" (RMS onset 5.10 s)
	const amountS = slam(f, fps, 2); // V14: scene-local f2 = film f92, ON the "$1,350" phrase start (RMS 3.05 s)
	// Round 4 (fix D): the 'Jun · $0' pill is GONE — it read as "June
	// collected $0" and contradicted the $2,400 June bar. The one pill
	// left, 'Oak Ave · $0', already says it (Oak's June rent is $0).
	const badges = [
		{txt: 'Oak Ave · $0', at: 20},
	];
	// Round 6 (fix 4): the -$640 SLAMS (no count-down — June profit
	// was never $0, so counting $0 -> -$640 was false). Scene-local
	// f73 = film f124, 1f after the OVERDUE headline (f123), inside the
	// "overdue" word (f123-156). Round 7 (fix 4c): moved f77 -> f73 —
	// the round-6 slam landed f128, 5f after the word start, outside
	// the gate's +-2f sync tolerance (word starts f123).
	const negS = slam(f, fps, 64); // V14: 1f after the OVERDUE headline
	const subO = interpolate(f, [118, 126], [0, 1], { // V14: film f208-216, ON "You don't know" (RMS 7.05 s)
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const drift = Math.sin(f / 30) * 4;
	return (
		<AbsoluteFill style={{transform: `scale(${cam})`}}>
			<Bg />
			<Bug />
			<ContentExit duration={195}>
				{/* headline — big centre word + small satellite (minimal-premium).
				    Round 2 (B2): recap reworded + moved INSIDE the safe zone
				    (top 255); OVERDUE top edge clears y250. Round 6 (fix 3):
				    the headline slams ON "overdue" (film f123, scene-local
				    f72) — it used to slam on the cut f51, 2.4s before the
				    word. Gated: nothing at the top until the word. */}
				{f < 63 ? null : (
					<div
						style={{
							position: 'absolute',
							top: 255,
							left: 0,
							width: '100%',
							textAlign: 'center',
							fontFamily: THEME.font,
							lineHeight: 1.05,
						}}
					>
						<div
							style={{
								fontSize: 44,
								fontWeight: 700,
								color: THEME.ink,
								marginBottom: 6,
							}}
						>
							June rent. Still missing.
						</div>
						<div
							style={{
								fontSize: 130,
								fontWeight: 800,
								color: THEME.red,
								lineHeight: 1.0,
								transform: `scale(${interpolate(headS, [0, 1], [1.15, 1])})`,
							}}
						>
							OVERDUE
						</div>
					</div>
				)}
				{/* the amount — slams ON "$1,350" (film f59) */}
				<div
					style={{
						position: 'absolute',
						top: 450,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: THEME.font,
						fontSize: 150,
						fontWeight: 800,
						color: THEME.red,
						lineHeight: 1,
						transform: `scale(${interpolate(amountS, [0, 1], [1.2, 1])})`,
						fontVariantNumeric: 'tabular-nums',
					}}
				>
					$1,350
				</div>
				{/* the two red badges — staggered pops */}
				<div
					style={{
						position: 'absolute',
						top: 640 + drift,
						left: 0,
						width: '100%',
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						gap: 18,
					}}
				>
					{badges.map((b, i) => {
						if (f < b.at) return null;
						const s = slam(f, fps, b.at);
						return (
							<div
								key={i}
								style={{
									backgroundColor: THEME.red,
									color: '#fff',
									borderRadius: 999,
									padding: '16px 40px',
									fontFamily: THEME.font,
									fontSize: 44,
									fontWeight: 800,
									boxShadow: '0 14px 34px rgba(214,69,69,0.35)',
									transform: `scale(${interpolate(s, [0, 1], [0.6, 1])})`,
									whiteSpace: 'nowrap',
								}}
							>
								{b.txt}
							</div>
						);
					})}
				</div>
				{/* the June hole: -$640 SLAMS (no count-down — June profit
				    was never $0). Round 6 (fix 4): scene-local f77 = film
				    f128, inside the "overdue" word. The math line states
				    June expenses ($3,040), so the -$640 is explained. */}
				{f < 64 ? null : (
					<div
						style={{
							position: 'absolute',
							top: 850,
							left: 0,
							width: '100%',
							textAlign: 'center',
							fontFamily: THEME.font,
							lineHeight: 1,
							transform: `scale(${interpolate(negS, [0, 1], [1.2, 1])})`,
						}}
					>
						<div
							style={{
								fontSize: 100,
								fontWeight: 800,
								color: THEME.red,
								fontVariantNumeric: 'tabular-nums',
							}}
						>
							-$640
							<span
								style={{
									fontSize: 40,
									fontWeight: 700,
									color: THEME.grey,
									marginLeft: 16,
								}}
							>
								June profit
							</span>
						</div>
						<div
							style={{
								fontSize: 30,
								fontWeight: 700,
								color: THEME.grey,
								marginTop: 14,
							}}
						>
							June · collected $2,400 − expenses $3,040
						</div>
					</div>
				)}
				{/* monthly profit bars with a zero line (round 6, fix 4):
				    Jan-May profit rises ABOVE zero (green), June hangs
				    BELOW it (red, -$640) — the old collected bars drew
				    June as a positive-height red bar while the label said
				    -$640. Zero line at container y140; max bar 130px
				    (710 max -> 130). Bars rise 4f stagger from f8. */}
				<div
					style={{
						position: 'absolute',
						top: 1010,
						left: 90,
						width: 900,
						height: 300,
					}}
				>
					{/* zero line */}
					{f < 8 ? null : (
						<div
							style={{
								position: 'absolute',
								left: 0,
								right: 0,
								top: 140,
								height: 3,
								backgroundColor: 'rgba(30,91,58,0.35)',
							}}
						/>
					)}
					<div
						style={{
							position: 'absolute',
							left: 0,
							right: 0,
							top: 0,
							height: 300,
							display: 'flex',
							justifyContent: 'center',
							gap: 22,
						}}
					>
						{PROFIT.map((v, i) => {
							const at = 8 + i * 4;
							if (f < at) return null;
							const s = slam(f, fps, at);
							const h = Math.round((Math.abs(v) / 710) * 130);
							const isJun = i === 5;
							return (
								<div key={i} style={{position: 'relative', width: 104, height: 300}}>
									{isJun ? (
										<div
											style={{
												position: 'absolute',
												top: 143,
												left: 0,
												width: 104,
												height: Math.max(2, h * interpolate(s, [0, 1], [0.15, 1])),
												backgroundColor: THEME.red,
												borderRadius: '0 0 12px 12px',
												boxShadow: '0 0 24px rgba(214,69,69,0.45)',
											}}
										/>
									) : (
										<div
											style={{
												position: 'absolute',
												bottom: 160,
												left: 0,
												width: 104,
												height: Math.max(2, h * interpolate(s, [0, 1], [0.15, 1])),
												backgroundColor: THEME.accent,
												borderRadius: '12px 12px 0 0',
												boxShadow: '0 10px 24px rgba(37,107,66,0.25)',
											}}
										/>
									)}
									<div
										style={{
											position: 'absolute',
											bottom: 0,
											left: 0,
											width: 104,
											textAlign: 'center',
											fontFamily: THEME.font,
											fontSize: 28,
											fontWeight: 700,
											color: isJun ? THEME.red : THEME.grey,
										}}
									>
										{MONTHS[i]}
									</div>
								</div>
							);
						})}
					</div>
				</div>
				{/* the agitate line — on "Every dollar..." (film f163).
				    Round 2 (B2): rebroken to two balanced lines, inside
				    the safe zone (top 1360, ends ~1475). */}
				<div
					style={{
						position: 'absolute',
						top: 1360,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: THEME.font,
						fontSize: 44,
						fontWeight: 700,
						color: THEME.ink,
						lineHeight: 1.35,
						padding: '0 90px',
						opacity: subO,
					}}
				>
					Every dollar you can&apos;t see
					<br />
					costs you money.
				</div>
				{/* bottom-band footer (round 4, fix I): secondary only —
				    names both properties early, so "Maple" is not a cold
				    introduction later. Sits below the y1500 safe-zone
				    edge by design (footer, not main content). */}
				<div
					style={{
						position: 'absolute',
						top: 1600,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: THEME.font,
						fontSize: 30,
						fontWeight: 400,
						color: THEME.grey,
						opacity: interpolate(f, [67, 75], [0, 1], {
							extrapolateLeft: 'clamp',
							extrapolateRight: 'clamp',
						}),
					}}
				>
					Maple St Duplex · Oak Ave House
				</div>
			</ContentExit>
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};
