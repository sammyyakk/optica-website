"use client";

import Image from "next/image";
import { Reveal, SplitHeading } from "@/components/ui/Reveal";

const FACTS = ["Ph.D. in Optical Communication", "Dean of R&D", "Associate Professor", "Founded BVP Optica in 2019"];

export default function Advisor() {
  return (
    <section data-snap className="surface-ink relative z-10 flex min-h-[100svh] items-center overflow-hidden py-24">
      <div aria-hidden className="glow-corner pointer-events-none absolute inset-0" />
      <div className="wrap relative grid items-center gap-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <Reveal className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)]">
            <Image src="/yugnanda_mam.jpg" alt="Dr. Yugnanda Puri, faculty advisor of BVP Optica" fill sizes="(min-width:768px) 40vw, 100vw" className="object-cover" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
          </Reveal>
        </div>
        <div className="md:col-span-7 md:pl-8">
          <p className="eyebrow mb-6">Faculty advisor</p>
          <SplitHeading className="h-display mb-10">Dr. Yugnanda Puri</SplitHeading>
          <Reveal>
            <p className="lede mb-10 max-w-[52ch]">
              Dr. Puri founded this club in 2019 and has nurtured it ever since: a driving force behind BVP Optica&apos;s growth.
            </p>
            <blockquote className="mb-10 border-l border-violet pl-6 font-display text-2xl font-medium leading-snug tracking-tight md:text-3xl">
              &ldquo;Empowering students to explore the fascinating world of optics and photonics through innovation and collaboration.&rdquo;
            </blockquote>
            <ul className="flex flex-wrap gap-2">
              {FACTS.map((f) => (
                <li key={f} className="rounded-full border border-white/12 px-4 py-2 font-mono text-xs uppercase tracking-wider text-mist">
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
