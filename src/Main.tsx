// Main composition — scenes are laid out from CONFIG.scenes only.
// A new video = edit config.ts. No code changes here.
import React from 'react';
import {Sequence} from 'remotion';
import {CONFIG} from './config';
import {AgitateScene} from './scenes/AgitateScene';
import {BarChartScene} from './scenes/BarChartScene';
import {CTAScene} from './scenes/CTAScene';
import {HookScene} from './scenes/HookScene';
import {LineGraphScene} from './scenes/LineGraphScene';
import {SolveScene} from './scenes/SolveScene';

const SCENES = {
	hook: HookScene,
	agitate: AgitateScene,
	solve: SolveScene,
	bars: BarChartScene,
	line: LineGraphScene,
	cta: CTAScene,
} as const;

export const Main: React.FC = () => {
	let from = 0;
	return (
		<>
			{CONFIG.scenes.map((s, i) => {
				const Scene = SCENES[s.type];
				const el = (
					<Sequence key={i} from={from} durationInFrames={s.frames} name={s.type}>
						<Scene />
					</Sequence>
				);
				from += s.frames;
				return el;
			})}
		</>
	);
};
