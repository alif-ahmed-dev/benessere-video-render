import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Brand, EndCard, Grain, KeyLine, M, clamp, fade, pop, segF} from './shared';

/* V3 — MYTH/EXPLAINER, F6 Bold Poster Type, food truck terracotta.
   "A full food truck line doesn't mean profit" — teach gross vs net.
   NO product, NO price, NO CTA. Numbers only from products.json sample:
   gross Jan–Jun $33,993 · net $11,418 · food cost 28.5% · 36 service days ·
   net/day ≈ $317 (derived, labelled as from these sample months). */

const A = 'Anton, sans-serif';
const TERRA = '#C2410C';
const TERRA_D = '#7A2E08';
const INK = '#1A0D06';
const CREAM = '#FDFBF6';
const LIME = '#D9F99D';
const GREEN = '#173D28';

/** poster word slam: overshoot capped so peak width stays ≤1000px */
const slam = (f: number, at: number, rot = 0): React.CSSProperties => {
  const s = pop(f, at, 12);
  return {
    opacity: fade(f, at, 4),
    transform: `scale(${0.8 + 0.2 * Math.min(s, 1.06)}) rotate(${rot}deg)`,
  };
};

const Kicker = ({children, color}: {children: string; color: string}) => (
  <div style={{fontFamily: M, fontWeight: 800, fontSize: 30, letterSpacing: 7, color, textAlign: 'center'}}>
    {children}
  </div>
);

/** the money bar — same position beats 2–5 so the shrink reads as one object.
    Ghost outline = original gross; fill peels down as costs land. */
