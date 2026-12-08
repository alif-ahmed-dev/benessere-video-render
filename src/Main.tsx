// Main composition — V18: TRUE EXACT COPY of the Budgeting App Demo
// Ad's STYLING (style-spec.md). Restyle of V17 — same structure,
// same voice/script/timings; only styling/design/motion changed.
//
// One continuous shot, like the reference: the green field and the
// swoosh are rendered GLOBALLY (outside every Sequence), so they can
// never cut — only the type and the product slide between beats.
// Sequences are laid out from CONFIG.SENTENCES only: one visual per
// sentence, the visual changes ONLY when the sentence changes.
// A new video = edit config.ts. No code changes here.
import React from 'react';
import {Sequence} from 'remotion';
import {SENTENCES} from './config';
import {
	GreenField,
	S1Hook,
	S2Question,
	S3Reveal,
	S4Sheet,
	S5Rest,
	S6Payments,
	S7Know,
	S8EndCard,
	Swoosh,
} from './scenes/SentenceScenes';

const SCENES = {
	hook: S1Hook,
	question: S2Question,
	reveal: S3Reveal,
	sheet: S4Sheet,
	rest: S5Rest,
	payments: S6Payments,
	know: S7Know,
	endcard: S8EndCard,
} as const;

export const Main: React.FC = () => {
	return (
		<>
			<GreenField />
			<Swoosh />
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
