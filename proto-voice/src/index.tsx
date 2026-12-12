import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {CFGS, Proto} from './Proto';
const Root=()=>(<>{CFGS.map(c=>(<Composition key={c.id} id={c.id} component={Proto} durationInFrames={Math.round((c.voice+1.4)*30)} fps={30} width={1080} height={1920} defaultProps={{cfg:c}}/>))}</>);
registerRoot(Root);
