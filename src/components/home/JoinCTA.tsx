"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { Magnetic } from "@/components/ui/Magnetic";

const JOIN = "https://www.optica.org/get_involved/students/";

/** Closing call: the headline fills with light as you scroll, then a magnetic orb invites the click. */
export default function JoinCTA() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo("[data-fill]", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", ease: "none", scrollTrigger: { trigger: root.current, start: "top 75%", end: "center 45%", scrub: 0.6 } });
        gsap.from("[data-orb]", { scale: 0.2, rotate: -90, autoAlpha: 0, duration: 1.4, ease: "back.out(1.4)", scrollTrigger: { trigger: "[data-orb]", start: "top 90%", once: true } });
        gsap.to("[data-ring]", { rotate: 360, duration: 14, ease: "none", repeat: -1 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <section ref={root} id="join" aria-labelledby="join-title" className="relative overflow-hidden py-32 md:py-48">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[70vh] w-[90vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(111_76_255/0.35),rgb(233_30_99/0.12),transparent)] blur-3xl" />
      <div className="wrap relative flex flex-col items-center text-center">
        <p className="eyebrow mb-8">Membership is open</p>
        <h2 id="join-title" className="relative font-display text-[clamp(3.5rem,1rem+11vw,13rem)] font-bold leading-[0.86] tracking-[-0.045em]">
          <span className="text-outline block">Step into</span>
          <span className="text-outline block">the light.</span>
          <span data-fill aria-hidden className="absolute inset-0 [clip-path:inset(0_0_0_0)]">
            <span className="text-shimmer block">Step into</span>
            <span className="text-shimmer block">the light.</span>
          </span>
        </h2>
        <div className="mt-16">
          <Magnetic strength={0.45}>
            <a
              data-orb
              href={JOIN}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative grid size-44 place-items-center rounded-full text-center font-display text-lg font-semibold leading-tight text-void md:size-52"
            >
              <span data-ring aria-hidden className="absolute -inset-3 rounded-full bg-[conic-gradient(from_0deg,#A48FF5,#E91E63,#6f56d6,#c9bcfa,#A48FF5)] opacity-80 blur-md transition-opacity duration-500 group-hover:opacity-100" />
              <span aria-hidden className="absolute inset-0 rounded-full bg-[linear-gradient(140deg,#c9bcfa,#A48FF5_50%,#ff6fa3)] shadow-[inset_0_2px_0_rgb(255_255_255/0.5)] transition-transform duration-500 ease-(--ease-out-expo) group-hover:scale-105 group-active:scale-95" />
              <span className="relative">
                Become
                <br />a member
              </span>
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
