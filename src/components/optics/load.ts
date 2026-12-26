import { rest } from "./rest";

/** Scenes further down, built one at a time while the page rests, so none has to be built mid-scroll. */
type Job = { go: () => Promise<void>; el: Element };
const waiting: Job[] = [];
let pumping = false;

const away = ({ el }: Job) => {
  const b = el.getBoundingClientRect();
  return Math.max(b.top - innerHeight, -b.bottom, 0);
};

const pump = () => {
  if (pumping) return;
  pumping = true;
  const step = async () => {
    if (waiting.length && rest(180) && !document.hidden && document.readyState === "complete") {
      // the nearest first: it is the one that may be needed next
      const next = waiting.reduce((a, b) => (away(b) < away(a) ? b : a));
      waiting.splice(waiting.indexOf(next), 1);
      await next.go();
    }
    if (waiting.length) setTimeout(step, 220);
    else pumping = false;
  };
  setTimeout(step, 900);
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
  const job = near && { go, el: near };
  if (near && job) {
    io = new IntersectionObserver(([e]) => e.isIntersecting && void go(), { rootMargin: "60% 0px" });
    io.observe(near);
    waiting.push(job);
    pump();
  } else void go();
  return () => {
    dead = true;
    io?.disconnect();
    if (job && waiting.includes(job)) waiting.splice(waiting.indexOf(job), 1);
    stop?.();
  };
}
