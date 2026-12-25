/**
 * The site's sounds: dark air moving past, and the soft weight of a lens settling,
 * all in one small room. Made on the spot with Web Audio: nothing to download.
 * Browsers keep a page silent until someone clicks, taps or presses a key, so
 * everything here does nothing until `unlock` has run inside such an event.
 */
import { isCovered } from "@/components/transition/state";

const KEY = "optica-sound";
const LEVEL = 0.25;
const IDLE = 15000; // the audio hardware is let go after this long without a sound

let ctx: AudioContext | null = null;
let out: GainNode; // dry and room together, muted here
let bus: GainNode; // what notes play into
let hiss: AudioBuffer;
let waking = false;
let idle = 0;
let lastStep = 0;
let stepAt = 0; // which item the last step landed on
let lastScroll = -Infinity; // when someone last moved the page by hand
let on: boolean | null = null;
const watchers = new Set<() => void>();

export function soundOn() {
  if (on === null) {
    try {
      on = localStorage.getItem(KEY) !== "off";
    } catch {
      on = true;
    }
  }
  return on;
}

export function setSound(next: boolean) {
  on = next;
  try {
    localStorage.setItem(KEY, next ? "on" : "off");
  } catch {}
  if (ctx) {
    out.gain.cancelScheduledValues(ctx.currentTime);
    // muting lets the last notes ring for a moment
    out.gain.setTargetAtTime(next ? LEVEL : 0, ctx.currentTime + (next ? 0 : 0.35), next ? 0.01 : 0.15);
  }
  watchers.forEach((fn) => fn());
}

export function watchSound(fn: () => void) {
  watchers.add(fn);
  return () => void watchers.delete(fn);
}

/** Call from a click, tap or key press. */
export function unlock() {
  if (!soundOn()) return;
  if (ctx) {
    if (ctx.state !== "running") void ctx.resume().catch(() => {});
    return;
  }
  if (!window.AudioContext) return;
  ctx = new AudioContext({ latencyHint: "interactive" });
  out = ctx.createGain();
  out.gain.value = LEVEL;
  // takes the glare off the top, like felt between hammer and glass
  const felt = ctx.createBiquadFilter();
  felt.type = "lowpass";
  felt.frequency.value = 3200;
  felt.Q.value = 0.4;
  out.connect(felt).connect(ctx.destination);
  bus = ctx.createGain();
  bus.connect(out);
  const room = ctx.createConvolver();
  room.buffer = echo(ctx);
  const wet = ctx.createGain();
  wet.gain.value = 0.55;
  bus.connect(room).connect(wet).connect(out);
  hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = hiss.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}

/** The room: two seconds of noise dying away, duller as it goes. */
function echo(c: AudioContext) {
  const n = c.sampleRate * 2;
  const b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    let v = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      v += (Math.random() * 2 - 1 - v) * (0.35 - 0.3 * t);
      d[i] = v * (1 - t) ** 3.2 * Math.min(1, i / 600);
    }
  }
  return b;
}

/** The moment to start a sound at, or null when there should be none. */
function now() {
  if (!ctx || document.hidden || !soundOn() || location.pathname === "/") return null; // the home page stays silent
  if (ctx.state !== "running") {
    // one sound may wait for the hardware; more would all go off together
    if (waking) return null;
    waking = true;
    ctx.resume().then(() => (waking = false), () => (waking = false));
  }
  clearTimeout(idle);
  idle = window.setTimeout(() => void ctx?.suspend(), IDLE);
  return ctx.currentTime + 0.004;
}

/** A held tone under a page change: pure, with two faint overtones that fade before it does. */
function glass(t: number, pitch: number, level: number, length = 0.9, attack = 0.012) {
  for (const [k, l, d] of [[1, 1, 1], [2.002, 0.16, 0.55], [3.01, 0.05, 0.3]]) {
    const o = ctx!.createOscillator();
    const g = ctx!.createGain();
    o.frequency.value = pitch * k;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level * l, t + attack);
    g.gain.setTargetAtTime(0, t + attack, (length * d) / 5);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + attack + length * d * 1.6);
  }
}

/** A breath of air that swells and falls, low and dark. */
function breath(t: number, from: number, to: number, length: number, level: number, peak: number) {
  const s = ctx!.createBufferSource();
  const f = ctx!.createBiquadFilter();
  const g = ctx!.createGain();
  s.buffer = hiss;
  f.type = "lowpass";
  f.Q.value = 0.3;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + length);
  const top = t + length * peak;
  g.gain.setValueAtTime(0, t);
  g.gain.setTargetAtTime(level, t, (length * peak) / 2.5);
  g.gain.setTargetAtTime(0, top, (length * (1 - peak)) / 4);
  s.connect(f).connect(g).connect(bus);
  s.start(t);
  s.stop(t + length * 1.3);
}

