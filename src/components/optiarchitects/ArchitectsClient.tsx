"use client";

import Image from "next/image";
import { Reveal, SplitHeading } from "@/components/ui/Reveal";
import { Marquee } from "@/components/ui/Marquee";
import { ButtonLink } from "@/components/ui/Button";
import Socials from "@/components/team/Socials";
import type { Person, PersonGroup } from "@/lib/team";

function Portrait({ p, sizes, className = "" }: { p: Person; sizes: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[var(--radius-card)] border border-violet/30 bg-ink ${className}`}>
      {p.image ? (
        <Image src={p.image} alt={`${p.name}, ${p.title ?? p.role}`} fill sizes={sizes} className="object-cover" />
      ) : (
        <span className="grid size-full place-items-center bg-ink-raised font-display text-6xl font-bold text-violet" aria-hidden>
          {p.name.charAt(0)}
        </span>
      )}
    </div>
  );
}

export default function ArchitectsClient({ tagline, groups }: { tagline: string; groups: PersonGroup[] }) {
  const leadGroup = groups.find((g) => g.id === "lead");
  const lead = leadGroup?.members[0];
  const rest = groups.filter((g) => g.id !== "lead").flatMap((g) => g.members.map((m) => ({ m, group: g.label })));
  const marqueeLabels = groups.filter((g) => g.id !== "lead").map((g) => g.label);

  return (
    <div>
      <section className="surface-ink relative flex min-h-[100svh] flex-col justify-end overflow-hidden pb-16 pt-36 md:pb-24">
        <div aria-hidden className="glow-top pointer-events-none absolute inset-0" />
        <div className="wrap relative">
          <p className="eyebrow mb-8">Website team · {groups.reduce((n, g) => n + g.members.length, 0)} people</p>
          <SplitHeading as="h1" trigger={false} delay={0.2} className="h-hero max-sm:text-[2.6rem] md:text-[clamp(3.5rem,9.5vw,11rem)]">
            Opti<span className="text-spectrum">Architects</span>
          </SplitHeading>
          <Reveal className="mt-10 grid gap-8 md:mt-14 md:grid-cols-12">
            <p className="font-display text-[clamp(1.5rem,1rem+1.8vw,2.75rem)] font-medium leading-[1.1] tracking-[-0.02em] md:col-span-7">
              The students who design, write and build this website.
            </p>
            <p className="lede md:col-span-4 md:col-start-9">{tagline}</p>
          </Reveal>
        </div>
      </section>

      <section aria-label="Disciplines" className="overflow-hidden border-y border-white/10 bg-ink py-6 md:py-8">
        <Marquee speed={30}>
          {["Creator", ...marqueeLabels].map((l) => (
            <span key={l} className="flex items-center gap-12 font-mono text-sm uppercase tracking-[0.18em] text-violet-soft md:text-base">
              {l}
              <span aria-hidden className="size-1.5 rounded-full bg-violet" />
            </span>
          ))}
        </Marquee>
      </section>

      {lead && (
        <section aria-labelledby="creator" className="bg-void py-24 md:py-40">
          <div className="wrap grid items-end gap-10 md:grid-cols-12 md:gap-16">
            <Reveal className="md:col-span-5">
              <Portrait p={lead} sizes="(min-width:768px) 38vw, 100vw" className="aspect-[4/5]" />
            </Reveal>
            <Reveal className="md:col-span-6 md:col-start-7">
              <p className="eyebrow mb-6">{leadGroup?.label}</p>
              <h2 id="creator" className="h-display mb-6">{lead.name}</h2>
              <p className="mb-8 font-mono text-xs uppercase tracking-[0.14em] text-fog">
                {lead.title} · {lead.role}
              </p>
              <Socials person={lead} />
            </Reveal>
          </div>
        </section>
      )}

      <section aria-labelledby="maintainers" className="border-t border-white/10 bg-ink-deep py-24 md:py-40">
        <div className="wrap">
          <p className="eyebrow mb-6">The rest of the team</p>
          <h2 id="maintainers" className="h-display mb-16 md:mb-24">Maintainers</h2>
          <Reveal as="ul" stagger={0.08} y={36} className="grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 [&>li:nth-child(3n+2)]:lg:mt-16">
            {rest.map(({ m, group }) => (
              <li key={`${m.name}-${m.role}`} className={`group flex flex-col gap-5`}>
                <Portrait p={m} sizes="(min-width:1024px) 28vw, (min-width:640px) 45vw, 90vw" className="aspect-[4/5] transition-[transform,border-color] duration-500 ease-(--ease-out-expo) group-hover:-translate-y-1 group-hover:border-violet/70" />
                <div>
                  <h3 className="font-display text-3xl font-bold leading-none tracking-[-0.03em]">{m.name}</h3>
                  <p className="mt-2 text-violet">{m.title}</p>
                  <p className="font-mono text-xs uppercase tracking-[0.12em] text-fog">{group}</p>
                </div>
                <Socials person={m} />
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="surface-ink relative flex min-h-[70svh] items-center overflow-hidden py-24">
        <div aria-hidden className="glow-mid pointer-events-none absolute inset-0" />
        <div className="wrap relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="h-title max-w-[18ch]">Built by the chapter, for the chapter.</p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/team">Meet the whole team</ButtonLink>
            <ButtonLink href="/about" variant="ghost">About BVP Optica</ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
