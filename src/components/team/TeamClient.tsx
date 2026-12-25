"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION, ScrollTrigger, useGSAP, lag } from "@/lib/motion/gsap";
import { Type } from "@/components/kit/Type";
import { Enter } from "@/components/kit/Enter";
import { ButtonLink } from "@/components/ui/Button";
import Gem, { type GemHandle } from "@/components/optics/Gem";
import { JOIN_URL } from "@/components/layout/nav-links";
import type { PersonGroup } from "@/lib/team";
import CoreStage from "./CoreStage";
import ArchitectsCard from "./ArchitectsCard";
import Socials from "./Socials";

export default function TeamClient({ intro, groups }: { intro: string; groups: PersonGroup[] }) {
  const root = useRef<HTMLDivElement>(null);
  const gem = useRef<GemHandle | null>(null);
  const [core, ...rest] = groups;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        ScrollTrigger.create({ trigger: "[data-open]", start: "top top", end: "bottom top", onUpdate: (t) => (gem.current?.turn(t.progress * 3.4, t.progress * 0.9), gem.current?.cut(t.progress)) });
        gsap.to("[data-stone]", { scale: 2.1, yPercent: 24, autoAlpha: 0, ease: "power2.in", scrollTrigger: { trigger: "[data-open]", start: "top top", end: "bottom top", scrub: true } });
        const cols = innerWidth >= 1024 ? 4 : 2;
        gsap.utils.toArray<HTMLElement>("[data-card]").forEach((c, i) => {
          const col = i % cols;
          const side = col < cols / 2 ? -1 : 1;
          gsap.fromTo(
            c,
            { rotateY: side * 74, z: -260, y: 120 + (col % 2) * 70, autoAlpha: 0, transformPerspective: 1200, transformOrigin: side < 0 ? "0% 50%" : "100% 50%" },
            { rotateY: 0, z: 0, y: (col % 2) * 36, autoAlpha: 1, ease: "power2.out", scrollTrigger: { trigger: c.parentElement, start: "top 100%", end: "top 48%", scrub: lag(0.7) } },
          );
          gsap.fromTo(c.querySelector("img"), { scale: 1.35, yPercent: -7 }, { scale: 1.08, yPercent: 5, ease: "none", scrollTrigger: { trigger: c.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <section data-cursor="ring" data-open className="relative flex min-h-svh flex-col justify-end overflow-hidden pb-14 pt-28 md:pb-20">
        <div data-stone className="absolute left-1/2 top-[6svh] size-[min(104vw,56svh)] -translate-x-1/2 md:left-auto md:right-[-6vw] md:top-1/2 md:size-[min(64vw,108svh)] md:-translate-y-1/2 md:translate-x-0">
          <Gem cuts={["crystal", "rose"]} handleRef={gem} className="absolute inset-0" />
        </div>
        <div className="wrap relative">
          <Type as="h1" now lines={["The people", "behind", "the light"]} className="d1 !text-[min(15vw,24svh)] md:!text-[min(11.5vw,24svh)]" />
          <Enter now delay={0.5}><p className="lede mt-7">{intro}</p></Enter>
        </div>
      </section>

      <CoreStage people={core.members} />

      {rest.map((g) => (
        <section key={g.id} aria-labelledby={`team-${g.id}`} className="wrap relative overflow-x-clip py-[8vh] md:py-[16vh]">
          <Type id={`team-${g.id}`} lines={g.label.split(" ")} className="d1" />
          <ul className="mt-[8vh] grid grid-cols-2 gap-3 pb-9 md:gap-5 lg:grid-cols-4">
            {g.members.map((p) => (
              <li key={p.name}>
                <article data-card className="plate lit group h-full [--pad:0.5rem] p-(--pad) md:[--pad:0.625rem]">
                  <div className="plate-img relative aspect-[4/5]">
                    {p.image && <Image src={p.image} alt={`${p.name}, ${p.role}`} fill sizes="(max-width: 1024px) 46vw, 23vw" className="object-cover" />}
                  </div>
                  <div className="px-1.5 pb-2 pt-4 md:px-3 md:pb-3">
                    <h3 className="d4">{p.name}</h3>
                    <p className="mt-1 min-h-[2.8em] text-[0.95rem] leading-snug text-mist">{p.role}</p>
                    <Socials person={p} className="mt-3 max-sm:!gap-1.5" />
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section aria-label="The website team" className="wrap pb-[6vh]">
        <Enter><ArchitectsCard /></Enter>
        <ButtonLink href={JOIN_URL} className="mt-8 md:mt-10">Become a member</ButtonLink>
      </section>
    </div>
  );
}
