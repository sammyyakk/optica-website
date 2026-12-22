/**
 * Fetches a WebGL module and mounts it, returning a cleanup that is safe to call
 * at any point. With `near`, waits until that element is about to come on screen.
 */
export function load3d<M>(get: () => Promise<M>, mount: (m: M) => () => void, near?: Element) {
  let dead = false;
  let stop: (() => void) | undefined;
  const go = () =>
    get()
      .then((m) => {
        if (!dead) stop = mount(m);
      })
      .catch(() => {}); // no WebGL: the page stands on its own
  let io: IntersectionObserver | undefined;
  if (near) {
    io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io!.disconnect();
      go();
    }, { rootMargin: "120% 0px" });
    io.observe(near);
  } else go();
  return () => {
    dead = true;
    io?.disconnect();
    stop?.();
  };
}
