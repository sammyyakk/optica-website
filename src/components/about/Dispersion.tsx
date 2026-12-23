"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP, lag } from "@/lib/motion/gsap";
import { whenRevealed } from "@/components/transition/state";
import Gem, { type GemHandle } from "@/components/optics/Gem";
import { Type } from "@/components/kit/Type";
import { Enter } from "@/components/kit/Enter";

const TOPICS = ["AI", "ML", "MLOps", "Cybersecurity", "Robotics", "Blockchain", "Cloud", "AR/VR", "IoT", "Optics"];
const HUES = ["#ff8fb8", "#f5569a", "#E91E63", "#c93bb4", "#a24de0", "#8f66f2", "#A48FF5", "#b9a9fa", "#d9d0ff", "#ffffff"];

/** One beam goes into the prism and comes out as ten subjects. */
export default function Dispersion() {
  const root = useRef<HTMLElement>(null);
  const gem = useRef<GemHandle | null>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const wide = innerWidth >= 768;
        const spread = wide ? 30 : 37;
        const early = wide ? 0 : 0.16;
        const rays = gsap.utils.toArray<HTMLElement>("[data-ray]");
        const angle = (i: number) => (i / (rays.length - 1) - 0.5) * 2 * spread;
        const cancel = whenRevealed(() => gsap.fromTo("[data-beam]", { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.out", delay: 0.4 }));
        gsap.set(rays, { rotate: 0 });
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: lag(0.6), onUpdate: (t) => gem.current?.turn(t.progress * 1.5 - 0.2, t.progress * 0.5) } })
          .to("[data-title]", { yPercent: -60, autoAlpha: 0, duration: 0.24, ease: "power2.in" }, 0)
          .fromTo("[data-stone]", { x: () => (wide ? innerWidth * 0.36 : innerWidth * 0.3), y: () => (wide ? 0 : -innerHeight * 0.2), scale: wide ? 1.35 : 1.25 }, { x: 0, y: 0, scale: 1, duration: 0.34, ease: "power2.inOut" }, 0)
          .fromTo("[data-line]", { scaleX: 0 }, { scaleX: 1, duration: 0.24, stagger: 0.012, ease: "power2.out" }, 0.28 - early)
          .to(rays, { rotate: angle, duration: 0.36, ease: "power2.inOut" }, 0.32 - early)
          .fromTo("[data-word]", { x: -120, opacity: 0 }, { x: 0, opacity: 1, duration: 0.22, stagger: 0.022, ease: "power2.out" }, 0.4 - early)
          .to({}, { duration: 0.1 });
        return cancel;
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <section data-cursor="prism" ref={root} className="relative motion-safe:h-[230svh] md:motion-safe:h-[340svh]">
      <div className="overflow-hidden motion-safe:sticky motion-safe:top-0 motion-safe:h-lvh motion-reduce:py-32">
        <div className="absolute left-[15%] top-1/2 motion-reduce:hidden md:left-[24%]">
          {TOPICS.map((t, i) => (
            <div key={t} data-ray className="absolute left-0 top-0 h-0 w-[82vw] origin-left">
              <div data-line className="absolute inset-x-0 -top-px h-[2px] origin-left md:h-[3px]" style={{ background: `linear-gradient(90deg, #fff, ${HUES[i]} 14%, ${HUES[i]} 60%, transparent)`, boxShadow: `0 0 18px ${HUES[i]}` }} />
              <span data-word className="absolute bottom-1 right-[6%] font-display text-[clamp(1.05rem,2.7vw,3rem)] font-semibold leading-none tracking-[-0.02em] md:right-[26%]" style={{ color: HUES[i] }}>{t}</span>
            </div>
          ))}
          <div data-stone className="absolute left-0 top-0">
            <div data-beam className="absolute right-0 top-0 h-[3px] w-[110vw] origin-left bg-[linear-gradient(90deg,transparent,#A48FF5_30%,#fff)] shadow-[0_0_26px_4px_rgb(201_188_250/0.6)]" />
            <Gem cuts={["prism"]} handleRef={gem} tilt={0.18} className="absolute left-0 top-0 size-[min(74vw,46svh)] -translate-x-1/2 -translate-y-1/2 md:size-[min(44vw,78svh)]" />
          </div>
        </div>
        <div data-title className="wrap relative flex h-full flex-col justify-end pb-[calc(3.5rem+var(--bar))] md:justify-center md:pb-0">
          <Type as="h1" now lines={["About", "BVP Optica"]} className="d1" share={0.62} />
          <Enter now delay={0.5}>
            <p className="lede mt-6">From AI and cybersecurity to robotics and optics, through education, innovation and global collaboration.</p>
          </Enter>
        </div>
        <ul className="wrap mt-12 hidden flex-wrap gap-x-8 gap-y-2 motion-reduce:flex">{TOPICS.map((t) => <li key={t} className="d3">{t}</li>)}</ul>
      </div>
    </section>
  );
}
