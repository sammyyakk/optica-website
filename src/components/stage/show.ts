import type { Shape } from "./shapes";

/**
 * The running order. Units are those of the logo: OPTICA is 653 wide and lies on
 * the floor reading upwards along y; z is height. Angles are in radians.
 */
export type Lamp = {
  x: number; y: number; z: number;
  /** brightness; 1 lights the whole word */
  p: number;
  /** 0 violet, 1 pink, 2 blue, 3 white */
  hue: number;
  /** how much of the light is gathered into a beam, and where it points */
  beam: number; aim: number;
};
export type Shot = {
  /** where the camera looks, how far off it stands, its turn and its height above the floor */
  x: number; y: number; far: number; yaw: number; rise: number; roll: number;
  /** height of the glass */
  tall: number;
  /** two lamps in step: their light makes fringes */
  wave: number;
  lamps: Lamp[];
};
export type Act = { shape: Shape; secs: number; spin?: number; at: (t: number, k: number) => Shot };

export const LAMPS = 4;
const { sin, cos, PI } = Math;
const lamp = (x: number, y: number, p: number, hue: number, z = 34, beam = 0, aim = 0): Lamp => ({ x, y, z, p, hue, beam, aim });
const dark = lamp(0, 260, 0, 0);
const shot = (s: Partial<Shot>, ...lamps: Lamp[]): Shot => ({
  x: 0, y: 0, far: 900, yaw: 0, rise: 1.15, roll: 0, tall: 46, wave: 0, ...s,
  lamps: Array.from({ length: LAMPS }, (_, i) => lamps[i] ?? { ...dark, x: 240 * cos(i * 1.6), y: 240 * sin(i * 1.6) }),
});

/** A word of the chapter's work: each comes with its own way of being lit. */
const word = (shape: Shape, i: number): Act => {
  const s = i % 2 ? -1 : 1;
  const lit = [
    // one lamp passes behind, one in front
    (t: number) => [lamp(-300 * s + 34 * t * s, 150, 1.25, 0), lamp(300 * s - 32 * t * s, -150, 1.15, 1)],
    // a pair circles the word
    (t: number) => [lamp(330 * cos((t * 0.17 + 0.7) * s), 185 * sin((t * 0.17 + 0.7) * s), 1.2, 1), lamp(-330 * cos((t * 0.17 + 0.7) * s), -185 * sin((t * 0.17 + 0.7) * s), 1.1, 2)],
    // a searchlight from above the word
    (t: number) => [lamp(260 * s, 235, 2, 3, 40, 0.92, -PI / 2 - s * (1 - t * 0.055)), lamp(-250 * s + 22 * t * s, -150, 1.15, 0), lamp(-150 * s, 175, 0.6, 1)],
  ][i % 3];
  return {
    shape, secs: 13,
    at: (t, k) => shot({ far: 960 - 130 * k, yaw: s * (0.3 - 0.42 * k), rise: 0.98 + 0.12 * k, tall: 48 }, ...lit(t)),
  };
};

