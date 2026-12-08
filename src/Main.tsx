// Main composition — V16: built FROM the 52-video study.
// Sequences are laid out from CONFIG.SENTENCES only: one visual per
// sentence, the visual changes ONLY when the sentence changes.
// A new video = edit config.ts. No code changes here.
import React from 'react';
import {Sequence} from 'remotion';
import {SENTENCES} from './config';
import {
	S1Hook,
	S2Question,
	S3Overdue,
	S4Sheet,
	S5Tenants,
	S6Profit,
	S7Price,
	S8Once,
	S9EndCard,
} from './scenes/SentenceScenes';

const SCENES = {
	hook: S1Hook,
	question: S2Question,
	overdue: S3Overdue,
	sheet: S4Sheet,
	tenants: S5Tenants,
	profit: S6Profit,
	price: S7Price,
	once: S8Once,
	endcard: S9EndCard,
} as const;

export const Main: React.FC = () => {
	return (
		<>
			{SENTENCES.map((s) => {
				const Scene = SCENES[s.type];
				return (
					<Sequence
						key={s.id}
						from={s.from}
						durationInFrames={s.frames}
						name={s.id}
					>
						<Scene />
					</Sequence>
				);
			})}
		</>
	);
};
