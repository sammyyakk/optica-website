"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";

/** Gallery moment: pinned and scrubbed sideways from md up, a plain stack on phones. One per page. */
export default function EventGallery({ images, title }: { images: string[]; title: string }) {
  const root = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const vp = viewport.current!;
        const tr = track.current!;
        const dist = () => Math.max(0, tr.scrollWidth - vp.clientWidth);
        if (dist() <= 0) return;
        vp.style.overflowX = "hidden";
        gsap.to(tr, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: { trigger: root.current, pin: true, scrub: 0.6, start: "top top", end: () => `+=${dist()}`, invalidateOnRefresh: true },
        });
        return () => {
          vp.style.overflowX = "";
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [images.length] },
  );

  return (
    <section ref={root} aria-label="Gallery" className="surface-ink py-20 md:flex md:min-h-svh md:flex-col md:justify-center md:py-12">
      <div className="wrap mb-10 flex items-end justify-between gap-6">
        <div>
          <p className="eyebrow mb-4">Gallery</p>
          <h2 className="h-title">From the day.</h2>
        </div>
        <p className="hidden font-mono text-xs uppercase tracking-widest text-fog tnum md:block">{images.length} photos</p>
      </div>
      <div ref={viewport} tabIndex={0} aria-label={`${title} photo gallery`} className="hide-scrollbar md:overflow-x-auto">
        <div ref={track} className="wrap flex flex-col gap-4 md:w-max md:max-w-none md:flex-row md:gap-6 md:!px-[var(--gutter)]">
          {images.map((src, i) => (
            <div key={src} className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-ink md:h-[58svh] md:w-auto md:shrink-0">
              <Image src={src} alt={`${title}, photo ${i + 1}`} fill sizes="(min-width:768px) 78svh, 100vw" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
