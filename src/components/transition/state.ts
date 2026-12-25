/** Lets page intros wait until the transition cover has started to open. */
let covered = false;
const waiting = new Set<() => void>();

export const isCovered = () => covered;

export function setCovered(on: boolean) {
  covered = on;
  if (on) return;
  waiting.forEach((fn) => fn());
  waiting.clear();
}

/** Runs now, or as soon as the cover lifts. Returns a cancel function. */
export function whenRevealed(fn: () => void) {
  if (!covered) {
    fn();
    return () => {};
  }
  waiting.add(fn);
  return () => void waiting.delete(fn);
}
