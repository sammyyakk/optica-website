/** Knows whether someone is moving the page, so heavy work can wait for a pause. */
let moved = -1e9;
let held = false;
/** Where the page stood when this frame began, for those who only need to know roughly: reading scrollY after others have written styles forces a layout. */
export const page = { y: 0 };
if (typeof window !== "undefined") {
  const on = { passive: true, capture: true } as const;
  page.y = window.scrollY;
  const scrolled = (e: Event) => {
    if (e.target !== document) return;
    moved = performance.now();
    page.y = window.scrollY;
  };
  window.addEventListener("scroll", scrolled, on);
  window.addEventListener("touchstart", () => (held = true), on);
  const up = (e: TouchEvent) => {
    held = e.touches.length > 0;
    moved = performance.now();
  };
  window.addEventListener("touchend", up, on);
  window.addEventListener("touchcancel", up, on);
}

/** True once the page has been still, with no finger on it, for `ms`. */
export const rest = (ms: number) => !held && performance.now() - moved > ms;

/** Resolves at the next pause, or after `most` ms if none comes. */
export const whenRest = async (most = 6000) => {
  const until = performance.now() + most;
  while (!rest(120) && performance.now() < until) await new Promise((r) => setTimeout(r, 50));
};
