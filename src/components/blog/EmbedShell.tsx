"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/motion/gsap";

/** Bare page shell for iframes: blocks tagged `data-fx` rise in one after another. */
export default function EmbedShell({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.from("[data-fx]", { y: 26, autoAlpha: 0, duration: 1.1, stagger: 0.07, ease: "expo.out", clearProps: "transform,opacity,visibility" });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
