"use client";

import { useRef } from "react";
import { gsap, DESKTOP_MOTION, useGSAP, lag } from "@/lib/motion/gsap";
import { Pin, Tags, type Step } from "./Kit";

/**
 * The stages hang along one optical fibre. A pulse of light runs down it as you
 * scroll, lighting each stage as it passes: across the screen on desktop (a tall
 * track with a sticky window), down the left edge on phones.
 */
export default function StageFiber({ steps }: { steps: Step[] }) {
  const root = useRef<HTMLElement>(null);
  const n = steps.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const q = <T extends Element>(s: string) => gsap.utils.toArray<T>(s, root.current!);
      mm.add(DESKTOP_MOTION, () => {
        const cards = q<HTMLElement>("[data-card]");
        const nodes = q<HTMLElement>("[data-node]");
        const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: lag(0.6) } });
        tl.fromTo("[data-fill]", { scaleX: 0 }, { scaleX: 1, duration: 1, transformOrigin: "left center" }, 0)
          .fromTo("[data-head]", { left: "0%" }, { left: "100%", duration: 1 }, 0);
        cards.forEach((c, i) => {
          const at = i / n + 0.02;
          tl.fromTo(c, { opacity: 0.18, y: 44 }, { opacity: 1, y: 0, duration: 0.16, ease: "power2.out" }, at)
            .fromTo(nodes[i], { scale: 0.35, backgroundColor: "#6f56d6" }, { scale: 1, backgroundColor: "#ffffff", duration: 0.05, ease: "power2.out" }, at)
            .fromTo(c.querySelector("[data-flash]"), { opacity: 0 }, { opacity: 1, duration: 0.05 }, at)
            .to(c.querySelector("[data-flash]"), { opacity: 0, duration: 0.2 }, at + 0.05);
        });
        tl.to({}, { duration: 0.25 });
      });
      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo("[data-rail]", { scaleY: 0 }, { scaleY: 1, ease: "none", transformOrigin: "top", scrollTrigger: { trigger: "[data-steps]", start: "top 70%", end: "bottom 60%", scrub: lag(0.5) } });
        q<HTMLElement>("[data-card]").forEach((c, i) => {
          const node = q<HTMLElement>("[data-node]")[i];
          gsap.fromTo(c, { clipPath: "inset(0 0 100% 0)", y: 36 }, { clipPath: "inset(0 0 0% 0)", y: 0, ease: "none", scrollTrigger: { trigger: c, start: "top 92%", end: "top 58%", scrub: lag(0.6) } });
          gsap.fromTo(node, { scale: 0.35, backgroundColor: "#6f56d6" }, { scale: 1, backgroundColor: "#ffffff", duration: 0.7, scrollTrigger: { trigger: c, start: "top 70%", toggleActions: "play none none reverse" } });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section data-cursor="wave" ref={root} aria-label="Stages" className="relative md:motion-safe:h-[330svh]">
      <div className="md:sticky md:top-0 md:flex md:h-svh md:items-center">
        <div className="wrap w-full">
          <div className="relative">
            <div aria-hidden className="absolute top-3 right-0 left-0 hidden h-px bg-line md:block">
              <span data-fill className="absolute inset-0 bg-[linear-gradient(90deg,var(--color-violet-deep),var(--color-violet),#fff)] shadow-[0_0_16px_rgb(164_143_245/0.9)]" />
              <span data-head className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#fff,rgb(255_143_184/0.9)_35%,transparent_70%)] shadow-[0_0_40px_10px_rgb(164_143_245/0.75)]" />
            </div>
            <span aria-hidden className="absolute top-2 bottom-2 left-[0.7rem] w-px bg-line md:hidden">
              <span data-rail className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--color-violet),#fff,var(--color-pink))] shadow-[0_0_14px_rgb(164_143_245/0.9)]" />
            </span>
            <ol data-steps className="grid gap-6 pl-10 md:grid-cols-4 md:gap-4 md:pl-0 md:pt-12">
              {steps.map((s) => (
                <li key={s.label} data-card className="relative">
                  <span data-node aria-hidden className="absolute top-3 -left-[2.45rem] size-3.5 -translate-y-1/2 rotate-45 bg-white shadow-[0_0_18px_4px_rgb(164_143_245/0.9)] md:-top-[1.45rem] md:left-5 md:size-4" />
                  <div className="plate lit relative h-full p-5 md:p-6">
                    <span data-flash aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 shadow-[0_0_60px_-4px_rgb(164_143_245/0.9)]" />
                    <p className="metal lit d4 tnum w-fit">{s.date}</p>
                    {s.time ? <p className="tnum mt-1.5 text-sm text-mist">{s.time}</p> : null}
                    <h3 className="mt-5 font-display text-[clamp(1.4rem,1.8vw,2rem)] leading-[1.1] font-semibold tracking-[-0.02em]">{s.label}</h3>
                    <p className="mt-3 text-mist">{s.description}</p>
                    {s.venue ? (
                      <p className="mt-4 flex items-start gap-2.5 text-fog">
                        <Pin className="mt-2" />
                        {s.venue}
                      </p>
                    ) : null}
                    {s.tags ? <Tags items={s.tags} /> : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
