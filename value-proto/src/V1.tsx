import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Brand, EndCard, Grain, KeyLine, M, clamp, fade, pop, segF} from './shared';

/**
 * V1 — value-first prototype (teach, never sell).
 * "3 rent mistakes that quietly cost small landlords thousands"
 * F4 Dashboard Zoom-Tour world, landlord green #256B42.
 * No product name, no price, no CTA — soft closing line only.
 * All figures are the approved sample numbers; nothing invented.
 */

const GREEN = '#256B42';
const DARK = '#14231A';
const RED = '#D92D20';
const AMBER = '#B54708';
const GREY = '#5B6B5E';

const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const money = (n: number) => '$' + Math.round(n).toLocaleString('en-US');

const BANNERS = [
  {n: '1', kicker: 'MISTAKE ONE', title: 'Partial payments', sub: 'never written down', color: RED},
  {n: '2', kicker: 'MISTAKE TWO', title: 'Late fees', sub: 'never charged', color: RED},
  {n: '3', kicker: 'MISTAKE THREE', title: 'One account', sub: 'profit stays unknown', color: RED},
  {n: '✓', kicker: 'ONE PAGE', title: 'Everything tracked', sub: 'due · paid · overdue · profit', color: GREEN},
];

export const V1: React.FC<{starts: number[]; displays: string[]}> = ({starts, displays}) => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const S = (i: number) => (starts[i] !== undefined ? segF(starts, i) : i * 120);
  const s1 = S(1), s2 = S(2), s3 = S(3), s4 = S(4), s5 = S(5), s7 = S(7);
  // phase: 0 hook · 1/2/3 mistakes · 4 resolution (one page)
  const phase = f < s1 ? 0 : f < s3 ? 1 : f < s5 ? 2 : f < s7 ? 3 : 4;
  const endAt = durationInFrames - 52;

  /* ---- camera: guided zoom-tour, ease in/out, never linear ---- */
  const camF = [0, s1, s1 + 26, s3, s3 + 26, s5, s5 + 26, s7, s7 + 26];
  const camScale =
    interpolate(f, camF, [1.0, 1.02, 1.13, 1.13, 1.16, 1.16, 1.13, 1.13, 1.0],
      {...clamp, easing: easeInOut}) + Math.sin(f / 30) * 0.004;
  const camY = interpolate(f, camF, [0, 0, -62, -62, -34, -34, -92, -92, 0],
    {...clamp, easing: easeInOut});
  const camX = interpolate(f, camF, [0, 0, -26, -26, -30, -30, -26, -26, 0],
    {...clamp, easing: easeInOut});

  /* ---- counters land on the spoken numbers ---- */
  const count = (target: number, at: number, len: number) =>
    interpolate(f, [at, at + len], [0, target], {...clamp, easing: easeOut});
  const due = count(22500, 4, 40);
  const collected = count(21150, 10, 42);
  const overdue = count(1350, 16, 34);
  const profit = count(2015, s7 + 8, 38);
  const barW = interpolate(f, [12, 56], [4, 94], {...clamp, easing: easeOut});

  /* ---- cursor choreography: arc to the row that matters, dip, ripple ---- */
  const curF = [0, s1, s1 + 32, s3, s3 + 32, s5, s5 + 32, s7, s7 + 32];
  const curX = interpolate(f, curF, [548, 548, 596, 596, 596, 596, 548, 548, 428],
    {...clamp, easing: easeInOut});
  const curY = interpolate(f, curF, [196, 196, 648, 648, 516, 516, 792, 792, 420],
    {...clamp, easing: easeInOut});
  const arrivals = [s1 + 32, s3 + 32, s5 + 32, s7 + 32];
  const dip = Math.max(...arrivals.map((at) =>
    interpolate(f, [at + 2, at + 6, at + 12], [0, 1, 0], clamp)));

  const rowStyle = (at: number, highlighted: boolean, dim: number, hlAt: number): React.CSSProperties => {
    const s = pop(f, at);
    const hl = highlighted ? Math.min(pop(f, hlAt, 13), 1) : 0;
    return {
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 20,
      background: '#fff', borderRadius: 22, padding: '22px 30px',
      boxShadow: highlighted
        ? `0 0 0 5px ${RED}, 0 26px 54px rgba(20,35,26,0.20)`
        : '0 16px 38px rgba(20,35,26,0.12)',
      opacity: fade(f, at, 8) * dim,
      transform: `translateY(${(1 - Math.min(s, 1)) * 44}px) scale(${0.96 + 0.04 * Math.min(s, 1) + 0.018 * hl})`,
    };
  };

  const banner = phase >= 1 ? BANNERS[phase - 1] : null;
  const bannerAt = [s1, s3, s5, s7][Math.max(0, phase - 1)];
  const bannerSpring = banner ? pop(f, bannerAt, 12) : 0;
  const hookOut = interpolate(f, [s1 - 8, s1 + 4], [1, 0], clamp);

  const noteIn = pop(f, s1 + 20, 11);
  const noteGone = interpolate(f, [s2 + 6, s2 + 24], [0, 1], clamp);
  const stampSpring = pop(f, s4 + 14, 10);
  const partialFade = phase === 4 ? 1
    : interpolate(f, [s2 + 8, s2 + 30], [1, 0.42], clamp);

  return (
    <AbsoluteFill style={{fontFamily: M, overflow: 'hidden',
      background: 'linear-gradient(168deg,#F7FAF3 0%,#EAF3E7 52%,#DCEBDC 100%)'}}>
      {/* background treatment: dot grid + soft green mesh + vignette */}
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(37,107,66,0.14) 2.2px, transparent 2.6px)',
        backgroundSize: '46px 46px', opacity: 0.5}} />
      <AbsoluteFill style={{background:
        'radial-gradient(760px 560px at 88% 6%, rgba(87,176,107,0.30), transparent 65%),' +
        'radial-gradient(900px 700px at 6% 96%, rgba(37,107,66,0.20), transparent 65%)'}} />

      {f < endAt && <Brand />}

      {/* ---------- HOOK: readable in second 1 ---------- */}
      {f < s1 + 6 && (
        <div style={{position: 'absolute', top: 138, left: 72, right: 130, zIndex: 10,
          opacity: hookOut, transform: `translateY(${(1 - hookOut) * -46}px) scale(${0.96 + 0.04 * hookOut})`}}>
          <div style={{display: 'inline-block', background: GREEN, color: '#FDFBF6', fontWeight: 800,
            fontSize: 27, letterSpacing: 4, padding: '10px 26px', borderRadius: 999,
            opacity: fade(f, 0, 6), transform: `translateY(${(1 - Math.min(pop(f, 0, 14), 1)) * 26}px)`}}>
            SMALL LANDLORDS
          </div>
          <div style={{marginTop: 22, fontWeight: 900, fontSize: 132, lineHeight: 0.98,
            letterSpacing: -2, color: DARK}}>
            <div style={{opacity: fade(f, 0, 5),
              transform: `translateY(${(1 - Math.min(pop(f, 0, 12), 1.04)) * 54}px)`}}>
              <span style={{color: GREEN}}>3</span> rent
            </div>
            <div style={{opacity: fade(f, 6, 5),
              transform: `translateY(${(1 - Math.min(pop(f, 6, 12), 1.04)) * 54}px)`}}>
              mistakes
            </div>
          </div>
          <div style={{marginTop: 16, height: 12, borderRadius: 999, background: RED,
            width: `${interpolate(f, [14, 36], [0, 62], {...clamp, easing: easeOut})}%`}} />
          <div style={{marginTop: 20, fontWeight: 700, fontSize: 46, color: '#33463A',
            opacity: fade(f, 12, 8),
            transform: `translateY(${(1 - Math.min(pop(f, 12, 14), 1)) * 30}px)`}}>
            that <span style={{background: 'linear-gradient(transparent 58%, rgba(255,214,64,0.85) 58%)',
              padding: '0 8px'}}>quietly</span> cost thousands
          </div>
        </div>
      )}

      {/* ---------- BIG NUMBERED MISTAKE CARD, lands on the spoken beat ---------- */}
      {banner && f < endAt && (
        <div style={{position: 'absolute', top: 168, left: 72, right: 130, zIndex: 12,
          background: 'rgba(255,255,255,0.96)', borderRadius: 34, padding: '34px 40px',
          display: 'flex', alignItems: 'center', gap: 36,
          boxShadow: '0 34px 74px rgba(20,35,26,0.22)',
          opacity: fade(f, bannerAt, 6),
          transform: `translateY(${(1 - Math.min(bannerSpring, 1)) * 70}px) ` +
            `scale(${0.92 + 0.08 * Math.min(bannerSpring, 1.03)}) rotate(${-0.7 * (1 - Math.min(bannerSpring, 1))}deg)`}}>
          <div style={{flexShrink: 0, width: 158, height: 158, borderRadius: '50%',
            background: banner.color, color: '#fff', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontWeight: 900, fontSize: 92,
            boxShadow: `0 20px 44px ${banner.color}55`,
            transform: `scale(${0.7 + 0.3 * Math.min(pop(f, bannerAt + 3, 10), 1.06)})`}}>
            {banner.n}
          </div>
          <div>
            <div style={{fontWeight: 800, fontSize: 27, letterSpacing: 4, color: banner.color}}>
              {banner.kicker}
            </div>
            <div style={{fontWeight: 900, fontSize: banner.title.length > 16 ? 54 : 62,
              lineHeight: 1.04, letterSpacing: -1, color: DARK, whiteSpace: 'nowrap'}}>
              {banner.title}
            </div>
            <div style={{fontWeight: 600, fontSize: 38, color: GREY, marginTop: 4}}>{banner.sub}</div>
            <div style={{display: 'flex', gap: 10, marginTop: 16}}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{width: 44, height: 10, borderRadius: 999,
                  background: phase === 4 || i < phase ? (phase === 4 ? GREEN : RED) : '#D8E2D8'}} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ---------- DASHBOARD (rebuilt UI, camera tours it) ---------- */}
      <div style={{position: 'absolute', left: 72, right: 130, top: 560, zIndex: 5,
        transform: `translate(${camX}px, ${camY}px) scale(${camScale})`,
        transformOrigin: '50% 50%'}}>
        <div style={{position: 'relative', background: '#FDFBF6', borderRadius: 40, padding: 36,
          boxShadow: '0 46px 100px rgba(23,61,40,0.26)'}}>

          {/* header */}
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
            opacity: phase === 1 || phase === 3 ? 0.5 : 1}}>
            <div>
              <div style={{fontWeight: 900, letterSpacing: 3, color: GREEN, fontSize: 30}}>RENT LEDGER</div>
              <div style={{fontSize: 29, color: GREY, fontWeight: 600, marginTop: 4}}>
                every unit · every month
              </div>
            </div>
            <div style={{textAlign: 'right'}}>
              <div style={{fontWeight: 900, fontSize: 48, color: GREEN, lineHeight: 1}}>91.7%</div>
              <div style={{fontWeight: 800, fontSize: 21, letterSpacing: 2, color: GREY, marginTop: 4}}>
                OCCUPANCY
              </div>
            </div>
          </div>

          {/* stat trio */}
          <div style={{display: 'flex', gap: 16, marginTop: 26,
            opacity: phase === 1 || phase === 3 ? 0.45 : 1}}>
            {[
              {label: 'RENT DUE', value: money(due), color: DARK, bg: '#EEF4EC'},
              {label: 'COLLECTED', value: money(collected), color: GREEN, bg: '#E7F2E4'},
              {label: 'OVERDUE', value: money(overdue), color: RED, bg: '#FDECEA'},
            ].map((st, i) => (
              <div key={st.label} style={{flex: 1, background: st.bg, borderRadius: 22,
                padding: '20px 22px', opacity: fade(f, 4 + i * 6, 8),
                transform: `translateY(${(1 - Math.min(pop(f, 4 + i * 6), 1)) * 34}px)` +
                  (i === 2 && phase === 2 ? ` scale(${1 + 0.02 * Math.sin(f / 5)})` : '')}}>
                <div style={{fontWeight: 800, fontSize: 21, letterSpacing: 2, color: GREY}}>{st.label}</div>
                <div style={{fontWeight: 900, fontSize: 47, color: st.color, marginTop: 4, whiteSpace: 'nowrap'}}>
                  {st.value}
                </div>
              </div>
            ))}
          </div>

          {/* collected-vs-due bar */}
          <div style={{marginTop: 22, opacity: phase === 1 || phase === 3 ? 0.45 : 1}}>
            <div style={{height: 20, background: '#E4EBE0', borderRadius: 999, overflow: 'hidden'}}>
              <div style={{height: '100%', width: `${barW}%`, borderRadius: 999,
                background: `linear-gradient(90deg, ${GREEN}, #57B06B)`}} />
            </div>
            <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 8,
              fontSize: 24, fontWeight: 700, color: GREY}}>
              <span>collected</span><span>still owed</span>
            </div>
          </div>

          {/* rows */}
          <div style={{display: 'flex', flexDirection: 'column', gap: 16, marginTop: 20}}>
            <div style={rowStyle(8, false, phase >= 1 && phase <= 3 ? 0.55 : 1, 0)}>
              <div>
                <div style={{fontWeight: 800, fontSize: 38, color: DARK}}>Maple St</div>
                <div style={{fontWeight: 600, fontSize: 27, color: GREY}}>rent received</div>
              </div>
              <div style={{textAlign: 'right'}}>
                <div style={{fontWeight: 900, fontSize: 44, color: GREEN}}>$2,400</div>
                <div style={{fontWeight: 800, fontSize: 22, letterSpacing: 2, color: GREEN}}>PAID ✓</div>
              </div>
            </div>

            <div style={rowStyle(16, phase === 2, phase === 1 || phase === 3 ? 0.5 : 1, s3)}>
              <div>
                <div style={{fontWeight: 800, fontSize: 38, color: DARK}}>Oak Ave</div>
                <div style={{fontWeight: 600, fontSize: 27,
                  color: phase === 2 ? RED : GREY}}>
                  {phase === 4 ? 'due date tracked · fee applied'
                    : phase >= 2 ? 'due date: — — —  ·  no late fee'
                    : 'awaiting payment'}
                </div>
              </div>
              <div style={{textAlign: 'right'}}>
                <div style={{fontWeight: 900, fontSize: 44, color: RED,
                  transform: phase === 2 ? `scale(${1 + 0.025 * Math.sin(f / 5)})` : 'none'}}>$1,350</div>
                <div style={{fontWeight: 800, fontSize: 22, letterSpacing: 2, color: RED}}>OVERDUE</div>
              </div>
            </div>

            <div style={{...rowStyle(24, phase === 1, phase === 2 || phase === 3 ? 0.5 : 1, s1),
              opacity: fade(f, 24, 8) * (phase === 2 || phase === 3 ? 0.5 : partialFade)}}>
              <div>
                <div style={{fontWeight: 800, fontSize: 38, color: DARK,
                  textDecoration: phase >= 1 && phase < 4 && f > s2 + 20 ? 'line-through' : 'none',
                  textDecorationColor: RED, textDecorationThickness: 5}}>Partial payment</div>
                <div style={{fontWeight: 600, fontSize: 27, color: phase === 1 && f > s2 ? RED : GREY}}>
                  {phase === 4 ? 'written down · dated'
                    : f > s2 && phase >= 1 ? 'remaining balance: ???'
                    : 'some now · rest next week'}
                </div>
              </div>
              <div style={{textAlign: 'right'}}>
                <div style={{fontWeight: 900, fontSize: 40,
                  color: phase === 4 ? GREEN : AMBER}}>
                  {phase === 4 ? 'TRACKED ✓' : 'UNWRITTEN'}
                </div>
                <div style={{fontWeight: 800, fontSize: 22, letterSpacing: 2, color: GREY}}>
                  {phase === 4 ? 'NOTHING LOST' : 'NO RECORD'}
                </div>
              </div>
            </div>
          </div>

          {/* profit footer — mistake 3 lives here */}
          <div style={{marginTop: 20, borderRadius: 24, padding: '24px 30px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            background: phase === 3 ? '#FFF4E5' : phase === 4 ? '#E7F2E4' : '#F2F5EF',
            boxShadow: phase === 3 ? `0 0 0 5px ${AMBER}, 0 24px 50px rgba(20,35,26,0.18)`
              : 'inset 0 0 0 2px rgba(37,107,66,0.14)',
            opacity: phase === 1 || phase === 2 ? 0.55 : 1,
            transform: phase === 3 ? `scale(${1 + 0.012 * Math.min(pop(f, s5, 13), 1)})` : 'none'}}>
            <div>
              <div style={{fontWeight: 900, letterSpacing: 3, fontSize: 27, color: DARK}}>NET PROFIT</div>
              <div style={{display: 'flex', gap: 10, marginTop: 12,
                opacity: phase >= 3 ? fade(f, s5 + 16, 10) : 0}}>
                <span style={{background: GREEN, color: '#fff', fontWeight: 800, fontSize: 22,
                  padding: '7px 18px', borderRadius: 999}}>RENT IN ↓</span>
                <span style={{background: AMBER, color: '#fff', fontWeight: 800, fontSize: 22,
                  padding: '7px 18px', borderRadius: 999}}>EXPENSES OUT ↓</span>
              </div>
              <div style={{fontWeight: 600, fontSize: 26, color: GREY, marginTop: 10}}>
                {phase === 4 ? 'separated · known, not guessed'
                  : phase === 3 ? 'both in the same account'
                  : 'rent in · expenses out'}
              </div>
            </div>
            <div style={{fontWeight: 900, fontSize: 68, whiteSpace: 'nowrap',
              color: phase === 4 ? GREEN : phase === 3 ? RED : '#A8B8AA',
              transform: phase === 3 ? `rotate(${2.4 * Math.sin(f / 7)}deg)` : 'none'}}>
              {phase === 4 ? money(profit) : phase === 3 ? '???' : '— — —'}
            </div>
          </div>

          {/* cursor + click ripples (inside the dashboard world) */}
          {arrivals.map((at, i) => {
            const p = interpolate(f, [at + 4, at + 26], [0, 1], clamp);
            if (f < at + 4 || f > at + 28) return null;
            return (
              <div key={i} style={{position: 'absolute', left: curX - 8, top: curY - 8, zIndex: 8,
                width: 76, height: 76, borderRadius: '50%', border: `6px solid ${GREEN}`,
                opacity: 0.85 * (1 - p), transform: `scale(${0.35 + 1.5 * p})`,
                transformOrigin: '0 0', pointerEvents: 'none'}} />
            );
          })}
          <div style={{position: 'absolute', left: curX, top: curY, zIndex: 9,
            transform: `scale(${1 - 0.18 * dip})`, transformOrigin: '0 0',
            filter: 'drop-shadow(0 10px 16px rgba(20,35,26,0.35))', pointerEvents: 'none'}}>
            <svg width="58" height="58" viewBox="0 0 24 24">
              <path d="M4 2 L20 12 L12 14 L9 22 Z" fill={DARK} stroke="#fff" strokeWidth="1.6" />
            </svg>
          </div>
        </div>
      </div>

      {/* spotlight dim during each mistake */}
      <AbsoluteFill style={{zIndex: 6, pointerEvents: 'none',
        opacity: phase >= 1 && phase <= 3 ? 1 : 0,
        background: 'radial-gradient(720px 560px at 46% 64%, transparent 52%, rgba(20,35,26,0.20) 100%)'}} />

      {/* pattern interrupt 1: the sticky note that vanishes */}
      {phase === 1 && (
        <div style={{position: 'absolute', right: 158, top: 512, zIndex: 20,
          background: '#FFF3A6', borderRadius: 10, padding: '24px 34px',
          boxShadow: '0 24px 48px rgba(90,70,10,0.30)',
          opacity: fade(f, s1 + 20, 6) * (1 - noteGone),
          transform: `rotate(${-5 - 14 * noteGone}deg) ` +
            `scale(${(0.6 + 0.4 * Math.min(noteIn, 1.05)) * (1 - 0.55 * noteGone)}) ` +
            `translateY(${90 * noteGone}px)`}}>
          <div style={{fontWeight: 800, fontSize: 42, color: '#5A4A00'}}>“rest next week”</div>
          <div style={{fontWeight: 700, fontSize: 28, color: '#8A7400', marginTop: 4}}>
            not written down anywhere
          </div>
        </div>
      )}

      {/* pattern interrupt 2: NO LATE FEE stamp slams on the spoken beat */}
      {phase === 2 && f > s4 + 10 && (
        <div style={{position: 'absolute', right: 168, top: 1046, zIndex: 20,
          border: `7px solid ${RED}`, color: RED, borderRadius: 16, padding: '12px 34px',
          fontWeight: 900, fontSize: 52, letterSpacing: 2, background: 'rgba(253,236,234,0.88)',
          opacity: fade(f, s4 + 14, 4),
          transform: `rotate(-8deg) scale(${1.75 - 0.75 * Math.min(stampSpring, 1)})`}}>
          NO LATE FEE
        </div>
      )}

      {/* pattern interrupt 3: question marks pop over the unknown profit */}
      {phase === 3 && ['?', '?', '?'].map((q, i) => {
        const at = s5 + 34 + i * 9;
        const s = pop(f, at, 9);
        return (
          <div key={i} style={{position: 'absolute', zIndex: 20,
            right: 196 + i * 74, top: 1238 - (i % 2) * 44,
            fontWeight: 900, fontSize: 84, color: RED,
            opacity: fade(f, at, 5) * interpolate(f, [s7 - 16, s7], [1, 0], clamp),
            transform: `rotate(${[-12, 6, 14][i]}deg) scale(${Math.min(s, 1.08)}) ` +
              `translateY(${Math.sin(f / 8 + i * 2) * 7}px)`}}>
            {q}
          </div>
        );
      })}

      <AbsoluteFill style={{pointerEvents: 'none',
        background: 'radial-gradient(120% 90% at 50% 42%, transparent 62%, rgba(20,35,26,0.16) 100%)'}} />
      <Grain />

      {f < endAt && <KeyLine starts={starts} displays={displays} />}
      <EndCard color={GREEN} line="Track it on one page. That's the whole trick." />
    </AbsoluteFill>
  );
};
