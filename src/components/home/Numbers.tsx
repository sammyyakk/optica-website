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
    <section ref={root} className="relative z-10 bg-ink py-28 md:py-40">
      <div className="wrap">
        <dl className="grid gap-px overflow-hidden rounded-[var(--radius-card)] bg-white/10 md:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col justify-between gap-16 bg-ink p-8 md:p-12">
              <dt className="eyebrow">{s.label}</dt>
              <dd className="h-hero tnum text-[clamp(4.5rem,2rem+9vw,10rem)]">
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
