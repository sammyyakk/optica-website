import { STACKED } from "@/components/brand/mark";
import { field } from "@/components/optics/field";

/** Every shape is painted on the same sheet, this many units wide and high, so any one can melt into any other. */
export const SHEET = { w: 860, h: 430 };
const W = 1792;
const K = W / SHEET.w;

type Paint = (c: CanvasRenderingContext2D) => void;

const parts = (ids: string[] | null, cy: number, k = 1): Paint => (c) => {
  c.scale(k, k);
  c.translate(-326.5, -cy);
  STACKED.parts.forEach((p) => (!ids || ids.includes(p.id)) && c.fill(new Path2D(p.d)));
};

const words = (lines: string[], width = 690, tallest = 190): Paint => (c) => {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo") || "sans-serif";
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  if ("fontStretch" in c) c.fontStretch = "semi-expanded"; // as the site's titles
  c.font = `650 100px ${family}`;
  const widest = Math.max(...lines.map((l) => c.measureText(l).width));
  const size = Math.min((100 * width) / widest, tallest / (lines.length > 1 ? 1.3 : 1));
  c.font = `650 ${size}px ${family}`;
  const lead = size * 0.98;
  lines.forEach((l, i) => c.fillText(l, 0, (i - (lines.length - 1) / 2) * lead + size * 0.35));
};

/** A camera's shutter: seven blades leaving a hole in the middle. */
const iris: Paint = (c) => {
  const n = 7;
  for (let i = 0; i < n; i++) {
    c.save();
    c.rotate((i / n) * Math.PI * 2);
    c.beginPath();
    c.arc(0, 0, 182, 0.06, (Math.PI * 2) / n + 0.5);
    c.lineTo(66 * Math.cos(1.62), 66 * Math.sin(1.62));
    c.lineTo(74 * Math.cos(0.86), 74 * Math.sin(0.86));
    c.closePath();
    c.fill();
    c.restore();
    // a cut between one blade and the next
    c.save();
    c.globalCompositeOperation = "destination-out";
    c.rotate((i / n) * Math.PI * 2);
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(192 * Math.cos(0.06), 192 * Math.sin(0.06));
    c.lineTo(58 * Math.cos(0.86), 58 * Math.sin(0.86));
    c.stroke();
    c.restore();
  }
  c.globalCompositeOperation = "destination-out";
  c.beginPath();
  c.arc(0, 0, 60, 0, Math.PI * 2);
  c.fill();
};

/** Broken rings, one inside the other. */
const rings: Paint = (c) => {
  c.lineWidth = 15;
  c.lineCap = "round";
  [46, 88, 130, 172].forEach((r, i) => {
    const n = i + 2;
    for (let j = 0; j < n; j++) {
      c.beginPath();
      const a = (j / n) * Math.PI * 2 + i * 0.7;
      c.arc(0, 0, r, a, a + ((Math.PI * 2) / n) * 0.74);
      c.stroke();
    }
  });
};

/** A wood of glass posts, set like seeds in a sunflower. */
const posts: Paint = (c) => {
  for (let i = 2; i < 74; i++) {
    const r = 23.5 * Math.sqrt(i);
    const a = i * 2.39996;
    c.beginPath();
    c.arc(r * Math.cos(a) * 1.75, r * Math.sin(a) * 0.95, 7 + (i % 5) * 1.3, 0, Math.PI * 2);
    c.fill();
  }
};

/** Three prisms. */
const prisms: Paint = (c) => {
  for (const [x, y, r, a] of [[-215, 28, 92, 0.12], [6, -34, 118, 0.62], [226, 34, 88, -0.2]]) {
    c.beginPath();
    for (let i = 0; i < 3; i++) c.lineTo(x + r * Math.sin(a + (i * Math.PI * 2) / 3), y - r * Math.cos(a + (i * Math.PI * 2) / 3));
    c.closePath();
    c.fill();
  }
};

const PAINT = {
  optica: parts(["O", "P2", "T1", "T2", "I", "C", "A"], 229.4),
  logo: parts(null, 150, 0.98),
  iris, rings, posts, prisms,
  ai: words(["AI"], 690, 310),
  ml: words(["Machine", "learning"], 600, 250),
  robotics: words(["Robotics"]),
  cyber: words(["Cyber", "security"], 600, 250),
  blockchain: words(["Blockchain"]),
  cloud: words(["Cloud"], 640, 230),
  arvr: words(["AR/VR"], 640, 230),
  iot: words(["IoT"], 690, 290),
  light: words(["Light is", "the language"], 700, 250),
};
export type Shape = keyof typeof PAINT;

export function sheet(name: Shape) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = Math.round(SHEET.h * K);
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.setTransform(K, 0, 0, K, c.width / 2, c.height / 2);
  PAINT[name](ctx);
  return field(ctx, K, true);
}
