"use client";

import { useRef } from "react";
import Link from "next/link";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { ButtonLink } from "@/components/ui/Button";

const SOCIAL = [
  { name: "Instagram", href: "https://instagram.com/bvpoptica" },
  { name: "LinkedIn", href: "https://www.linkedin.com/company/bvp-optica/" },
  { name: "X / Twitter", href: "https://twitter.com/bvpoptica" },
];
const SITE = [
  { name: "About", href: "/about" },
  { name: "Events", href: "/events" },
  { name: "Team", href: "/team" },
  { name: "Blog", href: "/blog" },
  { name: "OptiArchitects", href: "/optiarchitects" },
];
const ELSEWHERE = [
  { name: "Optica", href: "https://www.optica.org/" },
  { name: "BVCOE Delhi", href: "https://bvcoend.ac.in/" },
  { name: "All links", href: "/links" },
];

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const word = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          word.current,
          { yPercent: 40 },
          {
            yPercent: 0,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true },
          },
        );
        ScrollTrigger.refresh();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <footer ref={root} className="relative overflow-hidden bg-[linear-gradient(180deg,#120339_0%,#0a0222_60%,#05010f_100%)] text-paper">
      <div aria-hidden className="glow-top pointer-events-none absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute -bottom-1/3 left-1/2 h-[60vh] w-[90vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(164_143_245/0.35),rgb(233_30_99/0.12),transparent)] blur-3xl" />
      <div className="wrap relative pt-28 md:pt-40">
        <div className="grid gap-16 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="eyebrow mb-6">Join the chapter</p>
            <p className="h-title max-w-[16ch]">Light is the language. Come learn to <span className="text-spectrum">speak it.</span></p>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="https://www.optica.org/get_involved/students/">Become a member</ButtonLink>
              <ButtonLink href="mailto:bvpoptica@gmail.com" variant="ghost" arrow={false}>
                bvpoptica@gmail.com
              </ButtonLink>
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 md:col-span-6 md:grid-cols-3">
            {[
              { h: "Site", items: SITE },
              { h: "Follow", items: SOCIAL },
              { h: "Elsewhere", items: ELSEWHERE },
            ].map((col) => (
              <div key={col.h}>
                <p className="eyebrow mb-5 text-fog">{col.h}</p>
                <ul className="space-y-3">
                  {col.items.map((i) => (
                    <li key={i.name}>
                      {i.href.startsWith("/") ? (
                        <Link href={i.href} className="link-draw">{i.name}</Link>
                      ) : (
                        <a href={i.href} target="_blank" rel="noopener noreferrer" className="link-draw">
                          {i.name}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="rule mt-24" />
        <div className="flex flex-col gap-3 py-6 font-mono text-xs uppercase tracking-widest text-fog md:flex-row md:justify-between">
          <p>© {new Date().getFullYear()} BVP Optica · Bharati Vidyapeeth&apos;s College of Engineering, Delhi</p>
          <p>
            Built by{" "}
            <a className="link-draw" href="https://www.github.com/sammyyakk" target="_blank" rel="noopener noreferrer">
              sammyyakk
            </a>
          </p>
        </div>
      </div>

      <div ref={word} aria-hidden className="relative pointer-events-none select-none px-[var(--gutter)] pb-2 text-center">
        <p className="h-hero text-spectrum glow-text translate-y-[6%] text-[clamp(4rem,21vw,26rem)] opacity-90">OPTICA</p>
      </div>
    </footer>
  );
}
