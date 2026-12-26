import { gsap } from "@/lib/motion/gsap";
import type { WebGLRenderer } from "three";
import { rest as resting } from "./rest";

/**
 * One governor for every WebGL scene on the site. Scenes cannot tell which of
 * them is slowing the page, so they step down together: 0 is full detail, 3 the
 * least, and back up when there is time to spare. What a visit learns is kept for a day.
 */
export const pace = { level: 0, scrolling: false };

const KEY = "pace";
const LAST = 3;
const SLOW = 20; // ms a frame may take on average before something has to give
let running = false;
let learnt = false;

const set = (level: number) => {
  pace.level = level;
  try {
    localStorage.setItem(KEY, `${level},${Date.now()}`);
  } catch {}
};

/** Starts the governor; the first scene's renderer tells what kind of graphics chip this is. */
export function keepPace(renderer: WebGLRenderer) {
  if (running) return;
  running = true;
  try {
    const [level, at] = (localStorage.getItem(KEY) ?? "").split(",").map(Number);
    if (at && Date.now() - at < 864e5 && level >= 0 && level <= LAST) {
      pace.level = level;
      learnt = true;
    }
  } catch {}
  if (!learnt) {
    const gl = renderer.getContext();
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const chip = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    // built-in graphics share their memory with everything else: start a step down rather than stutter first
    if (/swiftshader|llvmpipe|software/i.test(chip)) pace.level = LAST;
    else if (/intel|uhd|iris|radeon(\(tm\))? graphics|vega|mali|powervr/i.test(chip) && !/arc/i.test(chip)) pace.level = 1;
  }

  let y = scrollY;
  let still = 0;
  let sum = 0;
  let count = 0;
  let rest = performance.now() + 2500; // loading is not judged
  let best = 99; // the screen's own frame time, as far as seen
  let easy = performance.now();
  let raised = -1e9;
  let want = -1; // a step down waiting for the page to stop
  let floor = 0; // a level that failed soon after it was tried again
  gsap.ticker.add((_t: number, dt: number) => {
    const now = performance.now();
    if (scrollY !== y) still = now;
    y = scrollY;
    pace.scrolling = now - still < 160;
    // a new level means new buffers, and making those would itself drop frames mid-scroll
    if (want >= 0 && resting(140)) {
      set(want);
      want = -1;
      rest = now + 600;
      sum = count = 0;
    }
    if (document.hidden || dt > 400) return void ((rest = now + 800), (sum = count = 0));
    if (now < rest) return;
    sum += dt;
    if (++count < 24) return;
    const mean = sum / count;
    sum = count = 0;
    best = Math.min(best, mean);
    if (mean > best * 1.3 && mean > 11) easy = now;
    if (mean > SLOW && pace.level < LAST) {
      if (now - raised < 8000) floor = pace.level + 1;
      want = pace.level + 1;
    } else if (now - easy > 8000 && !pace.scrolling && pace.level > floor) {
      raised = easy = now;
      set(pace.level - 1);
      rest = now + 300;
    }
  });
}

/** Picks the value for the current level. */
export const paced = <T,>(steps: readonly [T, T, T, T]) => steps[pace.level];
