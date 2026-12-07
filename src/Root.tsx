import React from 'react';
import {Composition, staticFile} from 'remotion';
import {CONFIG} from './config';
import {Main} from './Main';
import {VIDEO} from './theme';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<style>{`
				@font-face { font-family: 'Montserrat'; src: url(${staticFile('fonts/Montserrat-Regular.ttf')}) format('truetype'); font-weight: 400; }
				@font-face { font-family: 'Montserrat'; src: url(${staticFile('fonts/Montserrat-Bold.ttf')}) format('truetype'); font-weight: 700; }
				@font-face { font-family: 'Montserrat'; src: url(${staticFile('fonts/Montserrat-ExtraBold.ttf')}) format('truetype'); font-weight: 800; }
			`}</style>
			<Composition
				id="Promo"
				component={Main}
				durationInFrames={CONFIG.durationFrames}
				fps={VIDEO.fps}
				width={VIDEO.width}
				height={VIDEO.height}
			/>
		</>
	);
};
