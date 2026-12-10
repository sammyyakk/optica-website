"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/motion/gsap";
import { ButtonLink } from "@/components/ui/Button";
import { Magnetic } from "@/components/ui/Magnetic";

const CHIPS = [
  { t: "Optica student chapter", cls: "left-[58%] top-[22%]", d: 1.2 },
  { t: "Since 2019", cls: "left-[78%] top-[38%]", d: 0.8 },
  { t: "BVCOE · New Delhi", cls: "left-[63%] top-[64%]", d: 1.5 },
];

export default function Hero({ eventCount }: { eventCount: number }) {
  const root = useRef<HTMLElement>(null);
  const h1 = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let split: SplitText | undefined;
        const tl = gsap.timeline({ delay: 0.25 });
        document.fonts.ready.then(() => {
          if (!h1.current) return;
          split = SplitText.create(h1.current, { type: "chars,words", aria: "auto", ignore: "[data-glow-word]" });
          gsap.set(h1.current, { visibility: "visible", perspective: 900 });
          tl.from(split.chars, {
            yPercent: 120,
            rotateX: -95,
            z: -120,
            filter: "blur(14px)",
            autoAlpha: 0,
            duration: 1.4,
            stagger: 0.035,
            ease: "expo.out",
            transformOrigin: "50% 100% -40px",
          })
            .from("[data-glow-word]", { autoAlpha: 0, scale: 1.6, filter: "blur(30px)", duration: 1.6, ease: "expo.out", clearProps: "filter" }, "-=1.1")
            .from("[data-hero-in]", { autoAlpha: 0, y: 30, filter: "blur(8px)", duration: 1.1, stagger: 0.1, ease: "expo.out" }, "-=0.9")
            .from("[data-chip]", { autoAlpha: 0, scale: 0.6, y: 40, duration: 1.2, stagger: 0.12, ease: "back.out(1.6)" }, "-=0.9");
        });

        // idle float on chips
        gsap.utils.toArray<HTMLElement>("[data-chip-float]").forEach((el, i) => {
          gsap.to(el, { y: "+=14", x: i % 2 ? "-=8" : "+=8", duration: 3 + i * 0.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
        });

        // scroll out: headline drifts up, scales and blurs; chips fly off at different speeds
        const out = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 } });
        out.to("[data-hero-copy]", { yPercent: -30, scale: 0.92, filter: "blur(6px)", autoAlpha: 0, ease: "none" }, 0);
        gsap.utils.toArray<HTMLElement>("[data-chip]").forEach((el, i) => {
          out.to(el, { y: -220 - i * 140, x: (i % 2 ? 1 : -1) * 80, rotate: (i % 2 ? 1 : -1) * 12, autoAlpha: 0, ease: "none" }, 0);
        });
        return () => split?.revert();
      });

      // chips follow the pointer a little
      mm.add("(hover: hover) and (prefers-reduced-motion: no-preference)", () => {
        const chips = gsap.utils.toArray<HTMLElement>("[data-chip-float]");
        const tos = chips.map((c) => ({ x: gsap.quickTo(c, "xPercent", { duration: 1.2, ease: "power3" }), y: gsap.quickTo(c, "yPercent", { duration: 1.2, ease: "power3" }) }));
        const move = (e: PointerEvent) => {
          const nx = e.clientX / innerWidth - 0.5;
          const ny = e.clientY / innerHeight - 0.5;
          tos.forEach((t, i) => {
            t.x(nx * (20 + i * 15));
            t.y(ny * (40 + i * 20));
          });
        };
        window.addEventListener("pointermove", move, { passive: true });
        return () => window.removeEventListener("pointermove", move);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden pb-14 pt-32 md:pb-20">
      <div aria-hidden className="glow-top pointer-events-none absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />

      {CHIPS.map((c) => (
        <div key={c.t} data-chip aria-hidden className={`absolute hidden lg:block ${c.cls}`}>
          <div data-chip-float className="chip-glass">
            <span className="dot" />
            {c.t}
          </div>
        </div>
      ))}
      <div data-chip aria-hidden className="absolute left-[80%] top-[70%] hidden lg:block">
        <div data-chip-float className="chip-glass">
          <span className="dot" />
          {eventCount}+ events hosted
        </div>
      </div>

      <div className="wrap relative" data-hero-copy>
        <p data-hero-in className="eyebrow mb-8">BVP Optica · Bharati Vidyapeeth&apos;s College of Engineering, Delhi</p>
        <h1 ref={h1} data-split className="h-hero max-w-[9ch] [transform-style:preserve-3d] md:max-w-[8.5ch]">
          We work with <span data-glow-word className="text-shimmer inline-block">light.</span>
        </h1>
        <div className="mt-10 flex flex-col gap-8 md:mt-14 md:flex-row md:items-end md:justify-between">
          <p data-hero-in className="lede">
            The student chapter for optics, photonics and everything tech at BVCOE. Webinars, lab visits, ideathons and a global network, since 2019.
          </p>
          <div data-hero-in className="flex flex-wrap gap-3">
            <Magnetic>
              <ButtonLink href="/events">See events</ButtonLink>
            </Magnetic>
            <Magnetic>
              <ButtonLink href="/blog" variant="ghost">Read the blog</ButtonLink>
            </Magnetic>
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
