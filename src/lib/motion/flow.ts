import { gsap, ScrollTrigger } from "./gsap";

/**
 * Phones: items scroll as ordinary content past a stage that stays put, so the page always moves with the
 * finger. Each fades as its top passes `line` (a share of the screen); show() gets the item now in focus.
 */
export function flow(track: HTMLElement, items: HTMLElement[], line: number, show: (f: number) => void) {
  let tops: number[] = [];
  let top = 0; // the track in the page, so that scrolling never has to ask the browser for a layout
  const was: string[] = [];
  const run = () => {
    const y = top - scrollY;
    let f = 0;
    items.forEach((el, i) => {
      // the last one leaves with the stage
      const a = i === items.length - 1 ? 1 : gsap.utils.clamp(0, 1, ((tops[i] + y) / innerHeight - line + 0.2) / 0.2);
      const o = a.toFixed(3);
      if (o !== was[i]) {
        el.style.opacity = was[i] = o;
        el.style.visibility = a ? "visible" : "hidden";
      }
      f += (1 - a) * (1 - a) * (1 + 2 * a);
    });
    show(f);
  };
  const measure = () => {
    const y = track.getBoundingClientRect().top;
    top = y + scrollY;
    tops = items.map((el) => el.getBoundingClientRect().top - y);
    run();
  };
  measure();
  ScrollTrigger.create({ trigger: track, start: "top bottom", end: "bottom top", onUpdate: run, onRefresh: measure });
  return () => items.forEach((el) => el.removeAttribute("style"));
}
