"use client";

import { useRef, type CSSProperties, type ElementType } from "react";
import { clsx } from "clsx";
import { gsap, HOVER_MOTION, MOTION, useGSAP, lag } from "@/lib/motion/gsap";
import { enter } from "@/lib/motion/enter";
import { whenRevealed } from "@/components/transition/state";

/**
 * Display lines set letter by letter. Letters rise squeezed and open to full
 * width; under a mouse they widen as if a lens passed over the line, and the
 * rest of the line gives way so its length never changes.
 */
export function Type({
  lines,
  as: Tag = "h2",
  className = "d2",
  id,
  share = 1,
  now = false,
  lens = true,
  delay = 0,
}: {
  lines: string[];
  as?: ElementType;
  className?: string;
  id?: string;
  /** fraction of the page width the block may fill from md up */
  share?: number;
  /** play on page open rather than on scroll */
  now?: boolean;
  lens?: boolean;
  delay?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const n = Math.max(...lines.map((l) => l.length), 4);
  const base = 108;

  useGSAP(
    () => {
      const el = ref.current!;
      const rows = Array.from(el.querySelectorAll<HTMLElement>(".type-line")).map((r) => Array.from(r.querySelectorAll<HTMLElement>(".type-ch")));
      const all = rows.flat();
      const mm = gsap.matchMedia();
      let settled = false;

      mm.add(MOTION, () => {
        let cancel = () => {};
        const rises: Animation[] = [];
        // run by the browser itself, off the main thread, so letters rise evenly even while the page is busy
        const play = () => {
          if (rises.length) return;
          gsap.set(el, { visibility: "visible" });
          rows.forEach((chars, r) =>
            rises.push(...enter(chars, { transform: "translateY(104%) scaleX(0.6)" }, { duration: 1.5, delay: delay + r * 0.12, each: 0.02 })),
          );
          rises.at(-1)?.finished.then(() => (settled = true), () => {});
        };
        // the reflection slides along the metal as the line crosses the screen
        // every step repaints all the letters, so it takes a step only when there is one to see
        const sheen = { v: -0.55 };
        let put = NaN;
        let at = 0;
        const slide = () => {
          const t = performance.now();
          if (Math.abs(sheen.v - put) < 0.012 || (t - at < 48 && Math.abs(sheen.v - put) < 0.12)) return;
          at = t;
          el.style.setProperty("--sheen", (put = sheen.v).toFixed(3));
        };
        gsap.fromTo(sheen, { v: -0.55 }, { v: 0.55, ease: "none", onUpdate: slide, scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: lag(0.6) } });
        el.style.setProperty("--sheen", "-0.55");
        if (now) cancel = whenRevealed(play);
        else gsap.timeline({ scrollTrigger: { trigger: el, start: "top 86%", once: true, onEnter: play } });
        return () => {
          cancel();
          rises.forEach((a) => a.cancel());
        };
      });

      if (lens)
        mm.add(HOVER_MOTION, () => {
          let boxes: { x: number; y: number; w: number; h: number }[][] = [];
          const setters = rows.map((chars) => chars.map((c) => gsap.quickTo(c, "--w", { duration: 0.8, ease: "power3.out", unit: "%" } as gsap.TweenVars)));
          const reach = () => parseFloat(getComputedStyle(el).fontSize) * 1.5;
          const enter = () => {
            boxes = rows.map((chars) =>
              chars.map((c) => {
                const b = c.getBoundingClientRect();
                return { x: b.left + b.width / 2 + scrollX, y: b.top + b.height / 2 + scrollY, w: b.width, h: b.height };
              }),
            );
          };
          const move = (e: PointerEvent) => {
            if (!settled) return;
            if (!boxes.length) {
              enter();
              el.toggleAttribute("data-near", true);
            }
            const r = reach();
            boxes.forEach((row, i) => {
              row.forEach((b, j) => {
                const c = rows[i][j];
                c.style.setProperty("--cx", `${e.pageX - b.x + b.w / 2}px`);
                c.style.setProperty("--cy", `${e.pageY - b.y + b.h / 2}px`);
              });
              const g = row.map((b) => Math.exp(-(((e.pageX - b.x) ** 2 + ((e.pageY - b.y) * 1.4) ** 2) / (r * r))));
              const mean = g.reduce((a, b) => a + b, 0) / g.length;
              // zero-sum along the line, so it never changes length and never wraps
              g.forEach((v, j) => setters[i][j](gsap.utils.clamp(62, 125, base + (v - mean) * 46)));
            });
          };
          const leave = () => {
            boxes = [];
            el.removeAttribute("data-near");
            all.forEach((c) => c.style.removeProperty("--cy"));
            if (settled) setters.flat().forEach((s) => s(base));
          };
          el.addEventListener("pointermove", move);
          el.addEventListener("pointerleave", leave);
          return () => {
            el.removeEventListener("pointermove", move);
            el.removeEventListener("pointerleave", leave);
            gsap.killTweensOf(all);
          };
        });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} id={id} data-type className={clsx("type", className)} style={{ "--n": n, "--share": share } as CSSProperties}>
      <span className="sr-only">{lines.join(" ")}</span>
      <span aria-hidden>
        {lines.map((line, i) => (
          <span key={i} className="type-line" style={{ "--len": line.length } as CSSProperties}>
            {line.split(" ").map((word, w, arr) => (
              <span key={w}>
                <span className="type-word">
                  {Array.from(word).map((ch, c) => {
                    return (
                      <span key={c} className="type-ch" style={{ "--at": arr.slice(0, w).join(" ").length + (w ? 1 : 0) + c } as CSSProperties}>
                        {ch}
                      </span>
                    );
                  })}
                </span>
                {w < arr.length - 1 && " "}
              </span>
            ))}
          </span>
        ))}
      </span>
    </Tag>
  );
}