/** Something sliding past close by: a short band of air that crosses from one side to the other. */
function pass(t: number, from: number, to: number, length: number, level: number, side = 0) {
  const s = ctx!.createBufferSource();
  const f = ctx!.createBiquadFilter();
  const g = ctx!.createGain();
  const p = ctx!.createStereoPanner();
  s.buffer = hiss;
  f.type = "bandpass";
  f.Q.value = 0.8;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + length);
  p.pan.setValueAtTime(-side, t);
  p.pan.linearRampToValueAtTime(side, t + length);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(level, t + length * 0.4);
  g.gain.setTargetAtTime(0, t + length * 0.4, length * 0.16);
  s.connect(f).connect(g).connect(p).connect(bus);
  s.start(t, Math.random() * 0.8);
  s.stop(t + length * 1.5);
}

/** Weight coming to rest: low, round and over at once. */
function settle(t: number, level: number, pitch = 150) {
  const o = ctx!.createOscillator();
  const g = ctx!.createGain();
  o.frequency.setValueAtTime(pitch, t);
  o.frequency.exponentialRampToValueAtTime(pitch * 0.5, t + 0.12);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(level, t + 0.008);
  g.gain.setTargetAtTime(0, t + 0.008, 0.035);
  // kept out of the room, where low notes turn to rumble
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.3);
}

const D4 = 293.66, E4 = 329.63, F4 = 369.99, A4 = 440;

/** Whether the page is being moved by a person: called as they scroll, and with false when a control moves it for them. */
export function scrolling(byHand: boolean) {
  lastScroll = byHand ? performance.now() : -Infinity;
}

/** The nth item of a section that moves with the scroll slides past: only while someone is scrolling and it fills the screen. */
export function step(n: number, section: Element | null) {
  if (!ctx || !section || isCovered() || performance.now() - lastScroll > 3000) return;
  const { top, bottom } = section.getBoundingClientRect();
  if (top > innerHeight * 0.5 || bottom < innerHeight * 0.5) return;
  const at = performance.now();
  if (at - lastStep < 110) return;
  const t = now();
  if (t === null) return;
  const side = n < stepAt ? -0.5 : 0.5;
  // a fast run of them sinks into one long breath
  const level = at - lastStep < 300 ? 0.42 : 0.7;
  lastStep = at;
  stepAt = n;
  pass(t, 380, 1050, 0.28, level, side);
}

/** Named sounds; an element asks for one with `data-sound`. */
const SOUNDS = {
  tap(t: number) {
    settle(t, 0.3);
    pass(t, 900, 420, 0.12, 0.3);
  },
  on(t: number) {
    settle(t, 0.24, 170);
    pass(t, 380, 1200, 0.24, 0.5);
  },
  off(t: number) {
    settle(t + 0.05, 0.24, 130);
    pass(t, 1150, 340, 0.24, 0.46);
  },
  open(t: number) {
    pass(t, 240, 1100, 0.5, 0.65);
    settle(t, 0.18, 120);
  },
  close(t: number) {
    pass(t, 1050, 220, 0.45, 0.6);
    settle(t + 0.16, 0.22, 120);
  },
  /** a photo in the viewer */
  photo(t: number) {
    pass(t, 340, 1000, 0.36, 0.65, 0.6);
    settle(t + 0.14, 0.16, 130);
  },
  /** the glass sheet closing over a page: a chord that swells and hangs */
  leave(t: number) {
    breath(t, 160, 900, 1.3, 0.16, 0.6);
    glass(t, D4 / 2, 0.13, 2.2, 0.6);
    glass(t + 0.12, A4 / 2, 0.09, 2.2, 0.6);
    glass(t + 0.25, E4, 0.06, 2, 0.5);
  },
  /** drawing off the next one: the chord comes home */
  arrive(t: number) {
    breath(t, 800, 140, 1.4, 0.12, 0.25);
    glass(t, D4, 0.1, 1.8, 0.12);
    glass(t + 0.12, F4, 0.08, 1.8, 0.12);
    glass(t + 0.24, A4, 0.08, 2, 0.12);
  },
};
export type SoundName = keyof typeof SOUNDS;

export function play(name: SoundName) {
  const t = now();
  if (t !== null) SOUNDS[name](t);
}

export const isSound = (name?: string): name is SoundName => !!name && Object.hasOwn(SOUNDS, name);
