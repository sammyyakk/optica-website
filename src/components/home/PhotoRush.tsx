"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION, useGSAP, lag } from "@/lib/motion/gsap";
import Gem, { type GemHandle } from "@/components/optics/Gem";
import { Type } from "@/components/kit/Type";

const SPOTS = [[-31, -20], [30, 17], [-27, 24], [33, -24], [-38, 3], [25, 28], [-24, -29], [38, 1]];
const STEP = 640;

/** A corridor of photographs; scrolling walks through it. */
export default function PhotoRush({ photos, count }: { photos: string[]; count: number }) {
  const root = useRef<HTMLElement>(null);
  const gem = useRef<GemHandle | null>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const els = gsap.utils.toArray<HTMLElement>("[data-photo]");
        const s = { z: 600 };
        const place = () => {
          gem.current?.turn(s.z / 900);
          gem.current?.cut(s.z / (els.length * STEP));
          els.forEach((el, i) => {
            const z = -(i + 1) * STEP + s.z;
            const on = z > -3400 && z < 840;
            el.style.visibility = on ? "visible" : "hidden";
            if (!on) return;
            const [x, y] = SPOTS[i % SPOTS.length];
            el.style.opacity = String(Math.min(gsap.utils.clamp(0, 1, (z + 3400) / 2000), gsap.utils.clamp(0, 1, (840 - z) / 260)));
            el.style.transform = `translate(-50%,-50%) translate3d(${x}vw,${y}vh,${z}px) rotateY(${x > 0 ? -16 : 16}deg)`;
          });
        };
        place();
        gsap.to(s, { z: els.length * STEP + 300, ease: "none", onUpdate: place, scrollTrigger: { trigger: root.current, start: "top 60%", end: "bottom bottom", scrub: lag(0.6) } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <section data-cursor="focus" ref={root} className="relative motion-safe:h-[260svh] motion-safe:[content-visibility:auto] md:motion-safe:h-[460svh]">
      <div className="sticky top-0 flex h-lvh items-center justify-center overflow-hidden motion-reduce:static motion-reduce:h-auto motion-reduce:flex-col motion-reduce:gap-10 motion-reduce:py-24">
        <Gem cuts={["crystal", "brilliant"]} handleRef={gem} className="absolute left-1/2 top-1/2 size-[min(96vw,78svh)] -translate-x-1/2 -translate-y-1/2 opacity-80 motion-reduce:hidden" />
        <div className="motion-safe:absolute motion-safe:inset-0 motion-safe:[perspective:900px] motion-reduce:order-2 motion-reduce:grid motion-reduce:grid-cols-3 motion-reduce:gap-3 motion-reduce:px-5">
          {photos.map((src, i) => (
            <div key={src} data-photo className={`relative overflow-hidden rounded-[1.75rem] bg-ink motion-safe:invisible motion-safe:!absolute motion-safe:left-1/2 motion-safe:top-1/2 motion-safe:w-[min(70vw,34rem)] ${i % 3 === 1 ? "aspect-[4/5]" : "aspect-[3/2]"}`}>
              <Image src={src} alt="" fill sizes="(max-width: 768px) 70vw, 544px" className="object-cover" />
            </div>
          ))}
        </div>
        <Type lines={[`${count} events`, "since 2019"]} className="d1 relative text-center" />
      </div>
    </section>
  );
}
