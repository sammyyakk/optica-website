"use client";

import { useRef } from "react";
import { gsap, DESKTOP_MOTION, lag, MOTION, PHONE_MOTION, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { flow } from "@/lib/motion/flow";
import Interference, { type InterferenceHandle } from "@/components/optics/Interference";
import Gem, { type GemHandle } from "@/components/optics/Gem";
import type { CutName } from "@/components/optics/cuts";
import { Type } from "@/components/kit/Type";
import { step } from "@/lib/sound";

const REASONS = [
  { t: "Travel grants", d: "Scholarships and travel money for international conferences." },
  { t: "Expert webinars", d: "Sessions with global experts on AI, ML, MLOps, cybersecurity, robotics, blockchain, cloud, AR/VR, IoT and optics." },
  { t: "Research access", d: "Member access to journals and monthly research magazines." },
  { t: "Lab visits", d: "Hands-on time inside working laboratories." },
  { t: "Competitions", d: "Quizzes, photography contests and ideathons." },
  { t: "Community", d: "A close-knit chapter that learns together." },
];

const CUTS: CutName[] = ["brilliant", "emerald", "crystal", "rose", "octahedron", "prism"];

/** One stone, six cuts. Each benefit regrinds it and retunes the light behind. */
export default function Reasons() {
  const root = useRef<HTMLElement>(null);
  const field = useRef<InterferenceHandle | null>(null);
  const gem = useRef<GemHandle | null>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
      mm.add(PHONE_MOTION, () =>
        flow(track, gsap.utils.toArray<HTMLElement>("[data-reason]"), 0.46, (f) => {
          field.current?.mode(f);
          gem.current?.cut(f);
          gem.current?.turn(f * 2.1, Math.sin(f * Math.PI) * 0.35);
        }),
      );
      mm.add(DESKTOP_MOTION, () => {
        const items = gsap.utils.toArray<HTMLElement>("[data-reason]");
        let front = 0;
        const show = (f: number) => {
          if (Math.round(f) !== front) {
            front = Math.round(f);
            step(front, track);
          }
          items.forEach((el, i) => {
            const d = i - f;
            el.style.opacity = String(gsap.utils.clamp(0, 1, 1.9 - Math.abs(d) * 3.4));
            el.style.transform = `translate3d(0,${d * 46}vh,0)`;
            el.style.visibility = Math.abs(d) < 0.6 ? "visible" : "hidden";
          });
        };
        const s = { f: 0 };
        show(0);
        const hold = gsap.timeline({ defaults: { ease: "power2.inOut", duration: 1 } });
        for (let i = 1; i < items.length; i++) hold.to(s, { f: i }, `+=${0.7}`);
        hold.to({}, { duration: 0.7 }).eventCallback("onUpdate", () => {
          show(s.f);
          field.current?.mode(s.f);
          gem.current?.cut(s.f);
          gem.current?.turn(s.f * 2.1, Math.sin(s.f * Math.PI) * 0.35);
        });
        ScrollTrigger.create({ trigger: track, start: "top top", end: "bottom bottom", scrub: lag(0.5), animation: hold });
      });
      mm.add(MOTION, () => {
        const cover = (on: boolean) => document.documentElement.toggleAttribute("data-covered", on);
        ScrollTrigger.create({ onToggle: (t) => cover(t.isActive), trigger: track, start: "top top", end: "bottom bottom" });
        // soft ends while the section arrives and leaves, closed while it is pinned and the page behind it rests
        gsap.fromTo("[data-melt]", { "--in": "30vh" }, { "--in": "0vh", ease: "none", scrollTrigger: { trigger: track, start: "top 30%", end: "top top", scrub: true } });
        gsap.fromTo("[data-melt]", { "--out": "0vh" }, { "--out": "24vh", ease: "none", scrollTrigger: { trigger: track, start: "bottom bottom", end: "bottom 76%", scrub: true } });
        return () => cover(false);
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <section ref={root} aria-labelledby="reasons">
      <div className="wrap pb-[6vh] md:pb-[12vh] pt-[10vh] md:pt-[20vh]">
        <Type id="reasons" lines={["What membership", "gets you"]} className="d1" />
      </div>
      <div data-cursor="prism" data-track className="relative md:motion-safe:h-[560svh]">
        <div className="sticky top-0 overflow-hidden motion-safe:h-lvh motion-reduce:absolute motion-reduce:inset-0">
          {/* the whole backdrop melts into the page at both ends, so the section has no edge */}
          <div data-melt aria-hidden className="absolute inset-0 [mask:linear-gradient(transparent,#000_var(--in,26%),#000_calc(100%-var(--out,16%)),transparent)]">
            <Interference handleRef={field} className="absolute inset-0 opacity-60" />
            <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,var(--color-ink-deep),transparent_30%,transparent_80%,var(--color-ink-deep)),radial-gradient(60vmin_circle_at_72%_50%,rgb(10_3_32/0.75),transparent)] max-md:bg-[linear-gradient(to_top,var(--color-ink-deep)_18%,transparent_60%)]" />
          </div>
          <Gem cuts={CUTS} handleRef={gem} className="absolute left-1/2 top-[7svh] size-[min(108vw,56svh)] -translate-x-1/2 md:left-auto md:right-[-2vw] md:top-1/2 md:size-[min(60vw,104svh)] md:-translate-y-1/2 md:translate-x-0" />
        </div>
        <div className="relative motion-safe:-mt-[100lvh] md:motion-safe:sticky md:motion-safe:top-0 md:motion-safe:h-lvh">
          <ol className="wrap relative h-full max-md:motion-safe:pt-[60svh] motion-reduce:space-y-16 motion-reduce:py-24">
            {REASONS.map((r) => (
              <li key={r.t} data-reason className="max-md:motion-safe:min-h-[44svh] md:motion-safe:absolute md:motion-safe:inset-x-[var(--gutter)] md:motion-safe:top-1/2">
                <div className="md:motion-safe:-translate-y-1/2">
                  <h3 className="d1 lit !text-[clamp(3.2rem,9vw,11rem)]">{r.t.split(" ").map((w) => <span key={w} className="metal lit block w-fit">{w}</span>)}</h3>
                  <p className="lede mt-5 !text-white md:mt-8">{r.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
