// Three.js MathUtils, by name (plan §13.9) — re-implemented here as
// 5-line formulas from src/math/MathUtils.js; no Three.js install, no
// WebGL canvas. Used where a template primitive needs them:
//   mapLinear / inverseLerp — LineGraph dot position (was hand-rolled lerp)
//   smoothstep — CTA logo beam sweep (was Easing.inOut quad)
//   pingpong — ambient glow drift in primitives (was Math.sin)
//   dampValue — closed form of damp(): damp() integrates to
//     target + (current - target) * exp(-lambda * t); used for the hook
//     camera push-in (asymptotic settle, no duration dependence).
//   smootherstep — available for a primitive that needs a C2 settle.
// damp() itself needs carried state frame-to-frame, which a pure
// Remotion frame function does not have; Remotion spring() IS the
// damped spring in this codebase (slam/pop/rise), so dampValue's
// closed form is the honest equivalent here. interpolate() (58x) is
// the frame-pure mapLinear and stays where it already is.
export const clamp = (x: number, a: number, b: number): number =>
	Math.min(b, Math.max(a, x));

export const mapLinear = (
	x: number,
	a1: number,
	a2: number,
	b1: number,
	b2: number,
): number => b1 + ((x - a1) * (b2 - b1)) / (a2 - a1);

export const inverseLerp = (a: number, b: number, x: number): number =>
	clamp((x - a) / (b - a), 0, 1);

export const smoothstep = (x: number): number => {
	const t = clamp(x, 0, 1);
	return t * t * (3 - 2 * t);
};

export const smootherstep = (x: number): number => {
	const t = clamp(x, 0, 1);
	return t * t * t * (t * (t * 6 - 15) + 10);
};

export const pingpong = (x: number, length: number): number => {
	const m = ((x % (length * 2)) + length * 2) % (length * 2);
	return m > length ? length * 2 - m : m;
};

export const dampValue = (
	from: number,
	to: number,
	lambda: number,
	t: number,
): number => to + (from - to) * Math.exp(-lambda * t);
