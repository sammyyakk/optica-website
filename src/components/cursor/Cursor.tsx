"use client";

import { useEffect, useRef } from "react";
import { FIGURES, POINTS, type Figure, type FigureName } from "./figures";

const SIZE = 180;
const INK = ["#7f5cff", "#ffffff", "#ff3f86"];
const BUTTON = ".btn";

/** What the light turns into over an element: the nearest thing that has a say wins. */
function read(from: Element | null): { name: FigureName; el: Element | null } | null {
  for (let e = from; e && e !== document.body; e = e.parentElement) {
    if (e.matches("input:not([type=checkbox]):not([type=radio]), textarea, select, iframe, [contenteditable=true]")) return null;
    const own = (e as HTMLElement).dataset?.cursor as FigureName | undefined;
    if (own && own in FIGURES) return { name: own, el: e };
    if (e.matches(BUTTON)) return { name: "iris", el: e };
    if (e.matches("[data-type]")) return { name: "ring", el: e };
    if (e.matches("img, .plate-img")) return { name: "focus", el: e };
    if (e.matches("a, button, summary, [role=button], label")) return e.querySelector("img") ? { name: "focus", el: e } : { name: "lens", el: e };
  }
  return { name: "point", el: null };
}

/**
 * The pointer is a spot of white light. Move it and it splits into its colours;
 * let it rest and they meet again. Whatever it passes over bends it into a
 * different optical figure. One small canvas, asleep whenever nothing changes.
 */
