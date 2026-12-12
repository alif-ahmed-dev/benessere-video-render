import React from 'react';
import {Composition, registerRoot} from 'remotion';
import './fonts.css';
import {V1} from './V1';
import {V2} from './V2';
import {V3} from './V3';
import timing from '../timing.json';

type T = {voice_dur: number; starts: number[]; displays: string[]};
const T1 = (timing as Record<string, T>)['v1-landlord'];
const T2 = (timing as Record<string, T>)['v2-cleaning'];
const T3 = (timing as Record<string, T>)['v3-foodtruck'];

const Root = () => (
  <>
    <Composition id="v1-landlord" component={V1} fps={30} width={1080} height={1920}
      durationInFrames={Math.round((T1.voice_dur + 1.6) * 30)}
      defaultProps={{starts: T1.starts, displays: T1.displays}} />
    <Composition id="v2-cleaning" component={V2} fps={30} width={1080} height={1920}
      durationInFrames={Math.round((T2.voice_dur + 1.6) * 30)}
      defaultProps={{starts: T2.starts, displays: T2.displays}} />
    <Composition id="v3-foodtruck" component={V3} fps={30} width={1080} height={1920}
      durationInFrames={Math.round((T3.voice_dur + 1.6) * 30)}
      defaultProps={{starts: T3.starts, displays: T3.displays}} />
  </>
);
registerRoot(Root);
