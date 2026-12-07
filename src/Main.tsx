// Main composition — V15: the voice is the master clock.
// Sequences are laid out from CONFIG.SENTENCES only: one visual per
// sentence, the visual changes ONLY when the sentence changes.
// A new video = edit config.ts. No code changes here.
import React from 'react';
import {Sequence} from 'remotion';
import {SENTENCES} from './config';
import {
	S1Phone,
	S2Overdue,
	S3WhoPaid,
	S4Sheet,
	S6Profit,
	S7Price,
} from './scenes/SentenceScenes';

const SCENES = {
	phone: S1Phone,
	overdue: S2Overdue,
	whopaid: S3WhoPaid,
	sheet: S4Sheet,
	profit: S6Profit,
	price: S7Price,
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
