"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";

const BENEFITS = [
  { t: "Scholarships & grants", d: "Travel grants for international conferences and scholarship opportunities." },
  { t: "Expert webinars", d: "Sessions led by global experts in AI, ML, MLOps, cybersecurity, robotics, blockchain, cloud, AR/VR, IoT and optics." },
  { t: "Research access", d: "Exclusive access to cutting-edge journals and monthly research magazines." },
  { t: "Lab visits", d: "Hands-on experience through organised laboratory visits and tours." },
  { t: "Competitions", d: "Quizzes, photography competitions and ideathons." },
  { t: "Community", d: "Close-knit interactions and collaborative learning." },
];

/** Pinned section: vertical scroll drives the track sideways. */
export default function Benefits() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const t = track.current!;
        const dist = () => t.scrollWidth - window.innerWidth + 2 * parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--gutter") || "0");
        gsap.to(t, {
          x: () => -Math.max(0, t.scrollWidth - (root.current!.clientWidth)),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            pin: true,
            scrub: 0.8,
            start: "top top",
            end: () => "+=" + Math.max(600, t.scrollWidth - root.current!.clientWidth) * 1.1,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
            },
          },
        });
        void dist;
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="benefits" data-snap className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden py-24 max-md:overflow-visible">
      <div className="wrap mb-12 md:mb-16">
        <p className="eyebrow mb-5">Life as a member</p>
        <h2 className="h-display max-w-[14ch]">Six reasons to show up.</h2>
      </div>
      <div
        ref={track}
        className="flex gap-5 px-[var(--gutter)] will-change-transform max-md:flex-col md:w-max"
      >
        {BENEFITS.map((b, i) => (
          <article
            key={b.t}
            className="group relative flex w-full flex-col justify-between rounded-[var(--radius-card)] border border-white/10 bg-ink/70 p-8 backdrop-blur-md transition-[transform,border-color,background-color] duration-500 ease-(--ease-out-expo) hover:-translate-y-1 hover:border-violet/50 hover:bg-ink md:h-[22rem] md:w-[26rem] md:shrink-0"
          >
            <span className="font-mono text-xs tracking-[0.2em] text-violet">0{i + 1} / 06</span>
            <div>
              <h3 className="font-display text-3xl font-semibold leading-none tracking-tight">{b.t}</h3>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-mist">{b.d}</p>
            </div>
          </article>
        ))}
      </div>
      <div aria-hidden className="wrap mt-12 hidden md:block">
        <div className="h-px w-full bg-white/10">
          <span ref={bar} className="block h-px origin-left scale-x-0 bg-violet" />
        </div>
      </div>
    </section>
  );
}
