import React from "react";
import {
  AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import timing from "./timing.json";

const FPS = 30;
const GREEN = "#256B42", DARK = "#14351F", CREAM = "#FDFBF6", INK = "#1C2B21";
const AMBER = "#D97706", RED = "#DC2626", YEL = "#FEF3C7", YELB = "#F59E0B";
const BLUE = "#DBEAFE", BLUEB = "#3B82F6", MIST = "#E7F0E9";
const FONT = "Montserrat, sans-serif";

type Beat = (typeof timing.beats)[number];

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

function useBeat(): { beat: Beat; lf: number; p: number; idx: number } {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = timing.beats.findIndex((b) => t >= b.start && t < b.start + b.dur);
  if (idx < 0) idx = timing.beats.length - 1;
  const beat = timing.beats[idx];
  const lf = frame - Math.round(beat.start * FPS);
  return { beat, lf, p: Math.min(1, Math.max(0, lf / (beat.dur * FPS))), idx };
}

/** spring pop 0->1 starting at frame `at` */
const pop = (lf: number, at: number, damping = 14) =>
  lf < at ? 0 : spring({ frame: lf - at, fps: FPS, config: { damping, stiffness: 160, mass: 0.7 } });

const fadeUp = (lf: number, at: number, dist = 36) => {
  const s = pop(lf, at, 20);
  return { opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * dist}px)` };
};

const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

const Count: React.FC<{ to: number; lf: number; at: number; dur?: number; fmt?: (n: number) => string }> =
  ({ to, lf, at, dur = 36, fmt = money }) => {
    const t = ease(Math.min(1, Math.max(0, (lf - at) / dur)));
    return <>{fmt(to * t)}</>;
  };

/* ---------------- sheet ---------------- */
const RENT_ROWS: [string, string, number, number][] = [
  ["Apr", "Maple St Duplex", 2400, 2400],
  ["Apr", "Oak Ave House", 1350, 1350],
  ["May", "Maple St Duplex", 2400, 2400],
  ["May", "Oak Ave House", 1350, 1350],
  ["Jun", "Maple St Duplex", 2400, 2400],
  ["Jun", "Oak Ave House", 1350, 0],
];

const Cell: React.FC<{
  w: number; children?: React.ReactNode; bg?: string; bold?: boolean;
  color?: string; align?: string; size?: number; ring?: string; opacity?: number;
}> = ({ w, children, bg = "#fff", bold, color = INK, align = "left", size = 30, ring, opacity = 1 }) => (
  <div style={{
    width: w, padding: "13px 18px", background: bg, color, opacity,
    fontFamily: FONT, fontSize: size, fontWeight: bold ? 800 : 600,
    textAlign: align as any, borderRight: "1px solid #DCE5DE", borderBottom: "1px solid #DCE5DE",
    boxShadow: ring ? `inset 0 0 0 4px ${ring}` : undefined, whiteSpace: "nowrap", overflow: "hidden",
  }}>{children}</div>
);

const SectionTitle: React.FC<{ children: string; lf: number; at: number }> = ({ children, lf, at }) => (
  <div style={{
    ...fadeUp(lf, at, 16), fontFamily: FONT, fontWeight: 800, fontSize: 34, color: "#fff",
    background: GREEN, padding: "12px 22px", borderRadius: "14px 14px 0 0", letterSpacing: 1,
  }}>{children}</div>
);

/** The tracker sheet. focus zooms the camera; state flags drive highlights. */
const Sheet: React.FC<{
  lf: number; focus: "full" | "rent" | "expenses" | "summary";
  mode?: "sample" | "setup" | "maple" | "oak" | "partial" | "plain";
  p: number;
}> = ({ lf, focus, mode = "plain", p }) => {
  const cam = {
    full: { s: 0.84, x: 0, y: -30 },
    rent: { s: 1.32, x: 0, y: 150 },
    expenses: { s: 1.22, x: 0, y: -120 },
    summary: { s: 1.18, x: 0, y: -330 },
  }[focus];
  const zoom = interpolate(p, [0, 0.25], [cam.s * 0.94, cam.s], clamp);
  const drift = 1 + p * 0.02;
  const colW = [110, 360, 150, 190, 190, 200];
  const heads = ["Month", "Property", "Tenant", "Due", "Paid", "Balance"];
  const headGlow = mode === "plain" && focus === "rent"
    ? Math.floor(interpolate(p, [0.15, 0.8], [0, 5.99], clamp)) : -1;

  return (
    <div style={{
      position: "absolute", left: "50%", top: 96, width: 1200, marginLeft: -600,
      transform: `translate(${cam.x}px, ${cam.y}px) scale(${zoom * drift})`,
      transformOrigin: "50% 30%",
      background: "#fff", borderRadius: 22, boxShadow: "0 30px 80px rgba(20,53,31,.25)",
      padding: 26,
    }}>
      {/* rent */}
      <SectionTitle lf={lf} at={0}>RENT — DUE · PAID · BALANCE</SectionTitle>
      <div style={{ display: "flex" }}>
        {heads.map((h, i) => (
          <Cell key={h} w={colW[i]} bold size={27} align={i > 2 ? "right" : "left"}
            bg={i === headGlow ? "#BBF7D0" : MIST} color={DARK}>{h}</Cell>
        ))}
      </div>
      {RENT_ROWS.map(([m, prop, due, paid], r) => {
        const isMapleJun = r === 4, isOakJun = r === 5;
        const rowAt = mode === "sample" ? r * 7 : 0;
        const dim = (mode === "maple" && !isMapleJun) || (mode === "oak" && !isOakJun) ||
                    (mode === "partial" && !isOakJun) ? 0.35 : 1;
        const setupFade = mode === "setup" ? Math.max(0.08, 1 - p * 1.6) : 1;
        const bal = due - paid;
        const partialPaid = mode === "partial" && p < 0.82 ? Math.round(650 * ease(Math.min(1, Math.max(0, (p - 0.35) / 0.3)))) : paid;
        const shownPaid = isOakJun ? partialPaid : paid;
        const shownBal = due - shownPaid;
        return (
          <div key={r} style={{ display: "flex", opacity: dim * setupFade, ...fadeUp(lf, rowAt, 14) }}>
            <Cell w={colW[0]}>{m}</Cell>
            <Cell w={colW[1]} bold={isMapleJun || isOakJun}>{prop}</Cell>
            <Cell w={colW[2]} color="#7A8A7E">—</Cell>
            <Cell w={colW[3]} align="right" bg={YEL}>{money(due)}</Cell>
            <Cell w={colW[4]} align="right" bg={YEL}
              ring={mode === "partial" && isOakJun ? YELB : undefined}
              color={isOakJun && shownPaid === 0 ? RED : INK} bold={isOakJun}>
              {mode === "partial" && isOakJun && p > 0.3 && p < 0.75
                ? <span style={{ filter: "blur(7px)" }}>{money(shownPaid)}</span>
                : money(shownPaid)}
            </Cell>
            <Cell w={colW[5]} align="right" bg={shownBal > 0 ? "#FEF3C7" : BLUE} bold
              color={shownBal > 0 ? AMBER : DARK}
              ring={(mode === "oak" || mode === "partial") && isOakJun ? AMBER : undefined}>
              {mode === "partial" && isOakJun && p > 0.3 && p < 0.82
                ? <span style={{ filter: "blur(7px)" }}>{money(shownBal)}</span>
                : money(shownBal)}
            </Cell>
          </div>
        );
      })}
      {mode === "maple" && (
        <div style={{
          position: "absolute", right: 90, top: 330, transform: `rotate(-10deg) scale(${pop(lf, 55, 9)})`,
          border: `6px solid ${GREEN}`, color: GREEN, fontFamily: FONT, fontWeight: 800,
          fontSize: 54, padding: "4px 26px", borderRadius: 14, background: "rgba(253,251,246,.85)",
        }}>PAID ✓</div>
      )}

      {/* expenses */}
      <div style={{ height: 26 }} />
      <SectionTitle lf={lf} at={4}>EXPENSES</SectionTitle>
      {[["Repair", "Maple St Duplex"], ["Insurance", "Oak Ave House"], ["Property tax", "Maple St Duplex"]].map(([cat, prop], i) => (
        <div key={cat} style={{ display: "flex", ...fadeUp(lf, focus === "expenses" ? 14 + i * 16 : 0, 14) }}>
          <Cell w={300}>{cat}</Cell>
          <Cell w={420}>{prop}</Cell>
          <Cell w={480} align="right" color={GREEN} bold>logged ✓</Cell>
        </div>
      ))}

      {/* summary */}
      <div style={{ height: 26 }} />
      <SectionTitle lf={lf} at={8}>MONTHLY SUMMARY — JAN TO JUN</SectionTitle>
      <div style={{ display: "flex" }}>
        {[
          ["Rent due", "$22,500", INK], ["Collected", "$21,150", GREEN],
          ["Outstanding", "$1,350", AMBER], ["Net profit", "$2,015", GREEN],
        ].map(([label, val, color], i) => (
          <div key={label} style={{
            width: 300, padding: "18px 20px", background: i === 2 ? "#FEF3C7" : MIST,
            borderRight: "1px solid #DCE5DE", ...fadeUp(lf, focus === "summary" ? 12 + i * 18 : 0, 18),
          }}>
            <div style={{ fontFamily: FONT, fontSize: 25, fontWeight: 700, color: "#5C6E60" }}>{label}</div>
            <div style={{ fontFamily: FONT, fontSize: 52, fontWeight: 800, color }}>{val}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------------- generic pieces ---------------- */
const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> =
  ({ children, size = 96, color = DARK, style }) => (
    <div style={{
      fontFamily: FONT, fontWeight: 800, fontSize: size, color, lineHeight: 1.12,
      letterSpacing: -1, textAlign: "center", ...style,
    }}>{children}</div>
  );

const Chip: React.FC<{ children: React.ReactNode; lf: number; at: number; bg?: string; color?: string; size?: number }> =
  ({ children, lf, at, bg = GREEN, color = "#fff", size = 40 }) => (
    <div style={{
      display: "inline-block", background: bg, color, fontFamily: FONT, fontWeight: 800,
      fontSize: size, padding: "14px 34px", borderRadius: 999,
      transform: `scale(${pop(lf, at, 11)})`, boxShadow: "0 14px 34px rgba(20,53,31,.28)",
    }}>{children}</div>
  );

const Card: React.FC<{ children: React.ReactNode; lf: number; at: number; w?: number; style?: React.CSSProperties }> =
  ({ children, lf, at, w = 760, style }) => (
    <div style={{
      width: w, background: "#fff", borderRadius: 26, padding: "44px 52px",
      boxShadow: "0 30px 80px rgba(20,53,31,.22)", ...fadeUp(lf, at, 44), ...style,
    }}>{children}</div>
  );

const Check: React.FC<{ lf: number; at: number; size?: number }> = ({ lf, at, size = 64 }) => {
  const s = pop(lf, at, 10);
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", background: GREEN, color: "#fff",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: FONT, fontWeight: 800, fontSize: size * 0.58, transform: `scale(${s})`, flexShrink: 0,
    }}>✓</div>
  );
};

const Center: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 34 }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap, padding: "70px 120px 150px" }}>
    {children}
  </AbsoluteFill>
);

/* ---------------- scenes ---------------- */
function Scene({ beat, lf, p }: { beat: Beat; lf: number; p: number }) {
  switch (beat.scene) {
    case "hook": {
      const words = ["Your tenant paid you this month.", "But did they pay you", "ALL of it?"];
      return (
        <AbsoluteFill style={{ background: `radial-gradient(1200px 700px at 50% 38%, #2E7D4F, ${DARK})`, alignItems: "center", justifyContent: "center", gap: 26, paddingBottom: 120 }}>
          <div style={{ ...fadeUp(lf, 4), fontFamily: FONT, fontSize: 58, fontWeight: 700, color: "#CFE8D6" }}>{words[0]}</div>
          <div style={{ ...fadeUp(lf, 52), fontFamily: FONT, fontSize: 104, fontWeight: 800, color: "#fff" }}>{words[1]}</div>
          <div style={{
            fontFamily: FONT, fontSize: 150, fontWeight: 800, color: "#FBBF24",
            transform: `scale(${0.6 + 0.4 * pop(lf, 82, 9)})`, opacity: pop(lf, 82),
          }}>ALL of it?</div>
        </AbsoluteFill>
      );
    }
    case "montage": {
      const cards = [
        { t: "“paid most of it”", s: "text message", c: "#EFF6FF" },
        { t: "Notebook page 14…", s: "somewhere", c: "#FFFBEB" },
        { t: "-$212 · -$89 · +$1,350?", s: "bank statement", c: "#FEF2F2" },
      ];
      return (
        <Center>
          <Big size={72}>Lost in the <span style={{ color: RED }}>gaps</span></Big>
          <div style={{ display: "flex", gap: 36 }}>
            {cards.map((c, i) => (
              <div key={i} style={{
                width: 470, background: c.c, borderRadius: 24, padding: "40px 38px",
                boxShadow: "0 24px 60px rgba(20,53,31,.18)",
                transform: `rotate(${(i - 1) * 2.4}deg) translateY(${(1 - pop(lf, 12 + i * 26, 12)) * 70}px)`,
                opacity: pop(lf, 12 + i * 26),
              }}>
                <div style={{ fontFamily: FONT, fontSize: 44, fontWeight: 800, color: INK }}>{c.t}</div>
                <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 600, color: "#7A8A7E", marginTop: 12 }}>{c.s}</div>
              </div>
            ))}
          </div>
          <div style={{ ...fadeUp(lf, 105), fontFamily: FONT, fontSize: 42, fontWeight: 700, color: "#5C6E60" }}>
            A partial payment nobody wrote down. A balance nobody chased.
          </div>
        </Center>
      );
    }
    case "sheet-intro":
    case "sheet-intro2":
      return (
        <>
          <Sheet lf={lf} p={p} focus="full" />
          {beat.scene === "sheet-intro" && (
            <div style={{ position: "absolute", left: 110, bottom: 170 }}>
              <Chip lf={lf} at={70} bg={AMBER} size={44}>FREE TEMPLATE ↓</Chip>
            </div>
          )}
        </>
      );
    case "icons": {
      const items = [["Memory", "🧠"], ["Messages", "💬"], ["Hope", "🤞"]];
      return (
        <Center>
          <Big size={70}>How most landlords start</Big>
          <div style={{ display: "flex", gap: 44 }}>
            {items.map(([label, icon], i) => (
              <div key={label} style={{
                width: 360, background: "#fff", borderRadius: 26, padding: "44px 0 36px", textAlign: "center",
                boxShadow: "0 24px 60px rgba(20,53,31,.16)",
                transform: `translateY(${(1 - pop(lf, 16 + i * 30, 12)) * 80}px) ${i === 2 ? `rotate(${Math.sin(lf / 3) * Math.max(0, 1 - (lf - 76) / 40) * 3}deg)` : ""}`,
                opacity: pop(lf, 16 + i * 30),
              }}>
                <div style={{ fontSize: 110 }}>{icon}</div>
                <div style={{ fontFamily: FONT, fontSize: 46, fontWeight: 800, color: i === 2 ? RED : DARK, marginTop: 14 }}>{label}</div>
              </div>
            ))}
          </div>
        </Center>
      );
    }
    case "phone": {
      const rows = ["GROCERY -$84.20", "RENT? +$1,350.00", "FUEL -$52.10", "TRANSFER +$650.00", "RENT? +$2,400.00", "REPAIR -$180.00", "COFFEE -$6.50", "RENT? +$1,350.00"];
      const scroll = interpolate(p, [0.25, 0.9], [0, -560], clamp);
      const hour = Math.floor(interpolate(p, [0.2, 0.9], [9, 24], clamp)) % 24;
      return (
        <Center>
          <div style={{ display: "flex", alignItems: "center", gap: 80 }}>
            <div style={{
              width: 430, height: 780, background: "#111", borderRadius: 54, padding: 18,
              boxShadow: "0 40px 90px rgba(20,53,31,.35)", transform: `rotate(-2deg)`,
            }}>
              <div style={{ background: "#fff", borderRadius: 40, height: "100%", overflow: "hidden", padding: "34px 30px" }}>
                <div style={{ position: "relative", zIndex: 2, background: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 36, color: INK }}>Bank app</div>
                <div style={{ position: "relative", zIndex: 2, background: "#fff", fontFamily: FONT, fontSize: 27, color: "#7A8A7E", paddingBottom: 22 }}>Transactions</div>
                <div style={{ transform: `translateY(${scroll}px)` }}>
                  {rows.concat(rows).map((r, i) => (
                    <div key={i} style={{
                      fontFamily: FONT, fontSize: 29, fontWeight: 700, padding: "20px 4px",
                      borderBottom: "1px solid #EDF2EE", color: r.includes("RENT?") ? AMBER : INK,
                    }}>{r}</div>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontFamily: FONT, fontSize: 150, fontWeight: 800, color: hour >= 23 || hour === 0 ? RED : DARK }}>
                {String(hour).padStart(2, "0")}:00
              </div>
              <div style={{ fontFamily: FONT, fontSize: 48, fontWeight: 700, color: "#5C6E60", maxWidth: 640 }}>
                “I paid that last month.”<br />Can you prove it?
              </div>
            </div>
          </div>
        </Center>
      );
    }
    case "statement": {
      const w = interpolate(p, [0.35, 0.75], [0, 1180], clamp);
      return (
        <Center>
          <div style={{ ...fadeUp(lf, 6), fontFamily: FONT, fontSize: 52, fontWeight: 700, color: "#5C6E60" }}>
            The rent isn't the hard part.
          </div>
          <Big size={118}>Knowing where<br />you stand.</Big>
          <div style={{ width: w, height: 14, background: GREEN, borderRadius: 7 }} />
        </Center>
      );
    }
    case "software": {
      const out = interpolate(p, [0.45, 0.7], [0, 1], clamp);
      return (
        <Center>
          <div style={{ position: "relative", width: 1500, height: 560 }}>
            <div style={{
              position: "absolute", left: 60, top: 40, width: 640, background: "#fff", borderRadius: 26,
              padding: "42px 46px", boxShadow: "0 24px 60px rgba(20,53,31,.18)",
              transform: `translateX(${-out * 520}px) rotate(${-out * 6}deg)`, opacity: 1 - out * 0.85,
            }}>
              <div style={{ fontFamily: FONT, fontSize: 44, fontWeight: 800, color: INK }}>Property software</div>
              <div style={{ fontFamily: FONT, fontSize: 38, fontWeight: 700, color: RED, marginTop: 16 }}>$49 / month, forever</div>
              <div style={{ fontFamily: FONT, fontSize: 32, color: "#7A8A7E", marginTop: 12 }}>A dashboard you'll never open</div>
              <div style={{
                position: "absolute", right: 26, top: 18, fontSize: 110, color: RED, fontWeight: 800,
                transform: `scale(${pop(lf, 55, 9)})`, fontFamily: FONT,
              }}>✗</div>
            </div>
            <div style={{
              position: "absolute", right: 60, top: 40, width: 640, background: GREEN, borderRadius: 26,
              padding: "42px 46px", boxShadow: "0 24px 60px rgba(20,53,31,.3)",
              transform: `translateX(${(1 - ease(Math.min(1, Math.max(0, (p - 0.5) / 0.3)))) * 420}px)`,
              opacity: interpolate(p, [0.5, 0.65], [0, 1], clamp),
            }}>
              <div style={{ fontFamily: FONT, fontSize: 44, fontWeight: 800, color: "#fff" }}>One honest spreadsheet</div>
              <div style={{ fontFamily: FONT, fontSize: 38, fontWeight: 700, color: "#BBF7D0", marginTop: 16 }}>$0 / month. Yours.</div>
              <div style={{ fontFamily: FONT, fontSize: 32, color: "#CFE8D6", marginTop: 12 }}>Open it. Type. Done.</div>
            </div>
          </div>
        </Center>
      );
    }
    case "sheet-full":
      return (
        <>
          <Sheet lf={lf} p={p} focus="full" />
          <div style={{ position: "absolute", right: 110, top: 130 }}><Chip lf={lf} at={14} size={48}>1 TAB</Chip></div>
        </>
      );
    case "sheet-sample":
      return (
        <>
          <Sheet lf={lf} p={p} focus="rent" mode="sample" />
          <div style={{ position: "absolute", left: 64, top: 230, display: "flex", flexDirection: "column", gap: 18 }}>
            <Chip lf={lf} at={40} size={36}>Maple St Duplex · 2 units</Chip>
            <Chip lf={lf} at={66} size={36} bg={DARK}>Oak Ave House · 1 unit</Chip>
          </div>
        </>
      );
    case "setup": {
      const typed = "Maple St Duplex".slice(0, Math.floor(interpolate(p, [0.45, 0.85], [0, 16], clamp)));
      return (
        <>
          <Sheet lf={lf} p={p} focus="rent" mode="setup" />
          <div style={{
            position: "absolute", left: "50%", bottom: 205, marginLeft: -430, width: 860,
            background: "#fff", borderRadius: 20, padding: "26px 36px",
            boxShadow: "0 24px 60px rgba(20,53,31,.25)", opacity: interpolate(p, [0.4, 0.5], [0, 1], clamp),
            fontFamily: FONT, fontSize: 46, fontWeight: 700, color: INK,
          }}>
            Property: <span style={{ background: YEL, padding: "2px 14px", borderRadius: 8 }}>{typed}<span style={{ opacity: lf % 30 < 15 ? 1 : 0 }}>|</span></span>
          </div>
          <div style={{ position: "absolute", right: 110, top: 130 }}><Chip lf={lf} at={20} bg={AMBER} size={42}>5 MIN SETUP</Chip></div>
        </>
      );
    }
    case "rent-cols":
      return <Sheet lf={lf} p={p} focus="rent" />;
    case "yellow-blue":
      return (
        <Center>
          <div style={{ display: "flex", gap: 44 }}>
            <Card lf={lf} at={10} w={660}>
              <div style={{ background: YEL, border: `4px solid ${YELB}`, borderRadius: 16, padding: "30px 36px", fontFamily: FONT, fontSize: 64, fontWeight: 800, color: INK }}>
                <Count to={2400} lf={lf} at={30} dur={30} />
              </div>
              <div style={{ fontFamily: FONT, fontSize: 42, fontWeight: 800, color: DARK, marginTop: 28 }}>Yellow = you type</div>
              <div style={{ fontFamily: FONT, fontSize: 33, color: "#5C6E60", marginTop: 8 }}>Rent due, rent paid. That's your job.</div>
            </Card>
            <Card lf={lf} at={55} w={660}>
              <div style={{ background: BLUE, border: `4px solid ${BLUEB}`, borderRadius: 16, padding: "30px 36px", fontFamily: FONT, fontSize: 64, fontWeight: 800, color: DARK }}>
                $0 <span style={{ fontSize: 40 }}>🔒</span>
              </div>
              <div style={{ fontFamily: FONT, fontSize: 42, fontWeight: 800, color: DARK, marginTop: 28 }}>Blue = formula</div>
              <div style={{ fontFamily: FONT, fontSize: 33, color: "#5C6E60", marginTop: 8 }}>It does the maths. Never touch it.</div>
            </Card>
          </div>
        </Center>
      );
    case "maple":
      return <Sheet lf={lf} p={p} focus="rent" mode="maple" />;
    case "oak":
      return <Sheet lf={lf} p={p} focus="rent" mode="oak" />;
    case "owed":
      return (
        <>
          <Sheet lf={lf} p={p} focus="rent" mode="oak" />
          <div style={{
            position: "absolute", left: "50%", top: 300, marginLeft: -520, width: 1040, textAlign: "center",
            background: "rgba(20,53,31,.94)", borderRadius: 30, padding: "48px 40px",
            transform: `scale(${0.85 + 0.15 * pop(lf, 26, 12)})`, opacity: pop(lf, 26),
            boxShadow: "0 40px 100px rgba(0,0,0,.35)",
          }}>
            <div style={{ fontFamily: FONT, fontSize: 128, fontWeight: 800, color: "#FBBF24" }}>
              <Count to={1350} lf={lf} at={34} dur={40} />
            </div>
            <div style={{ fontFamily: FONT, fontSize: 48, fontWeight: 800, color: "#fff", letterSpacing: 3 }}>STILL OWED</div>
          </div>
        </>
      );
    case "partial":
      return <Sheet lf={lf} p={p} focus="rent" mode="partial" />;
    case "excel-sheets":
      return (
        <Center>
          <Big size={76}>Excel or Google Sheets?</Big>
          <div style={{ display: "flex", gap: 48 }}>
            {[["Excel", "#217346", "X"], ["Google Sheets", "#34A853", "▦"]].map(([name, color, glyph], i) => (
              <div key={name} style={{
                width: 520, background: "#fff", borderRadius: 28, padding: "48px 0 40px", textAlign: "center",
                boxShadow: "0 24px 60px rgba(20,53,31,.16)", ...fadeUp(lf, 14 + i * 26, 50),
              }}>
                <div style={{
                  width: 150, height: 150, margin: "0 auto", borderRadius: 32, background: color,
                  color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 84,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>{glyph}</div>
                <div style={{ fontFamily: FONT, fontSize: 48, fontWeight: 800, color: DARK, marginTop: 26 }}>{name}</div>
                <div style={{ display: "flex", justifyContent: "center", marginTop: 18 }}><Check lf={lf} at={70 + i * 22} size={62} /></div>
              </div>
            ))}
          </div>
          <div style={{ ...fadeUp(lf, 120), fontFamily: FONT, fontSize: 42, fontWeight: 700, color: "#5C6E60" }}>
            One file. Every formula works in both.
          </div>
        </Center>
      );
    case "due-paid-balance":
      return (
        <Center>
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            {["DUE", "PAID", "BALANCE"].map((w, i) => (
              <React.Fragment key={w}>
                {i > 0 && <div style={{ fontFamily: FONT, fontSize: 72, fontWeight: 800, color: "#9DB8A6", opacity: pop(lf, 20 + i * 34) }}>→</div>}
                <div style={{
                  background: i === 2 ? GREEN : "#fff", color: i === 2 ? "#fff" : DARK,
                  fontFamily: FONT, fontSize: 92, fontWeight: 800, padding: "38px 58px", borderRadius: 26,
                  boxShadow: "0 24px 60px rgba(20,53,31,.2)", transform: `scale(${pop(lf, 8 + i * 34, 11)})`,
                }}>{w}</div>
              </React.Fragment>
            ))}
          </div>
          <div style={{ ...fadeUp(lf, 130), fontFamily: FONT, fontSize: 48, fontWeight: 700, color: "#5C6E60" }}>
            If you can type three numbers, you can run this.
          </div>
        </Center>
      );
    case "expenses":
      return <Sheet lf={lf} p={p} focus="expenses" />;
    case "profit-q":
      return (
        <Center>
          <Big size={104}>Rent collected<br />= profit?</Big>
          <div style={{
            fontFamily: FONT, fontSize: 240, fontWeight: 800, color: RED, lineHeight: 0.9,
            transform: `scale(${pop(lf, 48, 8)}) rotate(-6deg)`, opacity: pop(lf, 48),
          }}>✗</div>
        </Center>
      );
    case "summary-cols":
    case "summary-numbers":
    case "net":
      return (
        <>
          <Sheet lf={lf} p={p} focus="summary" />
          {beat.scene === "net" && (
            <div style={{ position: "absolute", right: 64, top: 150, display: "flex", flexDirection: "column", gap: 18, alignItems: "flex-end" }}>
              <Chip lf={lf} at={66} size={44}>Occupancy 91.7%</Chip>
              <Chip lf={lf} at={96} bg={DARK} size={38}>One screen. Whole business.</Chip>
            </div>
          )}
        </>
      );
    case "timer": {
      const secs = Math.max(0, Math.round(interpolate(p, [0.3, 1], [300, 262], clamp)));
      return (
        <Center>
          <Big size={76}>Your whole job, once a month</Big>
          <div style={{
            fontFamily: FONT, fontSize: 260, fontWeight: 800, color: GREEN,
            background: "#fff", borderRadius: 36, padding: "20px 90px",
            boxShadow: "0 30px 80px rgba(20,53,31,.2)", transform: `scale(${0.9 + 0.1 * pop(lf, 10, 12)})`,
          }}>{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}</div>
        </Center>
      );
    }
    case "checklist": {
      const items = ["Enter the rent that arrived", "Add bills & repairs you paid", "Glance: collected · outstanding · net"];
      return (
        <Center>
          <Card lf={lf} at={4} w={1180}>
            {items.map((t, i) => (
              <div key={t} style={{
                display: "flex", alignItems: "center", gap: 30, padding: "26px 6px",
                borderBottom: i < 2 ? "1px solid #EDF2EE" : "none", ...fadeUp(lf, 14 + i * 52, 30),
              }}>
                <Check lf={lf} at={30 + i * 52} size={70} />
                <div style={{ fontFamily: FONT, fontSize: 50, fontWeight: 800, color: DARK }}>
                  <span style={{ color: GREEN }}>{i + 1}.</span> {t}
                </div>
              </div>
            ))}
          </Card>
        </Center>
      );
    }
    case "coffee":
      return (
        <Center>
          <div style={{ fontSize: 220, transform: `scale(${pop(lf, 8, 11)})` }}>☕</div>
          <Big size={88}>Five minutes. Done.</Big>
          <div style={{ ...fadeUp(lf, 46), fontFamily: FONT, fontSize: 46, fontWeight: 700, color: "#5C6E60" }}>
            No evenings lost. No midnight scrolling.
          </div>
        </Center>
      );
    case "mistakes": {
      const cards = [
        ["MISTAKE #1", "Only writing down full payments", "Partial payments are the ones that vanish."],
        ["MISTAKE #2", "Waiting until tax season", "5 minutes a month beats one miserable April weekend."],
      ];
      return (
        <Center>
          <div style={{ display: "flex", gap: 44 }}>
            {cards.map(([tag, title, sub], i) => (
              <div key={tag} style={{
                width: 700, background: "#fff", borderRadius: 28, padding: "46px 50px",
                boxShadow: "0 24px 60px rgba(20,53,31,.18)", borderTop: `14px solid ${RED}`,
                transform: `translateY(${(1 - pop(lf, 12 + i * 95, 12)) * 90}px)`, opacity: pop(lf, 12 + i * 95),
              }}>
                <div style={{ fontFamily: FONT, fontSize: 36, fontWeight: 800, color: RED, letterSpacing: 3 }}>{tag}</div>
                <div style={{ fontFamily: FONT, fontSize: 54, fontWeight: 800, color: DARK, marginTop: 18, lineHeight: 1.15 }}>{title}</div>
                <div style={{ fontFamily: FONT, fontSize: 38, fontWeight: 600, color: "#5C6E60", marginTop: 16 }}>{sub}</div>
              </div>
            ))}
          </div>
        </Center>
      );
    }
    case "tax":
      return (
        <Center>
          <div style={{
            width: 760, background: "#FDE68A", borderRadius: "18px 60px 26px 26px", padding: "70px 60px 56px",
            boxShadow: "0 30px 80px rgba(20,53,31,.25)", textAlign: "center",
            transform: `scale(${0.92 + 0.08 * pop(lf, 10, 12)})`,
          }}>
            <div style={{ fontFamily: FONT, fontSize: 84, fontWeight: 800, color: "#92400E", letterSpacing: 2 }}>TAX TIME</div>
            <div style={{ fontFamily: FONT, fontSize: 42, fontWeight: 700, color: "#78350F", marginTop: 16 }}>
              Income & expenses, month by month ✓
            </div>
          </div>
          <div style={{ ...fadeUp(lf, 60), fontFamily: FONT, fontSize: 46, fontWeight: 700, color: "#5C6E60" }}>
            Ready to hand over.
          </div>
        </Center>
      );
    case "cta-free":
      return (
        <Center>
          <div style={{ display: "flex", alignItems: "center", gap: 70 }}>
            <div style={{ width: 260, height: 260, background: "#fff", borderRadius: 58, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 24px 60px rgba(20,53,31,.2)" }}>
              <Img src={staticFile("logo.png")} style={{ width: 215, height: 215 }} />
            </div>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontFamily: FONT, fontSize: 110, fontWeight: 800, color: DARK, lineHeight: 1.05 }}>
                Free. <span style={{ color: GREEN }}>Forever.</span>
              </div>
              <div style={{ fontFamily: FONT, fontSize: 46, fontWeight: 700, color: "#5C6E60", marginTop: 20 }}>
                Small Landlord Rental Tracker — Lite
              </div>
              <div style={{ marginTop: 34 }}><Chip lf={lf} at={50} bg={AMBER} size={46}>LINK IN DESCRIPTION ↓</Chip></div>
            </div>
          </div>
        </Center>
      );
    case "cta-full": {
      const tabs = ["Dashboard", "Tenant Tracker", "Repair Log", "Tax Summary", "Late Fees"];
      return (
        <Center>
          <Big size={72}>When you outgrow one tab…</Big>
          <div style={{ display: "flex", gap: 26 }}>
            {tabs.map((t, i) => (
              <div key={t} style={{
                width: 300, height: 380, background: i % 2 ? GREEN : "#fff", borderRadius: 24,
                boxShadow: "0 24px 60px rgba(20,53,31,.22)", padding: "34px 28px",
                transform: `rotate(${(i - 2) * 4}deg) translateY(${(1 - pop(lf, 12 + i * 18, 11)) * 120}px)`,
                opacity: pop(lf, 12 + i * 18),
              }}>
                <div style={{ fontFamily: FONT, fontSize: 40, fontWeight: 800, color: i % 2 ? "#fff" : DARK, lineHeight: 1.15 }}>{t}</div>
                <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 14 }}>
                  {[0.9, 0.7, 0.8].map((w, j) => (
                    <div key={j} style={{ height: 18, width: `${w * 100}%`, borderRadius: 9, background: i % 2 ? "rgba(255,255,255,.45)" : MIST }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div style={{
            fontFamily: FONT, fontSize: 96, fontWeight: 800, color: GREEN,
            transform: `scale(${pop(lf, 130, 9)}) rotate(-3deg)`,
            border: `7px solid ${GREEN}`, padding: "6px 44px", borderRadius: 20, background: "rgba(253,251,246,.9)",
          }}>$24 ONCE</div>
          <div style={{ ...fadeUp(lf, 165), fontFamily: FONT, fontSize: 42, fontWeight: 700, color: "#5C6E60" }}>
            No subscription, ever.
          </div>
        </Center>
      );
    }
    case "closing": {
      const end = p > 0.66;
      return (
        <AbsoluteFill style={{
          background: `radial-gradient(1200px 700px at 50% 38%, #2E7D4F, ${DARK})`,
          alignItems: "center", justifyContent: "center", gap: 30, paddingBottom: 110,
        }}>
          {!end ? (
            <>
              <div style={{ ...fadeUp(lf, 4), fontFamily: FONT, fontSize: 84, fontWeight: 800, color: "#fff", textAlign: "center" }}>
                Stop guessing what<br />your rentals earned.
              </div>
              <div style={{
                fontFamily: FONT, fontSize: 110, fontWeight: 800, color: "#FBBF24",
                transform: `scale(${0.7 + 0.3 * pop(lf, 62, 10)})`, opacity: pop(lf, 62),
              }}>Start knowing. ✓</div>
            </>
          ) : (
            <div style={{ textAlign: "center", opacity: interpolate(p, [0.66, 0.76], [0, 1], clamp) }}>
              <div style={{ width: 250, height: 250, margin: "0 auto", background: "#FDFBF6", borderRadius: 56, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 24px 60px rgba(0,0,0,.3)" }}>
                <Img src={staticFile("logo.png")} style={{ width: 205, height: 205 }} />
              </div>
              <div style={{ fontFamily: FONT, fontSize: 76, fontWeight: 800, color: "#fff", marginTop: 26 }}>Benessere Official</div>
              <div style={{ fontFamily: FONT, fontSize: 40, fontWeight: 600, color: "#CFE8D6", marginTop: 14 }}>
                Simple spreadsheet tools for people who run a small business alone.
              </div>
              <div style={{ fontFamily: FONT, fontSize: 42, fontWeight: 800, color: "#FBBF24", marginTop: 30 }}>
                Free tracker + full version — links below ↓
              </div>
            </div>
          )}
        </AbsoluteFill>
      );
    }
    default:
      return <Sheet lf={lf} p={p} focus="full" />;
  }
}

/* ---------------- root ---------------- */
export const LandlordTutorial: React.FC = () => {
  const frame = useCurrentFrame();
  const { beat, lf, p } = useBeat();
  const dark = beat.scene === "hook" || beat.scene === "closing";
  const chapterAge = beat.chapter ? lf / FPS : 99;
  return (
    <AbsoluteFill style={{ background: CREAM, overflow: "hidden" }}>
      {/* soft dot grid */}
      <AbsoluteFill style={{
        backgroundImage: "radial-gradient(rgba(37,107,66,.10) 3px, transparent 3px)",
        backgroundSize: "56px 56px", opacity: dark ? 0 : 1,
      }} />
      <Scene beat={beat} lf={lf} p={p} />

      {/* chapter tag */}
      {beat.chapter && chapterAge < 3.4 && beat.scene !== "hook" && (
        <div style={{
          position: "absolute", left: 64, top: 52, background: DARK, color: "#fff",
          fontFamily: FONT, fontWeight: 800, fontSize: 34, padding: "14px 30px", borderRadius: 999,
          opacity: interpolate(chapterAge, [0, 0.3, 3.0, 3.4], [0, 1, 1, 0], clamp),
          transform: `translateY(${interpolate(chapterAge, [0, 0.3], [-24, 0], clamp)}px)`,
        }}>{beat.chapter}</div>
      )}

      {/* key-phrase lower third (not under hook/closing motion text) */}
      {!dark && (
        <div style={{
          position: "absolute", left: 0, right: 0, bottom: 44, display: "flex", justifyContent: "center",
          opacity: interpolate(lf, [8, 20], [0, 1], clamp),
        }}>
          <div style={{
            background: "rgba(20,53,31,.92)", color: "#fff", fontFamily: FONT, fontWeight: 700,
            fontSize: 40, padding: "16px 40px", borderRadius: 999,
            transform: `translateY(${interpolate(lf, [8, 22], [26, 0], clamp)}px)`,
          }}>{beat.key}</div>
        </div>
      )}

      {/* brand bug */}
      {!dark && (
        <div style={{
          position: "absolute", right: 52, bottom: 118, display: "flex", alignItems: "center", gap: 14,
          opacity: 0.92,
        }}>
          <Img src={staticFile("logo.png")} style={{ width: 58, height: 58 }} />
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: GREEN }}>Benessere Official</div>
        </div>
      )}

      {/* progress bar */}
      <div style={{
        position: "absolute", left: 0, bottom: 0, height: 8, background: GREEN,
        width: `${(frame / (timing.totalDur * FPS)) * 100}%`, opacity: 0.85,
      }} />
    </AbsoluteFill>
  );
};
