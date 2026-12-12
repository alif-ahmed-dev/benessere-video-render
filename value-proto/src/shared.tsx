import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const M = 'Montserrat, sans-serif';
export const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
export const pop = (f: number, at: number, damp = 14) =>
  spring({frame: f - at, fps: 30, config: {damping: damp, stiffness: 160, mass: 0.8}});
export const fade = (f: number, at: number, len = 12) => interpolate(f, [at, at + len], [0, 1], clamp);
/** frame at which spoken segment i starts (voice offset 0.15s) */
export const segF = (starts: number[], i: number) => Math.round((starts[i] + 0.15) * 30);

export const Grain = ({dark = false}: {dark?: boolean}) => (
  <AbsoluteFill style={{opacity: dark ? 0.16 : 0.1, mixBlendMode: 'overlay', pointerEvents: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E")`}} />
);

/** small constant brand bug, top centre */
export const Brand = ({light = false}: {light?: boolean}) => (
  <div style={{position: 'absolute', top: 52, left: 0, right: 0, display: 'flex', justifyContent: 'center',
    alignItems: 'center', gap: 13, zIndex: 50}}>
    <Img src={staticFile('logo.png')} style={{width: 48, height: 48}} />
    <div style={{fontFamily: M, fontWeight: 800, fontSize: 27, letterSpacing: 2.5,
      color: light ? '#FDFBF6' : '#173D28'}}>BENESSERE OFFICIAL</div>
  </div>
);

/** key-phrase caption line, synced to spoken segments (NOT full captions) */
export const KeyLine = ({starts, displays, light = false}: {starts: number[]; displays: string[]; light?: boolean}) => {
  const f = useCurrentFrame();
  let i = 0;
  starts.forEach((s, j) => { if (f >= segF(starts, j)) i = j; });
  const at = segF(starts, i);
  const s = pop(f, at, 16);
  return (
    <div style={{position: 'absolute', left: 64, right: 130, bottom: 150, zIndex: 60, textAlign: 'center',
      transform: `scale(${0.94 + 0.06 * Math.min(s, 1)})`, opacity: fade(f, at, 6)}}>
      <span style={{fontFamily: M, fontWeight: 800, fontSize: 42, lineHeight: 1.18,
        color: light ? '#fff' : '#14231A',
        background: light ? 'rgba(0,0,0,0.48)' : 'rgba(253,251,246,0.9)',
        padding: '10px 24px', borderRadius: 18, boxDecorationBreak: 'clone',
        WebkitBoxDecorationBreak: 'clone'}}>{displays[i]}</span>
    </div>
  );
};

/** minimal brand-only end card over final ~1.6s. NO price, NO CTA. */
export const EndCard = ({color, line}: {color: string; line?: string}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const at = durationInFrames - 52;
  const s = pop(f, at, 15);
  if (f < at - 2) return null;
  return (
    <AbsoluteFill style={{zIndex: 40, alignItems: 'center', justifyContent: 'center',
      background: `linear-gradient(160deg, ${color}, #101812 135%)`, opacity: fade(f, at, 10)}}>
      <div style={{transform: `scale(${0.88 + 0.12 * Math.min(s, 1.03)})`, textAlign: 'center', padding: '0 90px'}}>
        <Img src={staticFile('logo.png')} style={{width: 150, height: 150, margin: '0 auto'}} />
        <div style={{fontFamily: M, fontWeight: 800, letterSpacing: 3, color: '#FDFBF6', fontSize: 32, marginTop: 14}}>
          BENESSERE OFFICIAL</div>
        {line ? <div style={{fontFamily: M, fontWeight: 600, color: 'rgba(253,251,246,0.85)',
          fontSize: 38, lineHeight: 1.3, marginTop: 34}}>{line}</div> : null}
      </div>
    </AbsoluteFill>
  );
};
