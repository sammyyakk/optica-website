"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { ButtonLink } from "@/components/ui/Button";

export type RailEvent = { slug: string; title: string; date: string; category: string; location: string; cover: string; upcoming: boolean };

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

export default function EventsRail({ events }: { events: RailEvent[] }) {
  const root = useRef<HTMLElement>(null);
  const preview = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-rows] > li", { y: 40, autoAlpha: 0, duration: 1, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: "[data-rows]", start: "top 85%", once: true } });
      });
      mm.add("(hover: hover) and (min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const xTo = gsap.quickTo(preview.current, "x", { duration: 0.6, ease: "power3" });
        const yTo = gsap.quickTo(preview.current, "y", { duration: 0.6, ease: "power3" });
        const move = (e: MouseEvent) => {
          xTo(e.clientX + 28);
          yTo(e.clientY - 120);
        };
        const rows = root.current!.querySelectorAll<HTMLElement>("[data-row]");
        const enter = (i: number) => () => {
          if (!events[i]?.cover) {
            gsap.to(preview.current, { autoAlpha: 0, scale: 0.9, duration: 0.3 });
            return;
          }
          preview.current!.querySelectorAll<HTMLElement>("[data-img]").forEach((el) => (el.style.opacity = el.dataset.img === String(i) ? "1" : "0"));
          gsap.to(preview.current, { autoAlpha: 1, scale: 1, duration: 0.4 });
        };
        const leave = () => gsap.to(preview.current, { autoAlpha: 0, scale: 0.9, duration: 0.3 });
        const ens = Array.from(rows).map((r, i) => {
          const f = enter(i);
          r.addEventListener("mouseenter", f);
          r.addEventListener("mouseleave", leave);
          return f;
        });
        window.addEventListener("mousemove", move);
        gsap.set(preview.current, { autoAlpha: 0, scale: 0.9 });
        return () => {
          window.removeEventListener("mousemove", move);
          rows.forEach((r, i) => {
            r.removeEventListener("mouseenter", ens[i]);
            r.removeEventListener("mouseleave", leave);
          });
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [events] },
  );

  return (
    <section ref={root} className="relative z-10 bg-[linear-gradient(180deg,#0a0222_0%,#05010f_55%,#0a0222_100%)] py-28 md:py-40">
      <div className="wrap">
        <div className="mb-16 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow mb-5">Events</p>
            <h2 className="h-display">On the <span className="text-spectrum">calendar.</span></h2>
          </div>
          <ButtonLink href="/events" variant="line">All events</ButtonLink>
        </div>
        <ul data-rows className="border-t border-white/10">
          {events.map((e) => (
            <li key={e.slug} className="border-b border-white/10">
              <Link
                data-row
                href={`/events/${e.slug}`}
                className="group relative grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-2 overflow-hidden py-8 md:grid-cols-[10rem_1fr_14rem_auto] md:px-4"
              >
                <span aria-hidden className="pointer-events-none absolute inset-0 -z-0 origin-left scale-x-0 bg-[linear-gradient(90deg,rgb(164_143_245/0.18),rgb(233_30_99/0.08)_60%,transparent)] transition-transform duration-700 ease-(--ease-out-expo) group-hover:scale-x-100" />
                <span className="relative font-mono text-xs uppercase tracking-widest text-violet tnum max-md:order-2">{fmt(e.date)}</span>
                <span className="relative font-display text-[clamp(1.5rem,1rem+1.8vw,2.75rem)] font-semibold leading-none tracking-tight transition-transform duration-500 ease-(--ease-out-expo) group-hover:translate-x-3 group-hover:text-violet-soft max-md:order-1 max-md:col-span-2">
                  {e.title}
                </span>
                <span className="hidden font-mono text-xs uppercase tracking-widest text-fog md:block">{e.upcoming ? "Upcoming" : e.category}</span>
                <span aria-hidden className="hidden text-violet transition-transform duration-500 ease-(--ease-out-expo) group-hover:translate-x-1 md:block">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div ref={preview} aria-hidden className="pointer-events-none invisible fixed left-0 top-0 z-40 hidden h-56 w-80 overflow-hidden rounded-2xl border border-violet/40 shadow-[0_30px_80px_-20px_rgb(164_143_245/0.7)] md:block">
        {events.map((e, i) =>
          e.cover ? (
            <Image data-img={i} key={e.slug} src={e.cover} alt="" fill sizes="320px" className="object-cover opacity-0 transition-opacity duration-300" />
          ) : null,
        )}
      </div>
    </section>
  );
}
