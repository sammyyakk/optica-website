// expo out, sampled. The last quarter of that curve moves things by less than half a pixel yet costs as much as the rest, so it stops short of it
const END = 0.75;
const EXPO_OUT = `linear(${Array.from({ length: 31 }, (_, i) => (i === 30 ? 1 : 1 - 2 ** ((-i / 30) * END * 10)).toFixed(4)).join(",")})`;

const SHOWN: Keyframe = { transform: "none", opacity: 1, clipPath: "inset(0 0 0% 0)" };

/**
 * Plays elements in from `from` to how they stand. Run by the browser off the main thread, so
 * it stays even while the page is busy, and nothing has to look up a style to start it.
 */
export function enter(els: Element[], from: Keyframe, { duration, delay = 0, each = 0 }: { duration: number; delay?: number; each?: number }) {
  const to = Object.fromEntries(Object.keys(from).map((k) => [k, SHOWN[k]]));
  return els.map((el, i) => el.animate([from, to], { duration: duration * END * 1000, delay: (delay + i * each) * 1000, easing: EXPO_OUT, fill: "backwards" }));
}
