"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { gsap, MOTION, useGSAP, lag } from "@/lib/motion/gsap";
import { Type } from "@/components/kit/Type";
import { Enter } from "@/components/kit/Enter";
import Gem, { type GemHandle } from "@/components/optics/Gem";
import type { CutName } from "@/components/optics/cuts";
import { breakLines, titleSetting } from "./text";

const CLIP = "inset(calc(var(--vt) * 1%) calc(var(--o) * 1%) calc(var(--vb) * 1%) calc(var(--o) * 1%) round calc(var(--r) * 1px))";

/**
 * The cover opens like a shutter. It starts as a polished slit with the title
 * standing in front of it, and scroll draws the edges apart until the picture
 * fills the screen. Without a cover, a cut stone turns in the same opening.
 */
export default function EventHero({ title, cover, cut, label, status, dateLine }: { title: string; cover?: string; cut: CutName; label: string; status: ReactNode; dateLine: string }) {
  const root = useRef<HTMLElement>(null);
  const gem = useRef<GemHandle | null>(null);
  const set = titleSetting(title);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const box = root.current!.querySelector<HTMLElement>("[data-stage]")!;
        const wide = matchMedia("(min-width: 768px)").matches;
        const from = wide ? { "--o": 40, "--vt": 15, "--vb": 15, "--r": 8 } : { "--o": 13, "--vt": 13, "--vb": 40, "--r": 6 };
        gsap.set("[data-aperture]", { visibility: "visible" });
        const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current!.querySelector("[data-track]"), start: "top top", end: "bottom bottom", scrub: lag(0.6) } });
        tl.fromTo(box, from, { "--o": 0, "--vt": 0, "--vb": 0, "--r": 0, ease: "power3.inOut", duration: 1 }, 0)
          .fromTo("[data-img]", { scale: 1.32 }, { scale: 1, duration: 1 }, 0)
          .fromTo("[data-sweep]", { xPercent: -140 }, { xPercent: 460, duration: 0.7, ease: "power2.inOut" }, 0.3)
          .fromTo("[data-rim]", { opacity: 1 }, { opacity: 0, duration: 0.3 }, 0.75)
          .fromTo("[data-meta]", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" }, 0.8)
          .to({}, { duration: 0.35 });
        if (gem.current) {
          const g = { t: 0 };
          tl.to(g, { t: 1, duration: 1, onUpdate: () => gem.current?.turn(g.t * 3.2, Math.sin(g.t * Math.PI) * 0.3) }, 0);
        }
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <header ref={root}>
      <div data-track className="relative motion-safe:h-[180svh] md:motion-safe:h-[250svh]">
        <div data-stage className="sticky top-0 h-lvh overflow-hidden [--o:0] [--r:0] [--vb:0] [--vt:0] motion-reduce:relative motion-reduce:min-h-svh">
          <div data-aperture data-in="" className="absolute inset-0 bg-ink" style={{ clipPath: CLIP }}>
            {cover ? (
              <Image data-img src={cover} alt="" fill priority sizes="100vw" className="object-cover" />
            ) : (
              <div aria-hidden className="absolute inset-0 bg-[radial-gradient(90%_70%_at_75%_10%,rgb(111_86_214/0.5),transparent_60%),radial-gradient(70%_60%_at_0%_100%,rgb(233_30_99/0.2),transparent_62%),linear-gradient(160deg,#1d0d4b,#0a0320)]">
                <Gem cuts={[cut]} handleRef={gem} className="absolute left-1/2 top-[40%] size-[min(110vw,74svh)] -translate-x-1/2 -translate-y-1/2 md:left-[68%] md:top-1/2" />
              </div>
            )}
            <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(10_3_32/0.96),rgb(10_3_32/0.55)_38%,transparent_70%),linear-gradient(to_bottom,rgb(10_3_32/0.7),transparent_26%)]" />
            <span data-sweep aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-1/4 -skew-x-[18deg] bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.28),rgb(255_143_184/0.18),transparent)] mix-blend-screen" />
          </div>
          <span data-rim aria-hidden className="pointer-events-none absolute inset-y-[calc(var(--vt)*1%)] w-px bg-[linear-gradient(to_bottom,transparent,#fff,var(--color-violet),transparent)] shadow-[0_0_24px_4px_rgb(164_143_245/0.7)] [left:calc(var(--o)*1%)] motion-reduce:hidden" />
          <span data-rim aria-hidden className="pointer-events-none absolute inset-y-[calc(var(--vt)*1%)] w-px bg-[linear-gradient(to_bottom,transparent,#fff,var(--color-pink-soft),transparent)] shadow-[0_0_24px_4px_rgb(255_143_184/0.55)] [right:calc(var(--o)*1%)] motion-reduce:hidden" />

          <div className="wrap relative z-10 flex h-full flex-col pb-[calc(5svh+var(--bar))] pt-[calc(var(--nav-h)+2svh)]">
            <Link href="/events" className="link-draw inline-flex min-h-11 w-fit items-center gap-2 text-mist hover:text-white">
              <span aria-hidden>←</span> All events
            </Link>
            <div className="mt-auto">
              <Enter now how="rise" className="mb-5 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-violet/15 px-3 py-1.5 text-sm font-medium text-violet-soft shadow-[inset_0_0_0_1px_rgb(201_188_250/0.3)]">{label}</span>
                {status}
              </Enter>
              <Type as="h1" lines={breakLines(title, set.max)} className={set.cls} share={0.82} now />
              <p data-meta className="tnum mt-5 text-lg text-mist">{dateLine}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
