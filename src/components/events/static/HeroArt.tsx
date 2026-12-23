"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP, lag } from "@/lib/motion/gsap";
import Gem, { type GemHandle } from "@/components/optics/Gem";
import Interference, { type InterferenceHandle } from "@/components/optics/Interference";
import type { CutName } from "@/components/optics/cuts";

/** A cut stone behind the hero that turns as the page scrolls away from it. */
export function GemBackdrop({ cut }: { cut: CutName }) {
  const box = useRef<HTMLDivElement>(null);
  const gem = useRef<GemHandle | null>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const s = { t: 0 };
        gsap.to(s, { t: 1, ease: "none", onUpdate: () => gem.current?.turn(s.t * 4, Math.sin(s.t * Math.PI) * 0.4), scrollTrigger: { trigger: box.current!.parentElement, start: "top top", end: "bottom top", scrub: lag(0.6) } });
      });
      return () => mm.revert();
    },
    { scope: box },
  );
  return (
    <div ref={box} aria-hidden className="pointer-events-none absolute inset-0">
      <Gem cuts={[cut]} handleRef={gem} className="absolute -right-[10vw] top-[8svh] size-[min(60vw,34svh)] md:-right-[6vw] md:top-[6svh] md:size-[min(120vw,84svh)]" />
    </div>
  );
}

/** Full-bleed interference light behind the hero; scrolling carries it from one pattern into the next. */
export function LightBackdrop({ mode = 3 }: { mode?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<InterferenceHandle | null>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const s = { m: mode };
        gsap.to(s, { m: mode + 1, ease: "none", onUpdate: () => field.current?.mode(s.m), scrollTrigger: { trigger: box.current!.parentElement, start: "top top", end: "bottom top", scrub: lag(0.6) } });
      });
      return () => mm.revert();
    },
    { scope: box },
  );
  return (
    <div ref={box} aria-hidden className="pointer-events-none absolute inset-0">
      <Interference mode={mode} handleRef={field} className="absolute inset-0 opacity-60" />
      <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--color-ink-deep),transparent_45%),radial-gradient(60%_60%_at_20%_80%,rgb(10_3_32/0.75),transparent)]" />
    </div>
  );
}
