/** Scenes further down, built one at a time while the page rests, so none has to be built mid-scroll. */
const waiting: (() => Promise<void>)[] = [];
let pumping = false;

const pump = () => {
  if (pumping || matchMedia("(pointer: coarse)").matches) return; // phones have less memory to spare: there, build when near
  pumping = true;
  let y = scrollY;
  const step = async () => {
    const resting = scrollY === y && !document.hidden && document.readyState === "complete";
    y = scrollY;
    if (resting) await waiting.shift()?.();
    if (waiting.length) setTimeout(step, 350);
    else pumping = false;
  };
  setTimeout(step, 1500);
};

/**
 * Fetches a WebGL module and mounts it, returning a cleanup that is safe to call
 * at any point. With `near`, waits until the page rests or that element is about
 * to come on screen, whichever is first.
 */
export function load3d<M>(get: () => Promise<M>, mount: (m: M) => () => void, near?: Element) {
  let dead = false;
  let begun = false;
  let stop: (() => void) | undefined;
  let io: IntersectionObserver | undefined;
  const go = async () => {
    if (begun || dead) return;
    begun = true;
    io?.disconnect();
    try {
      const m = await get();
      if (!dead) stop = mount(m);
    } catch {} // no WebGL: the page stands on its own
  };
  if (near) {
    io = new IntersectionObserver(([e]) => e.isIntersecting && void go(), { rootMargin: "120% 0px" });
    io.observe(near);
    waiting.push(go);
    pump();
  } else void go();
  return () => {
    dead = true;
    io?.disconnect();
    const i = waiting.indexOf(go);
    if (i >= 0) waiting.splice(i, 1);
    stop?.();
  };
}
