"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { Reveal, SplitHeading } from "@/components/ui/Reveal";

const FACTS = ["Ph.D. in Optical Communication", "Dean of R&D", "Associate Professor", "Founded BVP Optica in 2019"];

export default function Advisor() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 85%", end: "center 55%", scrub: 0.8 } });
        tl.fromTo("[data-frame]", { clipPath: "inset(22% 18% 22% 18% round 28px)", rotate: -4 }, { clipPath: "inset(0% 0% 0% 0% round 20px)", rotate: 0, ease: "none" }, 0)
          .fromTo("[data-portrait]", { scale: 1.35 }, { scale: 1, ease: "none" }, 0)
          .fromTo("[data-halo]", { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, ease: "none" }, 0);
        gsap.from("[data-fact]", { y: 24, autoAlpha: 0, scale: 0.9, duration: 0.8, stagger: 0.08, ease: "back.out(1.7)", scrollTrigger: { trigger: "[data-facts]", start: "top 90%", once: true } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <section ref={root} className="relative z-10 flex min-h-[100svh] bg-[linear-gradient(180deg,#0a0222_0%,#170547_55%,#120339_100%)] items-center overflow-hidden py-24">
      <div aria-hidden className="glow-corner pointer-events-none absolute inset-0" />
      <div className="wrap relative grid items-center gap-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="relative">
            <div data-halo aria-hidden className="absolute -inset-6 rounded-[2rem] bg-[radial-gradient(closest-side,rgb(164_143_245/0.45),rgb(233_30_99/0.15),transparent)] blur-2xl" />
            <div data-frame className="card relative aspect-[4/5] overflow-hidden p-2">
            <div className="relative h-full w-full overflow-hidden rounded-[14px]">
            <Image src="/yugnanda_mam.jpg" alt="Dr. Yugnanda Puri, faculty advisor of BVP Optica" fill sizes="(min-width:768px) 40vw, 100vw" data-portrait className="object-cover" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
            </div>
            </div>
          </div>
        </div>
        <div className="md:col-span-7 md:pl-8">
          <p className="eyebrow mb-6">Faculty advisor</p>
          <SplitHeading className="h-display mb-10">Dr. Yugnanda <span className="text-spectrum">Puri</span></SplitHeading>
          <Reveal>
            <p className="lede mb-10 max-w-[52ch]">
              Dr. Puri founded this club in 2019 and has nurtured it ever since: a driving force behind BVP Optica&apos;s growth.
            </p>
            <blockquote className="mb-10 border-l border-violet pl-6 font-display text-2xl font-medium leading-snug tracking-tight md:text-3xl">
              &ldquo;Empowering students to explore the fascinating world of optics and photonics through innovation and collaboration.&rdquo;
            </blockquote>
            <ul data-facts className="flex flex-wrap gap-2">
              {FACTS.map((f) => (
                <li data-fact key={f} className="rounded-full border border-violet/30 bg-violet/[0.08] px-4 py-2 font-mono text-xs uppercase tracking-wider text-mist shadow-[0_0_20px_-8px_rgb(164_143_245/0.8)]">
                  {f}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
