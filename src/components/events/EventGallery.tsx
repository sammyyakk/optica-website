"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { gsap, DESKTOP_MOTION, ScrollTrigger, useGSAP, lag } from "@/lib/motion/gsap";
import { Type } from "@/components/kit/Type";
import Lightbox from "./Lightbox";
import { step } from "@/lib/sound";

/**
 * Photos run past on a film strip as the page scrolls (a tall parent with a sticky
 * window, no pin). On phones they stagger down the page, each one drawing open.
 * Every photo opens in the lightbox.
 */
export default function EventGallery({ images, title }: { images: string[]; title: string }) {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [from, setFrom] = useState<DOMRect | null>(null);

  const show = (i: number, el: HTMLElement) => {
    setFrom(el.getBoundingClientRect());
    setOpen(i);
  };
  const close = useCallback(() => setOpen(null), []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const r = root.current!;
      mm.add(DESKTOP_MOTION, () => {
        const strip = r.querySelector<HTMLElement>("[data-strip]")!;
        const win = r.querySelector<HTMLElement>("[data-window]")!;
        const dist = () => Math.max(0, strip.scrollWidth - win.clientWidth);
        const size = () => (r.style.height = dist() > 0 ? `${innerHeight + dist()}px` : "");
        win.style.overflowX = "hidden";
        size();
        ScrollTrigger.addEventListener("refreshInit", size);
        let off = () => {};
        if (dist() > 0) {
          // a pass of air as each photo reaches the middle of the window
          const mids = gsap.utils.toArray<HTMLElement>("[data-photo]", strip).map((p) => p.offsetLeft + p.offsetWidth / 2);
          let front = -1;
          const click = () => {
            const mid = win.clientWidth / 2 - Number(gsap.getProperty(strip, "x"));
            const n = mids.filter((m) => m < mid).length;
            if (n === front) return;
            if (front >= 0) step(n, r);
            front = n;
          };
          const tw = gsap.to(strip, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: r, start: "top top", end: "bottom bottom", scrub: lag(0.5), invalidateOnRefresh: true }, onUpdate: click });
          gsap.utils.toArray<HTMLElement>("[data-photo]").forEach((p) => {
            gsap.fromTo(p.querySelector("img"), { xPercent: -7, scale: 1.2 }, { xPercent: 7, ease: "none", scrollTrigger: { trigger: p, containerAnimation: tw, start: "left right", end: "right left", scrub: true } });
          });
          // keyboard focus on an off-screen photo scrolls the page to bring it into the window
          const onFocus = (e: FocusEvent) => {
            const li = (e.target as HTMLElement).closest<HTMLElement>("[data-photo]");
            const st = tw.scrollTrigger;
            if (!li || !st) return;
            win.scrollLeft = 0;
            const at = Math.min(dist(), Math.max(0, li.offsetLeft - (win.clientWidth - li.offsetWidth) / 2));
            scrollTo({ top: st.start + (st.end - st.start) * (at / dist()) });
          };
          strip.addEventListener("focusin", onFocus);
          off = () => strip.removeEventListener("focusin", onFocus);
        }
        return () => {
          off();
          ScrollTrigger.removeEventListener("refreshInit", size);
          r.style.height = "";
          win.style.overflowX = "";
        };
      });
      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-photo]").forEach((p) => {
          gsap.fromTo(p, { clipPath: "inset(0 0 100% 0)", y: 40 }, { clipPath: "inset(0 0 0% 0)", y: 0, ease: "none", scrollTrigger: { trigger: p, start: "top 92%", end: "top 55%", scrub: lag(0.6) } });
          gsap.fromTo(p.querySelector("img"), { yPercent: -9, scale: 1.18 }, { yPercent: 9, ease: "none", scrollTrigger: { trigger: p, start: "top bottom", end: "bottom top", scrub: true } });
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [images.length] },
  );

  return (
    <section ref={root} aria-labelledby="gallery-h" className="relative py-[7vh] md:py-[14vh] md:py-0">
      <div className="md:sticky md:top-0 md:flex md:h-svh md:flex-col md:justify-center md:overflow-hidden">
        <div className="wrap flex items-end justify-between gap-6 md:mb-[5svh]">
          <Type id="gallery-h" lines={["From the day"]} className="d2" share={0.6} />
          <p className="tnum hidden text-mist md:block">{images.length} photos</p>
        </div>
        <div data-window className="mt-[6vh] md:mt-0 md:overflow-x-auto hide-scrollbar">
          <ul data-strip className="wrap flex flex-col gap-6 md:w-max md:max-w-none md:flex-row md:items-center md:gap-8">
            {images.map((src, i) => (
              <li key={src} data-photo className={i % 2 ? "max-md:ml-auto max-md:w-[84%]" : "max-md:w-[92%]"}>
                <button type="button" data-sound="photo" onClick={(e) => show(i, e.currentTarget)} aria-label={`Open photo ${i + 1} of ${images.length}`} className="plate lit group relative block w-full [--pad:0.5rem] p-(--pad) md:[--pad:0.625rem]">
                  <span className="plate-img relative block aspect-[4/3] w-full md:h-[56svh] md:w-[calc(56svh*4/3)]">
                    <Image src={src} alt={`${title}, photo ${i + 1}`} fill sizes="(min-width:768px) 75svh, 92vw" className="object-cover transition-[scale] duration-1000 ease-(--ease-out-expo) group-hover:scale-105" />
                    <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-[18deg] bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.35),transparent)] opacity-0 transition-[translate,opacity] duration-0 group-hover:translate-x-[520%] group-hover:opacity-100 group-hover:duration-[1100ms]" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {open !== null && <Lightbox images={images} title={title} index={open} from={from} onIndex={setOpen} onClose={close} />}
    </section>
  );
}
