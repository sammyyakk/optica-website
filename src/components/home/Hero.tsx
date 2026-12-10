"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { SplitHeading } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-hero-in]", { autoAlpha: 0, y: 24, duration: 1.2, delay: 0.9, stagger: 0.1, ease: "expo.out" });
        gsap.to("[data-hero-out]", {
          yPercent: -18,
          autoAlpha: 0.0,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom 20%", scrub: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" data-snap className="relative flex min-h-[100svh] flex-col justify-end pb-14 pt-32 md:pb-20">
      <div aria-hidden className="glow-top pointer-events-none absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
      <div className="wrap" data-hero-out>
        <p data-hero-in className="eyebrow mb-8">BVP Optica · Bharati Vidyapeeth&apos;s College of Engineering, Delhi</p>
        <SplitHeading as="h1" trigger={false} delay={0.3} className="h-hero max-w-[9ch] md:max-w-[8.5ch]">
          We work with <span className="text-spectrum">light.</span>
        </SplitHeading>
        <div className="mt-10 flex flex-col gap-8 md:mt-14 md:flex-row md:items-end md:justify-between">
          <p data-hero-in className="lede">
            The student chapter for optics, photonics and everything tech at BVCOE. Webinars, lab visits, ideathons and a global network, since 2019.
          </p>
          <div data-hero-in className="flex flex-wrap gap-3">
            <ButtonLink href="/events">See events</ButtonLink>
            <ButtonLink href="/blog" variant="ghost">Read the blog</ButtonLink>
          </div>
        </div>
      </div>
      <div data-hero-in aria-hidden className="absolute bottom-6 right-[var(--gutter)] hidden items-center gap-3 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-fog md:flex">
        Scroll
        <span className="relative block h-10 w-px overflow-hidden bg-white/15">
          <span className="absolute inset-x-0 top-0 h-4 animate-[cue_2s_var(--ease-in-out-quart)_infinite] bg-violet motion-reduce:animate-none" />
        </span>
      </div>
    </section>
  );
}
