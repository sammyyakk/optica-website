"use client";

import { useEffect } from "react";

/**
 * One lamp for the whole site. Every on-screen `.lit` element is told where the
 * light sits relative to itself (--lx, --ly in percent). A mouse carries the
 * lamp; on touch it swings across the screen as the page scrolls.
 */
export default function Lamp() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const live = new Set<HTMLElement>();
    const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? live.add(e.target as HTMLElement) : live.delete(e.target as HTMLElement))), { rootMargin: "8%" });
    const seen = new WeakSet<Element>();
    const scan = () => document.querySelectorAll<HTMLElement>(".lit").forEach((el) => !seen.has(el) && (seen.add(el), io.observe(el)));
    let queued = 0;
    const mo = new MutationObserver(() => {
      if (!queued) queued = requestAnimationFrame(() => ((queued = 0), scan(), wake()));
    });
    const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const at = { x: innerWidth * 0.7, y: innerHeight * 0.3 };
    const to = { ...at };
    let raf = 0;
    let lastY = -1;
    let at0 = 0;
    const told = new WeakMap<HTMLElement, string>();
    const tick = (now: number) => {
      // each answer repaints text, so the lamp moves some thirty times a second, not with every frame
      if (now - at0 < 30) return void (raf = requestAnimationFrame(tick));
      const k = 1 - Math.exp(-Math.min(now - at0, 60) / 110);
      at0 = now;
      if (!mouse) {
        to.x = innerWidth * (0.5 + 0.7 * Math.sin(scrollY / 260));
        to.y = innerHeight * (0.45 + 0.25 * Math.cos(scrollY / 410));
      }
      at.x += (to.x - at.x) * k;
      at.y += (to.y - at.y) * k;
      const moving = Math.abs(to.x - at.x) + Math.abs(to.y - at.y) > 0.4 || scrollY !== lastY;
      lastY = scrollY;
      // the liquid glass lights its own plates
      const glass = document.documentElement.hasAttribute("data-glass");
      const list = [...live].filter((el) => (el.isConnected ? !(glass && el.classList.contains("plate")) : (live.delete(el), false)));
      const boxes = list.map((el) => el.getBoundingClientRect());
      list.forEach((el, i) => {
        const b = boxes[i];
        const lx = Math.round(((at.x - b.left) / (b.width || 1)) * 100);
        const ly = Math.round(((at.y - b.top) / (b.height || 1)) * 100);
        // every change repaints the element, so only report a visible one
        if (told.get(el) === `${lx},${ly}`) return;
        told.set(el, `${lx},${ly}`);
        el.style.setProperty("--lx", `${lx}%`);
        el.style.setProperty("--ly", `${ly}%`);
      });
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      to.x = e.clientX;
      to.y = e.clientY;
      wake();
    };
    scan();
    wake();
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(queued);
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", wake);
    };
  }, []);
  return null;
}
