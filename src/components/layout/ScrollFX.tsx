"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";

/** Global scroll-progress beam + soft cursor glow. Purely decorative. */
export function ScrollFX() {
  const bar = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.to(bar.current, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
    });
    const mm = gsap.matchMedia();
    mm.add("(hover: hover) and (min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const g = glow.current!;
      gsap.set(g, { autoAlpha: 1 });
      const xTo = gsap.quickTo(g, "x", { duration: 0.9, ease: "power3" });
      const yTo = gsap.quickTo(g, "y", { duration: 0.9, ease: "power3" });
      const move = (e: PointerEvent) => {
        xTo(e.clientX);
        yTo(e.clientY);
      };
      window.addEventListener("pointermove", move, { passive: true });
      return () => window.removeEventListener("pointermove", move);
    });
    return () => mm.revert();
  });
  return (
    <>
      <div
        ref={bar}
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] origin-left scale-x-0 bg-[linear-gradient(90deg,#6f56d6,#A48FF5_50%,#E91E63)] shadow-[0_0_12px_#A48FF5,0_0_24px_#E91E63]"
      />
      <div
        ref={glow}
        aria-hidden
        className="pointer-events-none invisible fixed left-0 top-0 z-[1] -ml-[220px] -mt-[220px] size-[440px] rounded-full bg-[radial-gradient(closest-side,rgb(164_143_245/0.16),rgb(233_30_99/0.06)_55%,transparent)] mix-blend-screen"
      />
    </>
  );
}
