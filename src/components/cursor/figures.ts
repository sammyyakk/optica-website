/** Outlines the light can be bent into. Each maps t (0 to 1) round the figure to x, y and how lit that stretch is. */
export const POINTS = 72;
export type Figure = {
  at(t: number, time: number, out: Float32Array, i: number): void;
  /** how far the colours stay apart when nothing moves: along x in px, and in size */
  split?: number;
  bloom?: number;
  spin?: number;
  /** keeps moving while the hand is still */
  alive?: boolean;
  /** leans towards the middle of what it is over */
  pull?: number;
};
const TAU = Math.PI * 2;
const put = (o: Float32Array, i: number, x: number, y: number, a = 1) => {
  o[i * 3] = x;
  o[i * 3 + 1] = y;
  o[i * 3 + 2] = a;
};
const polygon = (n: number, r: number) => (t: number, _: number, o: Float32Array, i: number) => {
  const a = (t * n) % 1;
  const k = Math.floor(t * n);
  const p = (k / n) * TAU - Math.PI / 2;
  const q = ((k + 1) / n) * TAU - Math.PI / 2;
  put(o, i, r * (Math.cos(p) * (1 - a) + Math.cos(q) * a), r * (Math.sin(p) * (1 - a) + Math.sin(q) * a));
};

export const FIGURES = {
  /** white light, all together */
  point: { at: (t, _, o, i) => put(o, i, 11 * Math.cos(t * TAU), 11 * Math.sin(t * TAU)) },
  /** a thin lens, over links */
  lens: { at: (t, _, o, i) => put(o, i, 34 * Math.cos(t * TAU), 17 * Math.sin(t * TAU) * Math.abs(Math.sin(t * TAU)) ** 0.4), bloom: 0.07, pull: 0.3 },
  /** a six-blade iris, over buttons */
  iris: { at: polygon(6, 27), spin: 0.7, bloom: 0.09, alive: true, pull: 0.3 },
  /** autofocus brackets, over photographs */
  focus: {
    at: (t, _, o, i) => {
      const k = Math.floor(t * 4);
      const u = (t * 4 - k) * 2 - 1;
      const [x, y] = [[u, -1], [1, u], [-u, 1], [-1, -u]][k];
      put(o, i, x * 31, y * 31, Math.abs(u) > 0.42 ? 1 : 0);
    },
    bloom: 0.05,
  },
  /** a magnifier, over headlines */
  ring: { at: (t, _, o, i) => put(o, i, 36 * Math.cos(t * TAU), 36 * Math.sin(t * TAU)), bloom: 0.07 },
  prism: { at: polygon(3, 30), spin: 0.35, split: 3.5, bloom: 0.06, alive: true },
  /** a diffraction slit: one upright line, three orders */
  slit: { at: (t, _, o, i) => put(o, i, 1.2 * Math.cos(t * TAU), 46 * Math.sin(t * TAU)), split: 9 },
  wave: {
    at: (t, time, o, i) => {
      const x = (t < 0.5 ? t * 4 - 1 : 3 - t * 4) * 38;
      put(o, i, x, 9 * Math.sin(x * 0.17 - time * 5) * (1 - (x / 38) ** 2));
    },
    split: 4,
    alive: true,
  },
  /** two mirrors and a laser */
  figure: { at: (t, time, o, i) => put(o, i, 31 * Math.sin(t * TAU * 3 + time * 0.9), 31 * Math.sin(t * TAU * 2)), bloom: 0.07, alive: true },
  /** the bright curve in the bottom of a cup */
  caustic: {
    at: (t, _, o, i) => put(o, i, 8.5 * (3 * Math.cos(t * TAU) - Math.cos(3 * t * TAU)), 8.5 * (3 * Math.sin(t * TAU) - Math.sin(3 * t * TAU))),
    spin: 0.5,
    bloom: 0.16,
    alive: true,
  },
  /** this can be scrolled through or dragged */
  drag: {
    at: (t, _, o, i) => {
      const side = t < 0.5 ? -1 : 1;
      const u = (t * 2) % 1;
      const v = (u < 0.5 ? u * 2 : 2 - u * 2) - 0.5;
      put(o, i, side * (36 - Math.abs(v) * 22), v * 28, u < 0.02 || u > 0.97 ? 0 : 1);
    },
    split: 2.5,
  },
  /** one sheet of a stack */
  layer: { at: (t, time, o, i) => (polygon(4, 34)(t, time, o, i), void (o[i * 3 + 1] *= 0.45)), bloom: 0.2 },
} satisfies Record<string, Figure>;

export type FigureName = keyof typeof FIGURES;
