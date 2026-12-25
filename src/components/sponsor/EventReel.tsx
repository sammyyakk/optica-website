"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, lag, MOTION, useGSAP } from "@/lib/motion/gsap";
import { load3d } from "@/components/optics/load";
import { Enter } from "@/components/kit/Enter";

const G = "/events/galleries/";
const REEL = [
  { src: `${G}roboleague-bvest-2024-3.JPG`, alt: "Everyone at RoboLeague posing together under the event banner", event: "RoboLeague", slug: "roboleague-bvest-2024" },
  { src: `${G}case-o-craze-1.JPG`, alt: "Students listening to a pitch at Case-O-Craze", event: "Case-O-Craze", slug: "case-o-craze" },
  { src: `${G}roboleague-bvest-2024-4.jpg`, alt: "Two robots playing football on the RoboLeague pitch", event: "RoboLeague", slug: "roboleague-bvest-2024" },
  { src: `${G}case-o-craze-4.JPG`, alt: "A student presenting an idea at Case-O-Craze", event: "Case-O-Craze", slug: "case-o-craze" },
  { src: `${G}ai-amp-ml-seminar-bvp-optica-4.jpg`, alt: "A full room at the AI and ML seminar", event: "AI & ML Seminar", slug: "ai-amp-ml-seminar-bvp-optica" },
];
const HOLD = 3.4;

/** Photographs from past events in one large frame, each arriving inside a drop of glass, with a title laid over its edge. */
export default function EventReel({ title, children, now = false }: { title: ReactNode; children: ReactNode; now?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const wipe = useRef<{ between(i: number, j: number, k: number): void } | null>(null);
  const [front, setFront] = useState(0);

  useEffect(() => {
    if (!matchMedia(MOTION).matches) return;
    const el = frame.current!;
    const stop = load3d(() => import("@/components/team/lens-wipe"), (m) => {
      const w = m.mountWipe(el, Array.from(el.querySelectorAll("img")));
      wipe.current = w;
      return w.dispose;
    }, el);
    return () => {
      stop();
      wipe.current = null;
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const photos = gsap.utils.toArray<HTMLElement>("[data-photo]");
        const s = { t: 0 };
        let i = 0;
        const next = () => {
          const from = i;
          i = (i + 1) % photos.length;
          const to = i;
          s.t = 0;
          // the plain photographs carry the change where WebGL is missing
          photos.forEach((p, n) => gsap.set(p, { zIndex: n === to ? 1 : 0, opacity: n === from ? 1 : 0 }));
          turn = gsap.to(s, {
            t: 1,
            duration: 2.1,
            delay: HOLD,
            ease: "power2.inOut",
            onUpdate: () => {
              photos[to].style.opacity = String(s.t);
              wipe.current?.between(from, to, s.t);
              if (s.t > 0.5) setFront(to);
            },
            onComplete: next,
          });
          if (!seen || held) turn.pause();
        };
        let turn: gsap.core.Tween | undefined;
        let seen = false;
        let held = false;
        const sync = () => turn?.paused(!seen || held);
        const io = new IntersectionObserver(([e]) => {
          seen = e.isIntersecting;
          sync();
        });
        io.observe(frame.current!);
        // resting the pointer or the keyboard on the photograph stops it there
        const box = frame.current!.parentElement!;
        const hold = () => { held = true; sync(); };
        const go = () => { held = false; sync(); };
        box.addEventListener("mouseenter", hold);
        box.addEventListener("mouseleave", go);
        box.addEventListener("focusin", hold);
        box.addEventListener("focusout", go);
        next();
        gsap.fromTo("[data-drift]", { yPercent: 0 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: lag(0.5) } });
        return () => {
          io.disconnect();
          turn?.kill();
          box.removeEventListener("mouseenter", hold);
          box.removeEventListener("mouseleave", go);
          box.removeEventListener("focusin", hold);
          box.removeEventListener("focusout", go);
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const { event, slug } = REEL[front];
  return (
    <div ref={root} className="wrap relative grid md:min-h-[86svh] md:grid-cols-12 md:items-end">
      <div data-drift className="md:col-span-8 md:col-start-5 md:row-start-1 md:self-stretch">
        <Enter now={now} how="wipe" className="h-full">
          <div className="plate lit h-[58svh] [--pad:0.5rem] p-(--pad) md:h-full md:[--pad:0.625rem]">
            <div ref={frame} data-cursor="focus" className="plate-img relative size-full bg-ink-deep">
              {REEL.map((p, i) => (
                <div key={p.src} data-photo className="absolute inset-0" style={{ opacity: i ? 0 : 1 }}>
                  <Image src={p.src} alt={i === front ? p.alt : ""} fill priority={now && !i} sizes="(max-width: 768px) 92vw, 64vw" className="object-cover" />
                </div>
              ))}
            </div>
            <div aria-hidden className="pointer-events-none !absolute inset-(--pad) z-[1] rounded-[calc(var(--plate-r)-var(--pad))] bg-[linear-gradient(to_top,rgb(10_3_32/0.88),transparent_52%)] md:bg-[linear-gradient(to_top_right,rgb(10_3_32/0.92),rgb(10_3_32/0.45)_32%,transparent_58%)]" />
            <Link href={`/events/${slug}`} className="!absolute right-5 top-5 z-[2] inline-flex min-h-11 items-center rounded-full bg-ink-deep/75 px-5 font-medium text-white shadow-[inset_0_0_0_1px_rgb(201_188_250/0.3)] transition-colors hover:bg-ink md:right-7 md:top-7">
              {event}
            </Link>
          </div>
        </Enter>
      </div>
      <div className="pointer-events-none relative z-[3] -mt-[15svh] max-md:px-4 md:col-span-9 md:col-start-1 md:row-start-1 md:mt-0 md:pb-[7svh]">
        {title}
        <div className="pointer-events-auto mt-[3.75rem] w-fit md:mt-8">{children}</div>
      </div>
    </div>
  );
}
