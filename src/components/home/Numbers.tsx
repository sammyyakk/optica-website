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
    <section ref={root} data-snap className="surface-ink relative z-10 flex min-h-[100svh] items-center py-24">
      <div aria-hidden className="glow-top pointer-events-none absolute inset-0 opacity-70" />
      <div className="wrap relative w-full">
        <dl className="grid gap-px overflow-hidden rounded-[var(--radius-card)] bg-white/10 md:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col justify-between gap-16 bg-ink/90 p-8 md:p-12">
              <dt className="eyebrow">{s.label}</dt>
              <dd className="h-hero tnum text-[clamp(4.5rem,2rem+9vw,10rem)] text-spectrum">
                <span data-count={s.value}>{s.value}</span>
                {s.suffix}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
