// SCENE 1 — HOOK (dark, 51f = 0-1.7s). V12 plan §4: tenant DM on a
// drawn phone screen, then the slam: JUNE RENT NEVER CAME.
// Measured voice round 6 (base Whisper, film frames): June f12, rent f24,
// never f29, came f44. Slam line 1 lands ON "June" (f12), line 2 ON
// "never" (f29). Round 6 (fix 13): the DM bubble is visible AT f0 —
// the first frame's chat card was an empty dark box (bubble landed
// f21); the typing-dots pre-beat is gone, the DM + timestamp + status
// line + unread badge are all present from the first frame.
// Camera push-in is the damp() closed form (§13.9): asymptotic settle,
// no duration dependence. Phone mockup is DRAWN (generic) — never a
// real app UI. One camera move: slow push-in (this matters).
// Five-layer stack + content exit.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Bug, ContentExit, DarkGlassBg, Grade, Grain, slam, Vignette} from '../primitives';
import {dampValue} from '../math';
import {THEME} from '../theme';

export const HookScene: React.FC = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const cam = dampValue(1, 1.04, 1.5, f / fps);
	const phoneS = slam(f, fps, 0);
	const line1S = slam(f, fps, 12);
	const line2S = slam(f, fps, 29);
	// Round 4 (fix A): line 2 "NEVER CAME." is 976px wide settled; at the
	// slam's 1.15x overshoot it spans 1122px and clips both frame edges at
	// f0 (MEASURED from the round-3 render: f0 x0-1079, "N" and "." cut).
	// Clamp its scale to 1.02x (996px, 42px margins) — the slam timing
	// and the f29 "never" cue are unchanged; only the overshoot peak is
	// capped. Line 1 (779px settled, 896px at 1.15x) fits unclamped.
	const line2Scale = Math.min(interpolate(line2S, [0, 1], [1.15, 1]), 1.02);
	// Round 6 (fix 13): the DM bubble slams AT f0 — visible in the
	// very first frame (was f21; the first frame's chat card was an
	// empty dark box). The typing-dots pre-beat is gone with it.
	const dmS = slam(f, fps, 0);
	const breathe = 1 + Math.sin(f / 22) * 0.012;
	return (
		<AbsoluteFill style={{transform: `scale(${cam})`}}>
			<DarkGlassBg />
			<Bug light />
			<ContentExit duration={90}>
				{/* slam line 1 — ON "June" (f12). NEVER is the green word. */}
				<div
					style={{
						position: 'absolute',
						top: 300,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: THEME.font,
						fontSize: 132,
						fontWeight: 800,
						color: THEME.cream,
						lineHeight: 1.02,
						whiteSpace: 'nowrap',
						transform: `scale(${interpolate(line1S, [0, 1], [1.15, 1])}) translateY(${interpolate(line1S, [0, 1], [60, 0])}px)`,
					}}
				>
					JUNE RENT
				</div>
				<div
					style={{
						position: 'absolute',
						top: 440,
						left: 0,
						width: '100%',
						textAlign: 'center',
						fontFamily: THEME.font,
						fontSize: 132,
						fontWeight: 800,
						lineHeight: 1.02,
						whiteSpace: 'nowrap',
						transform: `scale(${line2Scale}) translateY(${interpolate(line2S, [0, 1], [60, 0])}px)`,
					}}
				>
					<span style={{color: THEME.bright}}>NEVER</span>
					<span style={{color: THEME.cream}}> CAME.</span>
				</div>
				{/* drawn phone mockup — generic, no real app UI.
				    Round 4 (fix I): enlarged (640x620 -> 680x700) and
				    moved up (top 830 -> 800) so it ends at y1500, the
				    safe-zone edge, instead of leaving ~450px of empty
				    dark below it; a status line fills the phone's own
				    empty lower half once the DM has landed. */}
				<div
					style={{
						position: 'absolute',
						top: 800,
						left: 200,
						width: 680,
						height: 700,
						backgroundColor: THEME.carbon,
						border: '1px solid rgba(255,255,255,0.16)',
						borderRadius: 48,
						boxShadow:
							'0 30px 70px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.12)',
						transform: `scale(${interpolate(phoneS, [0, 1], [0.92, 1]) * breathe}) translateY(${interpolate(phoneS, [0, 1], [80, 0])}px)`,
						transformOrigin: 'center',
						overflow: 'hidden',
					}}
				>
					{/* notch + header */}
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
							fontFamily: THEME.font,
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
					{/* the DM bubble — visible AT f0 (round 6, fix 13) */}
					<div
						style={{
							margin: '48px 40px 0',
							backgroundColor: THEME.bubble,
							border: '1px solid rgba(255,255,255,0.10)',
							borderRadius: '28px 28px 28px 8px',
							padding: '30px 32px',
							fontFamily: THEME.font,
							fontSize: 52,
							fontWeight: 400,
							color: THEME.cream,
							lineHeight: 1.3,
							transform: `scale(${interpolate(dmS, [0, 1], [0.6, 1])})`,
							transformOrigin: 'top left',
						}}
					>
						Rent&apos;s late again?
					</div>
					{/* timestamp under the DM (round 2, B1): fills the
					    phone's empty lower half once the DM has landed */}
					<div
						style={{
							margin: '22px 48px 0',
							fontFamily: THEME.font,
							fontSize: 30,
							fontWeight: 400,
							color: 'rgba(253,251,246,0.5)',
						}}
					>
						June 1
					</div>
					{/* reply hint — the landlord has no answer ready.
					    Round 2 (B1): typing arrives f32, not f48. */}
					{f < 32 ? null : (
						<div
							style={{
								margin: '36px 40px 0',
								textAlign: 'right',
								fontFamily: THEME.font,
								fontSize: 34,
								fontWeight: 400,
								color: 'rgba(253,251,246,0.45)',
								opacity: interpolate(f, [32, 42], [0, 1], {
									extrapolateLeft: 'clamp',
									extrapolateRight: 'clamp',
								}),
							}}
						>
							typing…
						</div>
					)}
					{/* status line at the phone's foot (round 4, fix I):
					    real §3 data (Oak Ave: 1 unit, $1,350/mo) — fills
					    the phone's empty lower half once the DM lands. */}
					<div
						style={{
							position: 'absolute',
							bottom: 30,
							left: 0,
							width: '100%',
							textAlign: 'center',
							fontFamily: THEME.font,
							fontSize: 28,
							fontWeight: 400,
							color: 'rgba(253,251,246,0.45)',
						}}
					>
						Oak Ave House · 1 unit · $1,350/mo
					</div>
				</div>
				{/* red unread badge on the phone corner (moved with the phone) */}
				<div
					style={{
						position: 'absolute',
						top: 776,
						left: 840,
						width: 72,
						height: 72,
						borderRadius: '50%',
						backgroundColor: THEME.red,
						color: '#fff',
						fontFamily: THEME.font,
						fontSize: 40,
						fontWeight: 800,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						transform: `scale(${interpolate(dmS, [0, 1], [0.4, 1])})`,
						boxShadow: '0 10px 24px rgba(214,69,69,0.45)',
					}}
				>
					1
				</div>
			</ContentExit>
			<Grade />
			<Grain />
			<Vignette />
		</AbsoluteFill>
	);
};
