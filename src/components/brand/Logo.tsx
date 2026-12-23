"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/motion/gsap";
import { isViolet, STACKED, VIOLET, WIDE } from "./mark";

/** The mark as live vector. On hover the round letters turn like focus rings and the rest ripple. */
export default function Logo({ stacked = false, className = "" }: { stacked?: boolean; className?: string }) {
  const mark = stacked ? STACKED : WIDE;
  const root = useRef<SVGSVGElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const svg = root.current!;
        const el = (id: string) => svg.querySelector(`[data-id="${id}"]`);
        const rings = [el("O"), el("C"), el("O2")];
        const rest = [...svg.querySelectorAll("path")].filter((p) => !rings.includes(p));
        gsap.set(svg.querySelectorAll("path"), { transformOrigin: "50% 50%" });
        const tl = gsap
          .timeline({ paused: true })
          .to(rings[0], { rotation: 360, duration: 1.1, ease: "power3.inOut" }, 0)
          .to(rings[1], { rotation: -360, duration: 1.1, ease: "power3.inOut" }, 0.08)
          .to(rings[2], { rotation: 360, duration: 0.9, ease: "power3.inOut" }, 0.16)
          .to(rest, { keyframes: [{ y: -12, duration: 0.22, ease: "power2.out" }, { y: 0, duration: 0.5, ease: "back.out(2.4)" }], stagger: 0.018 }, 0.05);
        const target = svg.closest("a") ?? svg;
        const play = () => !tl.isActive() && tl.restart();
        target.addEventListener("pointerenter", play);
        target.addEventListener("focus", play);
        return () => {
          target.removeEventListener("pointerenter", play);
          target.removeEventListener("focus", play);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <svg ref={root} role="img" aria-label="BVP Optica, formerly OSA" viewBox={`0 0 ${mark.w} ${mark.h}`} className={`overflow-visible ${className}`}>
      {mark.parts.map((p) => <path key={p.id} data-id={p.id} d={p.d} fill={isViolet(p.id) ? VIOLET : "#fff"} />)}
    </svg>
  );
}
