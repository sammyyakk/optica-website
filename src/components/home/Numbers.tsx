"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";

export type Stat = { value: number; label: string; suffix?: string };

export default function Numbers({ stats }: { stats: Stat[] }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-stat]", { y: 60, autoAlpha: 0, duration: 1.2, stagger: 0.12, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 75%", once: true } });
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const end = Number(el.dataset.count);
          const o = { v: 0 };
          gsap.to(o, {
            v: end,
            duration: 2.2,
            ease: "power3.out",
            onUpdate: () => (el.textContent = String(Math.round(o.v))),
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <section ref={root} className="relative z-10 flex min-h-[100svh] items-center bg-[linear-gradient(180deg,rgb(5_1_15/0)_0%,#0a0222_18%,#0a0222_100%)] py-24">
      <div aria-hidden className="glow-top pointer-events-none absolute inset-0 opacity-70" />
      <div className="wrap relative w-full">
        <dl className="grid gap-5 md:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} data-stat className="card card-lift flex flex-col justify-between gap-16 p-8 md:p-12">
              <dt className="eyebrow">{s.label}</dt>
              <dd className="h-hero tnum glow-text text-[clamp(4.5rem,2rem+9vw,10rem)]">
                <span className="text-spectrum">
                <span data-count={s.value}>{s.value}</span>
                {s.suffix}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
