// V13 — simple rebuild. Three static beats, two hard cuts, no animation.
// A stranger must understand the video in one watch.
import React from 'react';
import {Img, Sequence, staticFile} from 'remotion';
import {THEME} from './theme';

const PAGE: React.CSSProperties = {
	width: 1080,
	height: 1920,
	backgroundColor: THEME.cream,
	display: 'flex',
	flexDirection: 'column',
	alignItems: 'center',
	justifyContent: 'center',
	fontFamily: THEME.font,
};

const CARD: React.CSSProperties = {
	backgroundColor: '#FFFFFF',
	borderRadius: 36,
	boxShadow: '0 12px 48px rgba(30, 91, 58, 0.14)',
};

const PILL: React.CSSProperties = {
	backgroundColor: THEME.red,
	color: '#FFFFFF',
	fontWeight: 800,
	fontSize: 34,
	letterSpacing: 4,
	padding: '12px 28px',
	borderRadius: 999,
};

// Beat 1 (0–6 s): one message card. Words on screen: OVERDUE + "Rent's late again."
const Beat1: React.FC = () => (
	<div style={PAGE}>
		<div style={{...CARD, width: 880, padding: '72px 56px', textAlign: 'center'}}>
			<span style={PILL}>OVERDUE</span>
			<div
				style={{
					marginTop: 56,
					fontSize: 108,
					lineHeight: 1.15,
					fontWeight: 800,
					color: THEME.ink,
				}}
			>
				Rent&rsquo;s late again.
			</div>
		</div>
	</div>
);

// Beat 2 (6–14 s): the real tracker dashboard, held still. Words: "One sheet."
const Beat2: React.FC = () => (
	<div style={PAGE}>
		<div
			style={{
				fontSize: 120,
				fontWeight: 800,
				color: THEME.ink,
				marginBottom: 48,
			}}
		>
			One sheet.
		</div>
		<div style={{...CARD, width: 960, padding: 28}}>
			<Img
				src={staticFile('dashboard.png')}
				style={{width: '100%', display: 'block', borderRadius: 20}}
			/>
		</div>
	</div>
);

// Beat 3 (14–20 s): price card + leaf logo. Words: $24. Once. Link in bio.
const Beat3: React.FC = () => (
	<div style={PAGE}>
		<div style={{...CARD, width: 880, padding: '80px 56px 64px', textAlign: 'center'}}>
			<div
				style={{
					fontSize: 280,
					lineHeight: 1,
					fontWeight: 800,
					color: THEME.accent,
				}}
			>
				$24.
			</div>
			<div
				style={{
					marginTop: 24,
					fontSize: 96,
					fontWeight: 700,
					color: THEME.ink,
				}}
			>
				Once.
			</div>
			<div
				style={{
					marginTop: 32,
					fontSize: 46,
					fontWeight: 400,
					color: THEME.grey,
				}}
			>
				Link in bio.
			</div>
		</div>
		<Img
			src={staticFile('logo-leaf.png')}
			style={{width: 150, height: 150, marginTop: 72}}
		/>
	</div>
);

export const Main: React.FC = () => (
	<>
		<Sequence from={0} durationInFrames={180} name="beat1">
			<Beat1 />
		</Sequence>
		<Sequence from={180} durationInFrames={240} name="beat2">
			<Beat2 />
		</Sequence>
		<Sequence from={420} durationInFrames={180} name="beat3">
			<Beat3 />
		</Sequence>
	</>
);
