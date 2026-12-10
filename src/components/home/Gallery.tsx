"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { ButtonLink } from "@/components/ui/Button";

/** Pinned photo wall: three columns drift against each other while the title holds the centre. */
export default function Gallery({ photos }: { photos: string[] }) {
  const root = useRef<HTMLElement>(null);
  const cols = [photos.filter((_, i) => i % 3 === 0), photos.filter((_, i) => i % 3 === 1), photos.filter((_, i) => i % 3 === 2)];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: "top top", end: "+=180%", scrub: 0.8, pin: true, anticipatePin: 1, refreshPriority: -1 },
        });
        tl.fromTo("[data-col='0']", { yPercent: 0 }, { yPercent: -50, ease: "none" }, 0)
          .fromTo("[data-col='1']", { yPercent: -36 }, { yPercent: 0, ease: "none" }, 0)
          .fromTo("[data-col='2']", { yPercent: -4 }, { yPercent: -58, ease: "none" }, 0)
          .fromTo("[data-gal-title]", { scale: 0.7, autoAlpha: 0, filter: "blur(16px)" }, { scale: 1, autoAlpha: 1, filter: "blur(0px)", ease: "power2.out", duration: 0.35 }, 0.05)
          .to("[data-gal-title]", { scale: 1.06, ease: "none", duration: 0.6 }, 0.4)
          .fromTo("[data-gal-img]", { scale: 1.25 }, { scale: 1, ease: "none" }, 0);
      });
      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-tile]").forEach((el, i) =>
          gsap.from(el, { y: 60, autoAlpha: 0, rotate: i % 2 ? 3 : -3, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } }),
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="gallery-title" className="relative overflow-hidden md:h-[100svh]">
      <div aria-hidden className="glow-mid pointer-events-none absolute inset-0" />
      <div className="relative grid grid-cols-2 gap-4 px-[var(--gutter)] py-24 md:absolute md:inset-0 md:grid-cols-3 md:gap-6 md:py-0">
        {cols.map((col, c) => (
          <div key={c} data-col={c} className={`flex flex-col gap-4 md:gap-6 ${c === 2 ? "max-md:hidden" : ""}`}>
            {col.map((src, i) => (
              <div key={src} data-tile className="card overflow-hidden p-1.5">
                <div className={`relative overflow-hidden rounded-[14px] ${(i + c) % 2 ? "aspect-[4/5]" : "aspect-[4/3]"}`}>
                  <Image data-gal-img src={src} alt="" fill sizes="(min-width:768px) 33vw, 50vw" className="object-cover transition-transform duration-700 ease-(--ease-out-expo) hover:scale-105" />
                  <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_50%,rgb(18_3_57/0.55))]" />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(60%_55%_at_50%_50%,rgb(0_0_0/0.78),transparent_80%)] md:block" />
      <div data-gal-title className="pointer-events-none relative px-[var(--gutter)] pb-24 text-center md:absolute md:inset-0 md:flex md:flex-col md:items-center md:justify-center md:pb-0">
        <p className="eyebrow mb-6">From the field</p>
        <h2 id="gallery-title" className="h-display mx-auto max-w-[13ch]">
          Six years of <span className="text-shimmer">lights on.</span>
        </h2>
        <div className="pointer-events-auto mt-10 flex justify-center">
          <ButtonLink href="/events">Browse the archive</ButtonLink>
        </div>
      </div>
    </section>
  );
}
