"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION, useGSAP, lag } from "@/lib/motion/gsap";
import { Type } from "@/components/kit/Type";
import { Enter } from "@/components/kit/Enter";

/** The portrait resolves out of vertical slats, like an image coming through a lenticular lens. */
const SLATS = 14;

export default function Advisor() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-portrait]", start: "top 88%", end: "top 12%", scrub: lag(0.6) } });
        tl.fromTo("[data-slat]", { scaleX: 0.04 }, { scaleX: 1.02, ease: "power2.inOut", stagger: 0.03 }, 0).fromTo("[data-slat] > div", { xPercent: (i) => (i % 2 ? 6 : -6) }, { xPercent: 0, ease: "power2.out", stagger: 0.03 }, 0)
          // the whole photograph settles over the slats, so no seam is left
          .fromTo("[data-whole]", { opacity: 0 }, { opacity: 1, duration: 0.15, ease: "none" });
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <section ref={root} className="relative overflow-hidden py-[9vh] md:py-[18vh]">
      <div className="wrap grid gap-14 md:grid-cols-12 md:items-end">
        <div data-portrait role="img" aria-label="Dr. Yugnanda Puri, faculty advisor of BVP Optica" className="relative aspect-[4/5] overflow-hidden rounded-[24px] md:col-span-5 md:rounded-[30px]">
          {Array.from({ length: SLATS }, (_, i) => (
            <div key={i} data-slat className="!absolute inset-y-0 overflow-hidden" style={{ left: `${(i / SLATS) * 100}%`, width: `${100 / SLATS}%` }}>
              <div className="absolute inset-y-0" style={{ width: `${SLATS * 100}%`, left: `${-i * 100}%` }}>
                <Image src="/team/yugnanda-puri.jpg" alt="" fill sizes="(min-width: 768px) 40vw, 92vw" className="object-cover" />
              </div>
            </div>
          ))}
          <div data-whole className="absolute inset-0">
            <Image src="/team/yugnanda-puri.jpg" alt="" fill sizes="(min-width: 768px) 40vw, 92vw" className="object-cover" />
          </div>
        </div>
        <div className="plate lit p-7 md:col-span-7 md:p-[3.4vw]">
          <Type lines={["Dr. Yugnanda", "Puri"]} className="d2" share={0.5} />
          <Enter>
            <p className="lede mt-6">Founder and faculty advisor. Dean of R&amp;D, associate professor, Ph.D. in Optical Communication.</p>
            <blockquote className="d3 mt-14 max-w-[24ch]">
              “Empowering students to explore the fascinating world of optics and photonics through innovation and collaboration.”
            </blockquote>
          </Enter>
        </div>
      </div>
    </section>
  );
}
