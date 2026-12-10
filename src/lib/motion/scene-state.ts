/** Mutable state shared between DOM scroll choreography (GSAP) and the 3D scene (r3f).
 *  Plain object on purpose: written outside React, read inside useFrame. */
export const sceneState = {
  /** 0 → 1 across the home page */
  progress: 0,
  /** chapter index driven by pinned sections */
  chapter: 0,
  /** normalised pointer, -1 → 1 */
  pointer: { x: 0, y: 0 },
};

type Listener = (active: boolean) => void;
const listeners = new Set<Listener>();
let active = true;
/** Pause the canvas when the pinned stage is scrolled away. */
export const stageActive = {
  set(v: boolean) {
    if (v === active) return;
    active = v;
    listeners.forEach((l) => l(v));
  },
  get: () => active,
  subscribe(l: Listener) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};
