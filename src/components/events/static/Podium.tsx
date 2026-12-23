"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP, lag } from "@/lib/motion/gsap";

export type Prize = { place: string; amount: string };

/**
 * Three plates stand on a lit shelf. Each rises as the shelf's light reaches it,
 * the first tallest. On phones they stack in finishing order.
 */
export default function Podium({ prizes, note = "+ Certificate" }: { prizes: Prize[]; note?: string }) {
  const root = useRef<HTMLDivElement>(null);
  // second, first, third reads as a podium from md up; DOM order stays 1st, 2nd, 3rd
  const order = ["md:order-2", "md:order-1", "md:order-3"];
  const rise = ["md:min-h-[24rem]", "md:min-h-[19rem]", "md:min-h-[15rem]"];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const plates = gsap.utils.toArray<HTMLElement>("[data-prize]");
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 78%", end: "bottom 62%", scrub: lag(0.7) } });
        tl.fromTo("[data-shelf]", { scaleX: 0 }, { scaleX: 1, ease: "power2.inOut", duration: 1 }, 0);
        // the light reaches second, first, third in that order
        [1, 0, 2].forEach((i, k) => {
          if (!plates[i]) return;
          tl.fromTo(plates[i], { yPercent: 38, autoAlpha: 0, rotateX: 18, transformPerspective: 1000 }, { yPercent: 0, autoAlpha: 1, rotateX: 0, ease: "power3.out", duration: 0.9 }, 0.15 + k * 0.22);
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <ol className="grid items-end gap-3 md:grid-cols-3 md:gap-4">
        {prizes.map((p, i) => (
          <li key={p.place} data-prize className={`plate lit flex flex-col justify-end p-6 md:p-9 ${order[i] || ""} ${rise[i] || ""}`}>
            <p className="d4 text-mist">{p.place} place</p>
            <p className="metal lit tnum mt-3 w-fit font-display text-[clamp(3rem,6.2vw,6.5rem)] leading-none font-semibold tracking-[-0.045em]">{p.amount}</p>
            <p className="mt-4 text-mist">{note}</p>
          </li>
        ))}
      </ol>
      <div aria-hidden className="mt-3 h-px origin-center bg-[linear-gradient(90deg,transparent,var(--color-violet),#fff,var(--color-pink),transparent)] shadow-[0_0_24px_2px_rgb(164_143_245/0.8)]" data-shelf />
    </div>
  );
}
