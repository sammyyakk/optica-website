/** Gem cuts as bounding planes (nx, ny, nz, d). A cut is the solid inside all of its planes. */
export type CutName = "brilliant" | "emerald" | "crystal" | "octahedron" | "prism" | "rose";
export const SLOTS = 34;
type Plane = [number, number, number, number];

/** A facet tilted `tilt` degrees off horizontal, facing `turn`, touching height `y` at radius `r`. */
function facet(tilt: number, turn: number, r: number, y: number, up = 1): Plane {
  const t = (tilt * Math.PI) / 180;
  const s = Math.sin(t);
  const c = Math.cos(t) * up;
  return [Math.cos(turn) * s, c, Math.sin(turn) * s, r * s + y * c];
}
const ring = (n: number, off: number, f: (turn: number, i: number) => Plane) => Array.from({ length: n }, (_, i) => f(((i + off) / n) * Math.PI * 2, i));

const CUTS: Record<CutName, () => Plane[]> = {
  brilliant: () => [
    [0, 1, 0, 0.3],
    ...ring(8, 0, (a) => facet(34, a, 1, 0)),
    ...ring(8, 0.5, (a) => facet(24, a, 0.74, 0.172)),
    ...ring(8, 0, (a) => facet(41, a, 1, 0, -1)),
    ...ring(8, 0.5, (a) => facet(45, a, 1.0, 0, -1)),
  ],
  emerald: () => {
    const side = (i: number) => (i % 2 ? 0.97 : i % 4 ? 0.72 : 1.12);
    return [
      [0, 1, 0, 0.36],
      ...ring(8, 0, (a, i) => facet(62, a, side(i), 0)),
      ...ring(8, 0, (a, i) => facet(36, a, side(i) - 0.09, 0.17)),
      ...ring(8, 0, (a, i) => facet(66, a, side(i), 0, -1)),
      ...ring(8, 0, (a, i) => facet(42, a, side(i) - 0.16, -0.36, -1)),
    ];
  },
  crystal: () => [
    ...ring(6, 0, (a) => facet(90, a, 0.58, 0)),
    ...ring(6, 0, (a) => facet(44, a, 0.58, 0.6)),
    ...ring(6, 0, (a) => facet(44, a, 0.58, -0.6, -1)),
    ...ring(6, 0.5, (a) => facet(66, a, 0.63, 0.46)),
    ...ring(6, 0.5, (a) => facet(66, a, 0.63, -0.46, -1)),
  ],
  octahedron: () => [
    ...ring(4, 0.5, (a) => facet(52, a, 0.74, 0)),
    ...ring(4, 0.5, (a) => facet(52, a, 0.74, 0, -1)),
    ...ring(4, 0, (a) => facet(46, a, 0.93, 0)),
    ...ring(4, 0, (a) => facet(46, a, 0.93, 0, -1)),
    ...ring(4, 0, (a) => facet(90, a, 0.9, 0)),
  ],
  prism: () => [
    ...ring(3, 0.25, (a) => { const p = facet(90, a, 0.52, 0); return [p[0], p[2], 0, p[3]] as Plane; }),
    ...ring(3, 0.75, (a) => { const p = facet(90, a, 0.94, 0); return [p[0], p[2], 0, p[3]] as Plane; }),
    [0, 0, 1, 0.62],
    [0, 0, -1, 0.62],
  ],
  rose: () => {
    const g = (1 + Math.sqrt(5)) / 2;
    const v: Plane[] = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      v.push([0, a / g, b * g, 0], [a / g, b * g, 0, 0], [b * g, 0, a / g, 0]);
      for (const c of [-1, 1]) v.push([a, b, c, 0]);
    }
    return v.map(([x, y, z]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l, 0.86] as Plane; });
  },
};

const dot = (a: Plane, b: Plane) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const best = (p: Plane, list: Plane[]) => list.reduce((m, q) => (dot(p, q) > dot(p, m) ? q : m));

/**
 * Pads every cut to the same number of planes and orders each to line up with
 * the one before it, so one cut can be ground into the next by blending planes.
 */
export function sequence(names: CutName[]): Float32Array[] {
  let prev: Plane[] | null = null;
  return names.map((name) => {
    const cut = CUTS[name]();
    let slots: Plane[];
    if (!prev) slots = Array.from({ length: SLOTS }, (_, i) => cut[i % cut.length]);
    else {
      const from = prev;
      const taken = new Array<Plane | null>(SLOTS).fill(null);
      for (const p of cut) {
        let at = -1;
        for (let i = 0; i < SLOTS; i++) if (!taken[i] && (at < 0 || dot(p, from[i]) > dot(p, from[at]))) at = i;
        taken[at] = p;
      }
      slots = taken.map((t, i) => t ?? best(from[i], cut));
    }
    prev = slots;
    return new Float32Array(slots.flat());
  });
}
