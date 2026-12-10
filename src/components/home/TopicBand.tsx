"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";

const ROW_A = ["Optics", "Photonics", "AI", "Machine learning", "Quantum", "Lasers"];
const ROW_B = ["Robotics", "Cybersecurity", "Cloud", "AR / VR", "IoT", "Blockchain"];

function Row({ items, outline }: { items: string[]; outline?: boolean }) {
  const seq = [...items, ...items];
  return (
    <div data-row className="flex w-max items-center gap-10 pr-10 will-change-transform">
      {[0, 1].map((k) => (
        <div key={k} aria-hidden={k === 1} className="flex shrink-0 items-center gap-10">
          {seq.map((t, i) => (
            <span key={`${k}-${i}`} className="flex items-center gap-10">
              <span className={`font-display text-[clamp(3rem,2rem+5vw,7.5rem)] font-bold leading-none tracking-[-0.035em] ${outline ? "text-outline" : i % 3 === 1 ? "text-spectrum glow-text" : "text-paper"}`}>
                {t}
              </span>
              <span aria-hidden className="size-4 rotate-45 rounded-[3px] bg-[linear-gradient(135deg,#A48FF5,#E91E63)] shadow-[0_0_18px_#A48FF5]" />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Two counter-running word bands whose speed and skew follow scroll velocity. */
export default function TopicBand() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const rows = gsap.utils.toArray<HTMLElement>("[data-row]");
        const loops = rows.map((r, i) =>
          gsap.fromTo(r, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 38, ease: "none", repeat: -1 }),
        );
        const skewTo = gsap.quickTo(rows, "skewX", { duration: 0.5, ease: "power3" });
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const v = self.getVelocity();
            const boost = 1 + Math.min(Math.abs(v) / 250, 8);
            loops.forEach((l) => gsap.to(l, { timeScale: boost * (v < 0 ? -1 : 1), duration: 0.2, overwrite: true }));
            skewTo(gsap.utils.clamp(-12, 12, v / -180));
            gsap.delayedCall(0.25, () => {
              loops.forEach((l) => gsap.to(l, { timeScale: v < 0 ? -1 : 1, duration: 1.2, overwrite: true }));
              skewTo(0);
            });
          },
        });
        // tilt the whole band in as it enters
        gsap.fromTo(root.current!.querySelector("[data-tilt]"), { rotate: -6, scale: 1.08 }, { rotate: -3, scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
        return () => st.kill();
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <section ref={root} aria-label="Topics we cover" className="relative overflow-hidden py-24 md:py-36">
      <div aria-hidden className="glow-mid pointer-events-none absolute inset-0" />
      <div data-tilt className="-mx-[5vw] flex -rotate-3 flex-col gap-6 border-y border-violet/20 bg-[linear-gradient(90deg,rgb(18_3_57/0.6),rgb(111_76_255/0.18),rgb(18_3_57/0.6))] py-8 shadow-[0_0_80px_-20px_rgb(164_143_245/0.6)] backdrop-blur-sm">
        <Row items={ROW_A} />
        <Row items={ROW_B} outline />
      </div>
    </section>
  );
}
