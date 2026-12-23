"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/motion/gsap";
import { ButtonLink } from "@/components/ui/Button";
import { JOIN_URL } from "@/components/layout/nav-links";
import { whenRevealed } from "@/components/transition/state";
import Logo from "@/components/brand/Logo";
import type { mountLens } from "./lens/stage";

/** Down the lens: through the O of the mark, past the glass and the iris, out to the light. */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const lens = useRef<ReturnType<typeof mountLens> | null>(null);
  const progress = useRef(0);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    let dead = false;
    import("./lens/stage")
      .then(({ mountLens }) => {
        if (dead) return;
        lens.current = mountLens(host.current!);
        lens.current.progress(progress.current);
      })
      .catch(() => !dead && setFlat(true));
    return () => {
      dead = true;
      lens.current?.dispose();
      lens.current = null;
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const intro = gsap.fromTo("[data-cta] > *", { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.3, stagger: 0.12, ease: "expo.out", paused: true, delay: 1.3 });
        const cancel = whenRevealed(() => void intro.play());
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root.current, start: "top top", end: "bottom bottom", scrub: true,
              onUpdate: (t) => {
                progress.current = t.progress;
                lens.current?.progress(t.progress);
                // nothing shows behind the lens until it opens
                document.documentElement.toggleAttribute("data-lens", t.progress < 0.64);
              },
            },
          })
          .to("[data-cta]", { autoAlpha: 0, y: -60, duration: 0.08, ease: "power2.in" }, 0.01)
          .set("[data-end]", { visibility: "visible" }, 0.835)
          .fromTo("[data-line] > span", { yPercent: 110 }, { yPercent: 0, duration: 0.09, stagger: 0.025, ease: "power3.out" }, 0.84)
          .to({}, { duration: 0.01 }, 0.99);
        document.documentElement.toggleAttribute("data-lens", scrollY < innerHeight);
        return () => {
          cancel();
          document.documentElement.removeAttribute("data-lens");
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section data-cursor="ring" ref={root} className="relative motion-safe:h-[260svh] md:motion-safe:h-[420svh]">
      <div className="sticky top-0 h-lvh overflow-hidden">
        <h1 className="sr-only">BVP Optica, formerly OSA</h1>
        <div ref={host} aria-hidden className="absolute inset-0" />
        {flat && <Logo stacked className="absolute left-1/2 top-[42%] w-[min(86vw,46rem)] -translate-x-1/2 -translate-y-1/2" />}
        <p data-end className="wrap invisible absolute inset-x-0 top-1/2 -translate-y-1/2 font-display text-[min(12vw,17svh)] font-[560] leading-[0.95] tracking-[-0.045em] motion-reduce:hidden">
          {["The tech chapter", "at BVCOE Delhi"].map((l) => (
            <span key={l} data-line className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
              <span className="metal lit block w-fit">{l}</span>
            </span>
          ))}
        </p>
        <div data-cta className="wrap absolute inset-x-0 bottom-[calc(8svh+var(--bar))] flex flex-col items-center gap-6 text-center">
          <p className="max-w-[44ch] text-balance text-[clamp(1.05rem,1.4vw,1.4rem)] font-medium leading-snug">AI, ML, cybersecurity, robotics, blockchain, cloud, AR/VR, IoT and optics, all in one student chapter.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <ButtonLink href={JOIN_URL}>Join us</ButtonLink>
            <ButtonLink href="/events" tone="line">See our events</ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