export const SHOW: Act[] = [
  // a single lamp finds the word in the dark
  { shape: "optica", secs: 34, at: (t, k) => shot({ far: 1060 - 260 * k, rise: 1.42 - 0.3 * k, yaw: -0.1 + 0.2 * k }, lamp(-360 + 720 * (0.5 - 0.5 * cos(t * 0.19)), 125 * sin(t * 0.37 + 0.6), 1.4, 0)) },
  // down among the letters
  { shape: "optica", secs: 36, at: (t, k) => {
    const x = -250 + 500 * k;
    return shot({ x, y: 6, far: 330, yaw: 0.62 - 1.24 * k, rise: 0.56 + 0.1 * sin(k * PI), tall: 62 }, lamp(x + 120 + 70 * sin(t * 0.3), 92 * sin(t * 0.52), 0.95, 1, 30), lamp(x - 150, -110 * cos(t * 0.33), 0.75, 2, 30));
  } },
  { shape: "posts", secs: 38, at: (t, k) => shot({ far: 640 + 160 * sin(k * PI), yaw: -0.9 + 1.8 * k, rise: 0.6 + 0.3 * k, tall: 74 },
    lamp(250 * cos(t * 0.31), 120 * sin(t * 0.43), 0.85, 0, 40), lamp(230 * cos(t * 0.27 + 2.1), 130 * sin(t * 0.36 + 1), 0.85, 1, 40), lamp(270 * cos(t * 0.23 + 4.2), 110 * sin(t * 0.4 + 3), 0.8, 2, 40)) },
  word("ai", 0),
  word("ml", 1),
  word("robotics", 2),
  // the shutter turns around a lamp
  { shape: "iris", secs: 34, spin: 0.09, at: (t, k) => shot({ far: 760 - 190 * sin(k * PI), yaw: 0.5 - k, rise: 1.3 - 0.5 * k, tall: 50 }, lamp(16 * cos(t * 0.8), 16 * sin(t * 0.8), 1.5, 0, 46), lamp(330 * cos(t * 0.34), 250 * sin(t * 0.34), 0.7, 1), lamp(-330 * cos(t * 0.34), -250 * sin(t * 0.34), 0.6, 2)) },
  // a lighthouse in the word
  { shape: "optica", secs: 36, at: (t, k) => shot({ far: 1010 - 120 * k, yaw: 0.26 - 0.52 * k, rise: 1 + 0.16 * sin(k * PI), tall: 50 }, ...[0, 1, 2, 3].map((i) => lamp(-268 + 536 * k, 0.1 * (i - 1.5), 1.35, [1, 0, 2, 3][i], 30, 0.94, t * 0.36 + (i * PI) / 2))) },
  word("cyber", 3),
  word("blockchain", 4),
  word("cloud", 5),
  // white light goes in, colours come out
  { shape: "prisms", secs: 34, at: (t, k) => shot({ far: 860 - 150 * k, yaw: -0.4 + 0.8 * k, rise: 0.86 + 0.2 * sin(k * PI), tall: 82 }, ...[0, 1, 2].map((i) => lamp(-430 + 50 * k, 60 * sin(t * 0.2), 1.9, [2, 0, 1][i], 40, 0.95, -0.17 * sin(t * 0.23) + (i - 1) * 0.13)), lamp(330 * sin(t * 0.24), 165, 0.6, 1, 40)) },
  // two lamps in step draw fringes across the floor
  { shape: "optica", secs: 36, at: (t, k) => shot({ far: 1000 - 130 * k, yaw: -0.24 + 0.48 * k, rise: 1.3 - 0.24 * k, wave: 1 }, lamp(-150 - 110 * sin(t * 0.13), 150, 1.15, 0), lamp(150 + 110 * sin(t * 0.13), 150, 1.15, 1)) },
  { shape: "rings", secs: 36, spin: -0.11, at: (t, k) => shot({ far: 700 - 150 * sin(k * PI), yaw: -0.8 + 1.5 * k, rise: 0.7 + 0.5 * k, tall: 58 }, lamp(66 * cos(t * 0.5), 66 * sin(t * 0.5), 0.7, 1, 36), lamp(-108 * cos(t * 0.37), -108 * sin(t * 0.37), 0.6, 0, 36), lamp(230 * cos(t * 0.24), 230 * sin(t * 0.24), 0.45, 2, 36)) },
  word("arvr", 6),
  word("iot", 7),
  { shape: "light", secs: 24, at: (t, k) => shot({ far: 980 - 100 * k, yaw: -0.18 + 0.3 * k, rise: 1.18 }, lamp(-300 + 24 * t, 172, 1.3, 0), lamp(300 - 24 * t, -172, 1.1, 1), lamp(420 - 30 * t, 6, 0.5, 2, 60)) },
  // everyone on: the whole name
  { shape: "logo", secs: 40, at: (t, k) => {
    const out = 1 - Math.max(0, (k - 0.8) / 0.2);
    return shot({ far: 1090 - 80 * sin(k * PI), yaw: 0.22 * sin(t * 0.16), rise: 1.2 + 0.16 * k, tall: 20 }, ...[0, 1, 2, 3].map((i) => lamp(400 * cos(t * 0.27 + i * 1.571), 215 * sin(t * 0.27 + i * 1.571), 0.72 * (i ? out : 1), i % 3)));
  } },
];