const Bar = ({frac, fill, ghost}: {frac: number; fill: string; ghost: string}) => (
  <div style={{position: 'absolute', left: 72, right: 150, top: 1160, height: 96}}>
    <div style={{position: 'absolute', inset: 0, border: `4px dashed ${ghost}`, borderRadius: 16, opacity: 0.55}} />
    <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${frac * 100}%`,
      background: fill, borderRadius: 16, boxShadow: '0 22px 50px rgba(0,0,0,0.28)'}} />
  </div>
);

/** bar fraction at frame f: 1 → .715 (food 28.5%) → .60/.50/.42 (fuel/fees/waste,
    unpriced, visual only) → .336 (= $11,418 / $33,993) */
const barFrac = (f: number, starts: number[]) => {
  const s3 = segF(starts, 3) + 34;           // food-cost stamp lands
  const s4 = segF(starts, 4);
  const s5 = segF(starts, 5) + 30;           // net number lands
  let frac = interpolate(f, [s3, s3 + 22], [1, 0.715], clamp);
  frac = interpolate(f, [s4 + 6, s4 + 24], [frac, 0.6], clamp);
  frac = interpolate(f, [s4 + 40, s4 + 58], [frac, 0.5], clamp);
  frac = interpolate(f, [s4 + 74, s4 + 92], [frac, 0.42], clamp);
  frac = interpolate(f, [s5, s5 + 26], [frac, 0.336], clamp);
  return frac;
};

export const V3: React.FC<{starts: number[]; displays: string[]}> = ({starts, displays}) => {
  const f = useCurrentFrame();
  const S = (i: number) => segF(starts, i);
  let seg = 0;
  starts.forEach((_, j) => { if (f >= S(j)) seg = j; });
  const creamBeat = seg === 2 || seg === 5;
  const frac = barFrac(f, starts);
  const grossCount = Math.round(interpolate(f, [S(2) + 4, S(2) + 34], [0, 33993],
    {...clamp, easing: (x: number) => 1 - Math.pow(1 - x, 3)}));
  const netCount = Math.round(interpolate(f, [S(5) + 8, S(5) + 38], [0, 11418],
    {...clamp, easing: (x: number) => 1 - Math.pow(1 - x, 3)}));

  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      {/* BEAT 0 — hook poster: FULL LINE. ≠ PROFIT (readable in second 1) */}
      {seg === 0 && (
        <AbsoluteFill style={{background: `radial-gradient(1000px 800px at 50% 34%, #E85D1F, ${TERRA} 58%, ${TERRA_D})`}}>
          <div style={{position: 'absolute', top: 250, left: 72, right: 150}}>
            <Kicker color="rgba(253,251,246,0.85)">FOOD TRUCK MATH</Kicker>
          </div>
          <div style={{position: 'absolute', top: 430, left: 40, right: 110, textAlign: 'center'}}>
            <div style={{fontFamily: A, fontSize: 205, lineHeight: 0.98, color: CREAM, letterSpacing: 1, ...slam(f, 2, -1)}}>
              FULL LINE.
            </div>
            <div style={{fontFamily: M, fontWeight: 900, fontSize: 168, lineHeight: 1.05, color: LIME,
              letterSpacing: -2, marginTop: 26, ...slam(f, 26, 1.2)}}>
              ≠ PROFIT
            </div>
          </div>
          {/* the queue: heads waiting at the window */}
          <div style={{position: 'absolute', left: 72, right: 150, top: 1150, display: 'flex',
            justifyContent: 'space-between', alignItems: 'flex-end'}}>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
              const s = pop(f, 34 + i * 5, 11);
              return (
                <div key={i} style={{textAlign: 'center', opacity: fade(f, 34 + i * 5, 5),
                  transform: `translateY(${(1 - Math.min(s, 1)) * 60}px)`}}>
                  <div style={{width: 74, height: 74, borderRadius: '50%', background: CREAM, margin: '0 auto'}} />
                  <div style={{width: 104, height: 58, borderRadius: '52px 52px 0 0', background: 'rgba(253,251,246,0.75)', marginTop: 10}} />
                </div>
              );
            })}
          </div>
          <div style={{position: 'absolute', left: 72, right: 150, top: 1330, height: 6, background: 'rgba(253,251,246,0.5)', borderRadius: 3}} />
        </AbsoluteFill>
      )}

      {/* BEAT 1 — the line is GROSS: dollars crossing the window */}
      {seg === 1 && (
        <AbsoluteFill style={{background: `radial-gradient(1000px 800px at 50% 30%, #3A1C0A, ${INK} 65%)`}}>
          <div style={{position: 'absolute', top: 280, left: 72, right: 150}}>
            <Kicker color="#FDBA74">THAT LINE IS JUST</Kicker>
          </div>
          <div style={{position: 'absolute', top: 420, left: 40, right: 110, textAlign: 'center'}}>
            <div style={{fontFamily: A, fontSize: 330, lineHeight: 0.95, color: CREAM, ...slam(f, S(1) + 2, -1)}}>
              GROSS
            </div>
            <div style={{fontFamily: M, fontWeight: 700, fontSize: 44, color: 'rgba(253,251,246,0.85)', marginTop: 30,
              opacity: fade(f, S(1) + 22, 10)}}>
              every dollar that crossed the window
            </div>
          </div>
          {/* window line with $ chips crossing it */}
          <div style={{position: 'absolute', left: 72, right: 150, top: 1120, height: 200}}>
            <div style={{position: 'absolute', left: '50%', top: 0, bottom: 0, width: 5,
              backgroundImage: `repeating-linear-gradient(180deg, ${LIME} 0 22px, transparent 22px 40px)`}} />
            {[0, 1, 2].map((i) => {
              const p = interpolate(f, [S(1) + 16 + i * 26, S(1) + 74 + i * 26], [0, 1], clamp);
              return (
                <div key={i} style={{position: 'absolute', top: 18 + i * 62, left: `${p * 82}%`,
                  fontFamily: A, fontSize: 58, color: INK, background: LIME, borderRadius: 999,
                  padding: '4px 30px', opacity: fade(f, S(1) + 16 + i * 26, 6),
                  transform: `rotate(${-4 + i * 3}deg)`}}>$</div>
              );
            })}
          </div>
          <div style={{position: 'absolute', top: 1370, left: 72, right: 150}}>
            <Kicker color="rgba(253,251,246,0.55)">NOT WHAT YOU KEEP</Kicker>
          </div>
        </AbsoluteFill>
      )}

      {/* BEAT 2 — gross number huge, bar full */}
      {seg === 2 && (
        <AbsoluteFill style={{background: `linear-gradient(170deg, ${CREAM}, #F7E8D8)`}}>
          <div style={{position: 'absolute', top: 300, left: 72, right: 150}}>
            <Kicker color={TERRA}>SIX MONTHS OF LINES</Kicker>
          </div>
          <div style={{position: 'absolute', top: 460, left: 40, right: 110, textAlign: 'center'}}>
            <div style={{fontFamily: A, fontSize: 248, lineHeight: 0.98, color: TERRA, ...slam(f, S(2) + 2, -0.8)}}>
              ${grossCount.toLocaleString()}
            </div>
            <div style={{fontFamily: M, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: '#5A5340', marginTop: 34,
              opacity: fade(f, S(2) + 30, 10)}}>
              GROSS SALES · JAN–JUN
            </div>
            <div style={{fontFamily: M, fontWeight: 600, fontSize: 32, color: '#98A2B3', marginTop: 12,
              opacity: fade(f, S(2) + 40, 10)}}>
              sample months
            </div>
          </div>
          <Bar frac={frac} fill={TERRA} ghost={TERRA} />
          <div style={{position: 'absolute', top: 1300, left: 72, right: 150}}>
            <Kicker color="#98A2B3">SOUNDS HUGE…</Kicker>
          </div>
        </AbsoluteFill>
      )}

      {/* BEAT 3 — food cost peels the bar */}
      {seg === 3 && (
        <AbsoluteFill style={{background: `radial-gradient(1000px 800px at 50% 30%, #9A3B0E, ${TERRA_D} 68%)`}}>
          <div style={{position: 'absolute', top: 300, left: 72, right: 150}}>
            <Kicker color="#FDBA74">BUT BEFORE IT'S YOURS</Kicker>
          </div>
          <div style={{position: 'absolute', top: 470, left: 40, right: 110, textAlign: 'center'}}>
            <div style={{fontFamily: A, fontSize: 190, lineHeight: 0.98, color: CREAM, ...slam(f, S(3) + 4, -1)}}>
              FOOD COST
            </div>
            <div style={{display: 'inline-block', marginTop: 44, border: `7px solid ${LIME}`, color: LIME,
              fontFamily: A, fontSize: 118, padding: '6px 44px', borderRadius: 20,
              ...slam(f, S(3) + 34, -3)}}>
              -28.5%
            </div>
          </div>
          <Bar frac={frac} fill={CREAM} ghost={CREAM} />
          <div style={{position: 'absolute', top: 1300, left: 72, right: 150}}>
            <Kicker color="rgba(253,251,246,0.6)">FIRST OUT OF THE BAR</Kicker>
          </div>
        </AbsoluteFill>
      )}

      {/* BEAT 4 — fuel / fees / waste chips, bar keeps shrinking */}
      {seg === 4 && (
        <AbsoluteFill style={{background: `radial-gradient(1000px 800px at 50% 30%, #3A1C0A, ${INK} 65%)`}}>
          <div style={{position: 'absolute', top: 280, left: 72, right: 150}}>
            <Kicker color="#FDBA74">THEN THE QUIET COSTS</Kicker>
          </div>
          <div style={{position: 'absolute', top: 420, left: 72, right: 150, display: 'flex',
            flexDirection: 'column', alignItems: 'center', gap: 34}}>
            {['FUEL', 'FEES', 'WASTE'].map((w, i) => (
              <div key={w} style={{fontFamily: A, fontSize: 132, lineHeight: 1, color: INK,
                background: i === 1 ? LIME : CREAM, padding: '14px 64px', borderRadius: 22,
                boxShadow: '0 26px 56px rgba(0,0,0,0.45)', ...slam(f, S(4) + 6 + i * 34, [-2.5, 1.8, -1.5][i])}}>
                {w}
              </div>
            ))}
          </div>
          <Bar frac={frac} fill={TERRA} ghost={CREAM} />
          <div style={{position: 'absolute', top: 1300, left: 72, right: 150}}>
            <Kicker color="rgba(253,251,246,0.55)">THE LINE NEVER SHOWS THESE</Kicker>
          </div>
        </AbsoluteFill>
      )}

      {/* BEAT 5 — what's left: net over 36 days */}
      {seg === 5 && (
        <AbsoluteFill style={{background: `linear-gradient(170deg, ${CREAM}, #EAF2E4)`}}>
          <div style={{position: 'absolute', top: 300, left: 72, right: 150}}>
            <Kicker color={GREEN}>WHAT'S LEFT?</Kicker>
          </div>
          <div style={{position: 'absolute', top: 460, left: 40, right: 110, textAlign: 'center'}}>
            <div style={{fontFamily: A, fontSize: 248, lineHeight: 0.98, color: GREEN, ...slam(f, S(5) + 4, -0.8)}}>
              ${netCount.toLocaleString()}
            </div>
            <div style={{fontFamily: M, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: '#5A5340', marginTop: 34,
              opacity: fade(f, S(5) + 36, 10)}}>
              NET · 36 SERVICE DAYS
            </div>
          </div>
          <Bar frac={frac} fill="#2E7D4F" ghost={TERRA} />
          <div style={{position: 'absolute', top: 1300, left: 72, right: 150}}>
            <Kicker color="#98A2B3">A THIRD OF THE LINE'S MONEY</Kicker>
          </div>
        </AbsoluteFill>
      )}

      {/* BEAT 6 — hero numeral: net per day */}
      {seg === 6 && (
        <AbsoluteFill style={{background: `radial-gradient(1000px 820px at 50% 36%, #1E5C38, ${GREEN} 66%)`}}>
          <div style={{position: 'absolute', top: 290, left: 72, right: 150}}>
            <Kicker color={LIME}>THE ONE NUMBER THAT MATTERS</Kicker>
          </div>
          <div style={{position: 'absolute', top: 450, left: 40, right: 110, textAlign: 'center'}}>
            <div style={{fontFamily: A, fontSize: 400, lineHeight: 0.95, color: CREAM, ...slam(f, S(6) + 4, -1)}}>
              <span style={{fontFamily: M, fontWeight: 900, fontSize: 300}}>≈</span>$317
            </div>
            <div style={{fontFamily: A, fontSize: 150, lineHeight: 1, color: LIME, marginTop: 18,
              ...slam(f, S(6) + 30, 1.2)}}>
              A DAY
            </div>
            <div style={{fontFamily: M, fontWeight: 600, fontSize: 34, color: 'rgba(253,251,246,0.75)', marginTop: 40,
              opacity: fade(f, S(6) + 52, 10)}}>
              about — from these sample months
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* BEAT 7 — soft ending poster, EndCard fades over it */}
      {seg >= 7 && (
        <AbsoluteFill style={{background: `radial-gradient(1000px 800px at 50% 34%, #E85D1F, ${TERRA} 58%, ${TERRA_D})`}}>
          <div style={{position: 'absolute', top: 520, left: 40, right: 110, textAlign: 'center'}}>
            <div style={{fontFamily: A, fontSize: 160, lineHeight: 1, color: CREAM, ...slam(f, S(7) + 2, -1)}}>
              COUNT THE NET,
            </div>
            <div style={{fontFamily: A, fontSize: 160, lineHeight: 1, color: LIME, marginTop: 20,
              ...slam(f, S(7) + 24, 1)}}>
              NOT THE LINE.
            </div>
          </div>
        </AbsoluteFill>
      )}

      <Grain dark={!creamBeat} />
      <Brand light={!creamBeat} />
      <KeyLine starts={starts} displays={displays} light={!creamBeat} />
      <EndCard color={TERRA} line="Count the net, not the line." />
    </AbsoluteFill>
  );
};
