import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Brand, EndCard, Grain, KeyLine, M, clamp, fade, pop, segF} from './shared';

const TEAL = '#0F766E';
const INK = '#1C2422';
const GREY = '#6B7280';
const RED = '#B42318';

/* V2 — STORY / F2 Chat-Message Story. Value-first: no product, no price, no CTA.
   A cleaner's month in chat bubbles + job cards; colour (teal) arrives only
   when every job and payment lands on one page. */
export const V2: React.FC<{starts: number[]; displays: string[]}> = ({starts, displays}) => {
  const f = useCurrentFrame();
  const {durationInFrames: dur} = useVideoConfig();
  const fallback = [0, 55, 147, 257, 376, 477, 587, 761];
  const S = (i: number) => (starts && starts[i] !== undefined ? segF(starts, i) : fallback[i]);

  const turn = S(5); // "lined up ... on one page"
  const clarity = fade(f, turn, 36); // 0 messy grey -> 1 teal calm
  const hookOut = interpolate(f, [S(2) - 10, S(2) + 26], [1, 0], clamp);
  const hookS = pop(f, 2, 13);

  // unread badge climbs as bubbles land, resolves at the turn
  const bubbleAt = [S(1), S(1) + 34, S(2), S(2) + 40, S(3) + 18];
  const unread = bubbleAt.filter((at) => f >= at).length;

  const msgs: {text: string; mine?: boolean; tick?: string}[] = [
    {text: 'Can you come Thursday?'},
    {text: 'Running late, sorry'},
    {text: 'Just sent it, I think.', tick: '✓✓'},
    {text: 'Same time next week?'},
    {text: 'Did that go through?'},
  ];
  const jobs = ['House cleaned ✓', 'House cleaned ✓', 'House cleaned ✓'];
  const months: [string, string, string, number][] = [
    ['JAN', '5 jobs', '$820', 5],
    ['FEB', '7 jobs', '$1,395', 7],
    ['MAR', '16 jobs', '$2,605', 16],
  ];
  const rows: [string, string, string, boolean][] = [
    ['January · 5 jobs', '$820', 'PAID', false],
    ['February · 7 jobs', '$1,395', 'PAID', false],
    ['March · 16 jobs', '$2,605', 'PAID', false],
    ['Still unpaid', '$540', 'UNPAID', true],
  ];
  const billed = Math.round(
    interpolate(f, [S(6) + 8, S(6) + 78], [0, 10460], {...clamp, easing: (x: number) => 1 - Math.pow(1 - x, 3)}),
  );
  const stampAt = S(6) + 62;
  const cardS = pop(f, turn + 6, 14);
  const breathe = 1 + 0.008 * Math.sin(f / 22);

  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#ECEEF0 0%,#DFE3E6 55%,#D2D8DC 100%)', fontFamily: M, overflow: 'hidden'}}>
      {/* teal wash arrives with clarity */}
      <AbsoluteFill style={{background: 'linear-gradient(165deg,#E6F4F1 0%,#CFEAE4 60%,#B9DED6 100%)', opacity: clarity}} />
      <Brand />

      {/* HOOK — poster line, readable in second 1, then yields to the thread */}
      <div style={{
        position: 'absolute', top: 158, left: 72, right: 170, zIndex: 20,
        opacity: hookOut * fade(f, 0, 5),
        transform: `translateY(${interpolate(f, [S(2) - 10, S(2) + 26], [0, -46], clamp)}px) scale(${0.86 + 0.14 * Math.min(hookS, 1.03)})`,
        transformOrigin: 'left top',
        filter: `blur(${interpolate(f, [S(2) - 10, S(2) + 26], [0, 7], clamp)}px)`,
      }}>
        <div style={{fontWeight: 900, fontSize: 88, lineHeight: 1.04, letterSpacing: -1.5, color: INK}}>Busy every day.</div>
        <div style={{fontWeight: 900, fontSize: 88, lineHeight: 1.04, letterSpacing: -1.5, color: '#9AA1A6'}}>Broke every month.</div>
      </div>

      {/* CHAT WORLD — shrinks, dims and blurs away at the turn */}
      <div style={{
        position: 'absolute', top: 430, left: 72, right: 130, zIndex: 10,
        opacity: interpolate(f, [turn, turn + 34], [1, 0.14], clamp),
        transform: `translateY(${interpolate(f, [turn, turn + 40], [0, -70], clamp)}px) scale(${interpolate(f, [turn, turn + 40], [1, 0.93], clamp)})`,
        filter: `blur(${interpolate(f, [turn, turn + 34], [0, 6], clamp)}px) saturate(${interpolate(f, [S(4), S(4) + 30], [1, 0.35], clamp)})`,
      }}>
        {/* thread header + climbing unread badge */}
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 26}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
            <div style={{width: 58, height: 58, borderRadius: '50%', background: '#B9C0C6', color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 30}}>C</div>
            <div>
              <div style={{fontWeight: 900, fontSize: 36, color: INK, lineHeight: 1.1}}>Clients</div>
              <div style={{fontWeight: 600, fontSize: 25, color: GREY}}>house after house…</div>
            </div>
          </div>
          <div style={{
            background: clarity > 0.5 ? TEAL : RED, color: '#fff', fontWeight: 900, fontSize: 29,
            padding: '9px 26px', borderRadius: 999, boxShadow: '0 12px 28px rgba(20,30,28,0.25)',
            transform: `scale(${1 + 0.1 * Math.abs(Math.sin(f / 7)) * (f < turn ? 1 : 0)})`,
            opacity: fade(f, S(1), 8),
          }}>{f >= turn ? 'one page ✓' : `${Math.max(unread, 1)} unread`}</div>
        </div>

        {/* bubbles, typing dots before the problem messages */}
        <div style={{display: 'flex', flexDirection: 'column', gap: 20}}>
          {msgs.map((m, i) => {
            const at = bubbleAt[i];
            const s = pop(f, at, 11); // back.out feel, tiny overshoot
            const typing = f >= at - 20 && f < at;
            return (
              <React.Fragment key={i}>
                {typing && (
                  <div style={{alignSelf: 'flex-start', background: '#fff', borderRadius: '28px 28px 28px 8px',
                    padding: '22px 30px', display: 'flex', gap: 10, boxShadow: '0 12px 30px rgba(20,30,28,0.12)'}}>
                    {[0, 1, 2].map((d) => (
                      <div key={d} style={{width: 15, height: 15, borderRadius: '50%', background: '#9AA1A6',
                        opacity: 0.35 + 0.65 * Math.abs(Math.sin((f + d * 5) / 6)),
                        transform: `translateY(${-5 * Math.abs(Math.sin((f + d * 5) / 6))}px)`}} />
                    ))}
                  </div>
                )}
                {f >= at && (
                  <div style={{
                    alignSelf: 'flex-start', maxWidth: '84%', background: '#fff',
                    borderRadius: '30px 30px 30px 8px', padding: '24px 34px',
                    fontSize: 40, fontWeight: 600, color: '#2B3331', lineHeight: 1.2,
                    boxShadow: '0 16px 38px rgba(20,30,28,0.14)',
                    opacity: fade(f, at, 6),
                    transform: `translateY(${(1 - Math.min(s, 1.06)) * 54}px) scale(${0.9 + 0.1 * Math.min(s, 1.06)}) rotate(${i % 2 ? 0.6 : -0.6}deg)`,
                    transformOrigin: 'left bottom',
                  }}>
                    {m.text}
                    {m.tick && <span style={{marginLeft: 16, fontSize: 28, color: '#9AA1A6', fontWeight: 800}}>{m.tick}</span>}
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* job cards stacking, slightly rotated, back to back */}
        <div style={{position: 'relative', height: 150, marginTop: 30}}>
          {jobs.map((j, i) => {
            const at = S(2) + 14 + i * 26;
            const s = pop(f, at, 12);
            return (
              <div key={i} style={{
                position: 'absolute', left: i * 210, top: i * 16, background: '#F7F8F8',
                borderRadius: 18, padding: '20px 30px', fontWeight: 800, fontSize: 32, color: '#4B5563',
                boxShadow: '0 18px 42px rgba(20,30,28,0.18)', opacity: fade(f, at, 6),
                transform: `translateY(${(1 - Math.min(s, 1.05)) * 60}px) rotate(${[-4, 2.5, -2][i]}deg) scale(${0.92 + 0.08 * Math.min(s, 1.05)})`,
              }}>{j}</div>
            );
          })}
        </div>
      </div>

      {/* MONTH COUNTER — Jan/Feb/Mar fill in, March dots pile up */}
      <div style={{
        position: 'absolute', left: 72, right: 130, top: 1330, zIndex: 12,
        opacity: interpolate(f, [turn, turn + 30], [1, 0], clamp),
      }}>
        <div style={{display: 'flex', gap: 18}}>
          {months.map((m, i) => {
            const at = S(3) + i * 30;
            const s = pop(f, at, 13);
            return (
              <div key={m[0]} style={{
                flex: 1, background: 'rgba(255,255,255,0.92)', borderRadius: 22, padding: '22px 26px',
                boxShadow: '0 18px 44px rgba(20,30,28,0.16)', opacity: fade(f, at, 7),
                transform: `translateY(${(1 - Math.min(s, 1.04)) * 48}px) scale(${0.95 + 0.05 * Math.min(s, 1.04)})`,
              }}>
                <div style={{fontWeight: 900, letterSpacing: 3, fontSize: 26, color: GREY}}>{m[0]}</div>
                <div style={{fontWeight: 900, fontSize: 44, color: INK, marginTop: 4}}>{m[1]}</div>
                <div style={{fontWeight: 700, fontSize: 31, color: GREY}}>{m[2]}</div>
                <div style={{height: 12, background: '#E5E7EB', borderRadius: 999, marginTop: 16, overflow: 'hidden'}}>
                  <div style={{height: '100%', borderRadius: 999, background: '#9AA1A6',
                    width: `${interpolate(f, [at + 6, at + 36], [0, (m[3] / 16) * 100], clamp)}%`}} />
                </div>
              </div>
            );
          })}
        </div>
        {/* March calendar dots: 16 jobs, one dot each */}
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24, maxWidth: 640}}>
          {Array.from({length: 16}).map((_, i) => {
            const at = S(3) + 62 + i * 4;
            return <div key={i} style={{width: 26, height: 26, borderRadius: '50%', background: '#7C858C',
              opacity: fade(f, at, 5), transform: `scale(${Math.min(pop(f, at, 10), 1.15)})`}} />;
          })}
        </div>
      </div>

      {/* PATTERN INTERRUPT — the question the thread can't answer */}
      {f >= S(4) && f < turn + 16 && (
        <div style={{
          position: 'absolute', top: 760, left: 0, right: 90, zIndex: 25, textAlign: 'center',
          opacity: interpolate(f, [S(4), S(4) + 10, turn, turn + 16], [0, 1, 1, 0], clamp),
          transform: `rotate(-7deg) scale(${0.8 + 0.2 * Math.min(pop(f, S(4), 11), 1.06)})`,
        }}>
          <span style={{display: 'inline-block', border: `7px solid ${RED}`, color: RED, fontWeight: 900,
            fontSize: 74, letterSpacing: 4, padding: '14px 48px', borderRadius: 18,
            background: 'rgba(253,251,246,0.82)'}}>PAID?</span>
        </div>
      )}

      {/* RESOLUTION — one calm page, rows settle, total clear, $540 surfaces */}
      {f >= turn - 4 && (
        <div style={{
          position: 'absolute', left: 72, right: 130, top: 400, zIndex: 30,
          background: '#FFFFFF', borderRadius: 38, padding: '44px 44px 38px',
          boxShadow: '0 44px 100px rgba(15,60,54,0.30)',
          opacity: fade(f, turn + 6, 10),
          transform: `translateY(${(1 - Math.min(cardS, 1)) * 130}px) scale(${(0.94 + 0.06 * Math.min(cardS, 1.02)) * breathe})`,
        }}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
            <div>
              <div style={{fontWeight: 900, letterSpacing: 3, fontSize: 29, color: TEAL}}>ONE PAGE</div>
              <div style={{fontWeight: 600, fontSize: 29, color: GREY, marginTop: 6}}>every job · every payment</div>
            </div>
            <div style={{textAlign: 'right'}}>
              <div style={{fontWeight: 900, fontSize: 66, color: INK, lineHeight: 1}}>${billed.toLocaleString()}</div>
              <div style={{fontWeight: 700, fontSize: 26, color: GREY, marginTop: 6}}>billed · 65 jobs · Jan–Jun</div>
            </div>
          </div>

          <div style={{display: 'flex', flexDirection: 'column', gap: 16, marginTop: 36}}>
            {rows.map((r, i) => {
              const at = S(6) + i * 18;
              const s = pop(f, at, 14);
              const hot = r[3] && f >= stampAt;
              return (
                <div key={i} style={{
                  position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  background: hot ? '#FEF3E2' : '#F2F7F5', borderRadius: 20, padding: '24px 30px',
                  boxShadow: hot ? '0 0 0 4px rgba(180,35,24,0.35), 0 18px 40px rgba(180,35,24,0.16)' : 'none',
                  opacity: fade(f, at, 7),
                  transform: `translateY(${(1 - Math.min(s, 1.03)) * 44}px) scale(${0.97 + 0.03 * Math.min(s, 1.03)})`,
                }}>
                  <div style={{fontWeight: 700, fontSize: 34, color: INK}}>{r[0]}</div>
                  <div style={{textAlign: 'right'}}>
                    <div style={{fontWeight: 900, fontSize: 42, color: r[3] ? RED : TEAL}}>{r[1]}</div>
                    <div style={{fontWeight: 900, fontSize: 22, letterSpacing: 2.5, color: r[3] ? RED : '#2E7D4F'}}>{r[2]} {r[3] ? '' : '✓'}</div>
                  </div>
                  {r[3] && f >= stampAt && (
                    <div style={{
                      position: 'absolute', right: 150, top: -26, border: `5px solid ${RED}`, color: RED,
                      fontWeight: 900, fontSize: 30, letterSpacing: 3, padding: '6px 22px', borderRadius: 12,
                      background: 'rgba(254,243,226,0.9)', opacity: fade(f, stampAt, 4),
                      transform: `rotate(-9deg) scale(${0.6 + 0.4 * Math.min(pop(f, stampAt, 9), 1.12)})`,
                    }}>HIDING IN THE THREAD</div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 34,
            opacity: fade(f, S(6) + 86, 12)}}>
            <div style={{fontWeight: 700, fontSize: 30, color: GREY}}>net margin</div>
            <div style={{background: TEAL, color: '#fff', fontWeight: 900, fontSize: 34,
              padding: '10px 30px', borderRadius: 999}}>12.5%</div>
          </div>
        </div>
      )}

      <Grain />
      {f < dur - 52 && <KeyLine starts={starts} displays={displays} />}
      <EndCard color={TEAL} line="Busy is not the same as paid." />
    </AbsoluteFill>
  );
};