export default function Cursor() {
  const spot = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cv = canvas.current!;
    const dot = spot.current!;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const html = document.documentElement;
    const dpr = Math.min(devicePixelRatio, 2);
    cv.width = cv.height = SIZE * dpr;

    const now = new Float32Array(POINTS * 3);
    const next = new Float32Array(POINTS * 3);
    let fig: Figure = FIGURES.point;
    let name: FigureName = "point";
    let el: Element | null = null;
    let held: HTMLElement | null = null; // the button leaning after the pointer
    const mouse = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    const drift = { x: 0, y: 0 };
    let split = 0;
    let bloom = 0;
    let angle = 0;
    let press = 0;
    let pressed = false;
    let ring = 1; // the ripple a click sends out
    let shown = false;
    let raf = 0;
    let last = 0;
    let moved = 0;
    for (let i = 0; i < POINTS; i++) fig.at(i / POINTS, 0, now, i);

    const letGo = () => {
      if (held) held.style.translate = "";
      held = null;
    };
    const show = (on: boolean) => {
      if (on === shown) return;
      shown = on;
      html.toggleAttribute("data-cursor-on", on);
      cv.style.opacity = dot.style.opacity = on ? "1" : "0";
      if (!on) letGo();
    };

    const frame = (t: number) => {
      const dt = Math.min(t - (last || t - 16), 50);
      last = t;
      const time = t / 1000;
      const ease = (ms: number) => 1 - Math.exp(-dt / ms);
      let tx = mouse.x;
      let ty = mouse.y;
      if (fig.pull && el?.isConnected) {
        const b = el.getBoundingClientRect();
        const dx = b.left + b.width / 2 - mouse.x;
        const dy = b.top + b.height / 2 - mouse.y;
        // only something small enough to aim at may pull
        if (b.height < 90) {
          tx += Math.max(-26, Math.min(26, dx * fig.pull));
          ty += dy * fig.pull;
        }
        if (held) held.style.translate = `${(-dx * 0.09).toFixed(1)}px ${(-dy * 0.16).toFixed(1)}px`;
      }
      const px = at.x;
      const py = at.y;
      at.x += (tx - at.x) * ease(46);
      at.y += (ty - at.y) * ease(46);
      const cap = (v: number) => Math.max(-17, Math.min(17, v));
      drift.x += (cap(((at.x - px) / dt) * 9) - drift.x) * ease(70);
      drift.y += (cap(((at.y - py) / dt) * 9) - drift.y) * ease(70);
      split += ((fig.split ?? 0) - split) * ease(120);
      bloom += ((fig.bloom ?? 0) - bloom) * ease(120);
      press += ((pressed ? 1 : 0) - press) * ease(60);
      ring = Math.min(1, ring + dt / 520);
      if (fig.spin) angle += (dt / 1000) * fig.spin;
      else angle += (Math.round(angle / Math.PI) * Math.PI - angle) * ease(90);

      let away = 0;
      const k = ease(75);
      for (let i = 0; i < POINTS; i++) {
        fig.at(i / POINTS, time, next, i);
        for (let j = i * 3; j < i * 3 + 3; j++) {
          const d = next[j] - now[j];
          now[j] += d * k;
          away += Math.abs(d);
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      for (let ch = 0; ch < 3; ch++) {
        const o = ch - 1;
        const g = (1 + o * bloom) * (1 - press * 0.34);
        const ox = SIZE / 2 + o * split - o * drift.x;
        const oy = SIZE / 2 - o * drift.y;
        ctx.strokeStyle = INK[ch];
        ctx.beginPath();
        let pen = false;
        for (let n = 0; n <= POINTS; n++) {
          const j = (n % POINTS) * 3;
          if (now[j + 2] < 0.5) {
            pen = false;
            continue;
          }
          const x = ox + (now[j] * c - now[j + 1] * s) * g;
          const y = oy + (now[j] * s + now[j + 1] * c) * g;
          if (pen) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
          pen = true;
        }
        ctx.stroke();
        if (ring < 1) {
          ctx.globalAlpha = (1 - ring) ** 2;
          ctx.beginPath();
          ctx.arc(SIZE / 2, SIZE / 2, 12 + (66 + o * 7) * (1 - (1 - ring) ** 3), 0, 7);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      cv.style.transform = `translate3d(${at.x - SIZE / 2}px,${at.y - SIZE / 2}px,0)`;
      dot.style.transform = `translate3d(${mouse.x - 3}px,${mouse.y - 3}px,0)`;

      const busy = away > 3 || Math.abs(drift.x) + Math.abs(drift.y) > 0.05 || Math.abs(tx - at.x) + Math.abs(ty - at.y) > 0.1 || ring < 1 || Math.abs((pressed ? 1 : 0) - press) > 0.01;
      raf = shown && (busy || (fig.alive && t - moved < 4000)) ? requestAnimationFrame(frame) : 0;
    };
    const wake = () => {
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const over = (target: Element | null) => {
      const r = read(target);
      if (!r) return show(false);
      show(true);
      if (r.name === name && r.el === el) return;
      letGo();
      ({ name, el } = r);
      fig = FIGURES[name];
      if (el?.matches(BUTTON)) held = el as HTMLElement;
      wake();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      moved = performance.now();
      if (!shown) {
        at.x = mouse.x;
        at.y = mouse.y;
        over(e.target as Element);
      }
      wake();
    };
    const onOver = (e: PointerEvent) => e.pointerType === "mouse" && over(e.target as Element);
    const onOut = (e: PointerEvent) => !e.relatedTarget && show(false);
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pressed = true;
      ring = 0;
      wake();
    };
    const onUp = () => {
      pressed = false;
      wake();
    };
    const o = { passive: true } as const;
    window.addEventListener("pointermove", onMove, o);
    document.addEventListener("pointerover", onOver, o);
    document.addEventListener("pointerout", onOut, o);
    window.addEventListener("pointerdown", onDown, o);
    window.addEventListener("pointerup", onUp, o);
    return () => {
      cancelAnimationFrame(raf);
      show(false);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[300] overflow-hidden">
      <canvas ref={canvas} className="absolute left-0 top-0 opacity-0 transition-opacity duration-200 will-change-transform" style={{ width: SIZE, height: SIZE }} />
      <div ref={spot} className="absolute left-0 top-0 size-1.5 rounded-full bg-white opacity-0 will-change-transform" />
    </div>
  );
}
