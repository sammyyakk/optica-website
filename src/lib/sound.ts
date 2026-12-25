/**
 * The site's sounds: soft glass notes in one key, in a small warm room, so any of
 * them can overlap. Made on the spot with Web Audio: nothing to download.
 * Browsers keep a page silent until someone clicks, taps or presses a key, so
 * everything here does nothing until `unlock` has run inside such an event.
 */
import { isCovered } from "@/components/transition/state";

const KEY = "optica-sound";
const LEVEL = 0.5;
const IDLE = 15000; // the audio hardware is let go after this long without a sound

let ctx: AudioContext | null = null;
let out: GainNode; // dry and room together, muted here
let bus: GainNode; // what notes play into
let hiss: AudioBuffer;
let waking = false;
let idle = 0;
let lastChime = 0;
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
  if (!ctx || document.hidden || !soundOn()) return null;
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

/** A glass note: a pure tone with two faint overtones that fade before it does. */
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

// D major pentatonic: no two of these clash
const D4 = 293.66, E4 = 329.63, F4 = 369.99, A4 = 440, B4 = 493.88, D5 = 587.33, E5 = 659.26, F5 = 739.99, A5 = 880;
const SCALE = [D4, E4, F4, A4, B4, D5, E5, F5, A5];

/** Whether the page is being moved by a person: called as they scroll, and with false when a control moves it for them. */
export function scrolling(byHand: boolean) {
  lastScroll = byHand ? performance.now() : -Infinity;
}

/** As `chime`, for a section that steps along with the scroll: only while someone is scrolling and it fills the screen. */
export function step(n: number, section: Element | null) {
  if (!ctx || !section || isCovered() || performance.now() - lastScroll > 3000) return;
  const { top, bottom } = section.getBoundingClientRect();
  if (top < innerHeight * 0.5 && bottom > innerHeight * 0.5) chime(n);
}

/** The note for the nth thing in a row: up the scale and back down, so moving through a list plays a tune. */
export function chime(n: number) {
  const at = performance.now();
  if (at - lastChime < 90) return;
  const t = now();
  if (t === null) return;
  // a run of them stays in the background
  const level = at - lastChime < 260 ? 0.09 : 0.14;
  lastChime = at;
  const turn = 2 * (SCALE.length - 1);
  const k = ((n % turn) + turn) % turn;
  glass(t, SCALE[k < SCALE.length ? k : turn - k], level);
}

/** Named sounds; an element asks for one with `data-sound`. */
const SOUNDS = {
  tap(t: number) {
    glass(t, D4, 0.16, 0.5);
    glass(t, A4, 0.06, 0.6);
  },
  on(t: number) {
    glass(t, A4, 0.12, 0.6);
    glass(t + 0.09, D5, 0.13, 1);
  },
  off(t: number) {
    glass(t, D5, 0.11, 0.5);
    glass(t + 0.09, A4, 0.12, 0.8);
  },
  open(t: number) {
    [D4, A4, E5].forEach((p, i) => glass(t + i * 0.07, p, 0.11, 1));
  },
  close(t: number) {
    [E5, A4, D4].forEach((p, i) => glass(t + i * 0.07, p, 0.1, 0.8));
  },
  /** a photo in the viewer */
  photo(t: number) {
    glass(t, B4, 0.11, 0.9);
    glass(t + 0.05, F5, 0.06, 1.1);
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
