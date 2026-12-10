import type { ReactNode } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { CalendarDays, Clock, MapPin, ArrowLeft, Plus } from "lucide-react";
import { Reveal, SplitHeading } from "@/components/ui/Reveal";

export function Hero({ eyebrow, kicker, title, tagline, children }: { eyebrow: string; kicker?: string; title: ReactNode; tagline?: string[]; children?: ReactNode }) {
  return (
    <header className="relative flex min-h-[100svh] items-end overflow-hidden pb-16 pt-36 md:pb-24">
      <div aria-hidden className="glow-top pointer-events-none absolute inset-0" />
      <div aria-hidden className="glow-corner pointer-events-none absolute inset-0" />
      <div className="wrap relative">
        <p className="eyebrow mb-3">{eyebrow}</p>
        {kicker ? <p className="mb-6 font-mono text-xs uppercase tracking-[0.3em] text-fog">{kicker}</p> : null}
        <SplitHeading as="h1" trigger={false} className="h-hero [font-size:clamp(3rem,1rem+9vw,10rem)]">
          {title}
        </SplitHeading>
        {tagline ? (
          <p className="mt-8 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs uppercase tracking-[0.3em] text-mist">
            {tagline.map((t, i) => (
              <span key={t}>
                {i > 0 && <span aria-hidden className="mr-5 text-violet">/</span>}
                {t}
              </span>
            ))}
          </p>
        ) : null}
        <div className="mt-12 flex flex-col gap-10">{children}</div>
      </div>
    </header>
  );
}

export function Chapter({ id, eyebrow, title, children, tone = "void", className }: { id?: string; eyebrow: string; title: ReactNode; children: ReactNode; tone?: "void" | "ink"; className?: string }) {
  return (
    <section id={id} className={clsx("relative overflow-hidden py-20 md:py-32", className)}>
      <div aria-hidden className={clsx("pointer-events-none absolute inset-0", tone === "ink" ? "glow-mid" : "glow-corner")} />
      {tone === "ink" ? <div aria-hidden className="glow-corner pointer-events-none absolute inset-0" /> : <div aria-hidden className="glow-mid pointer-events-none absolute inset-0 opacity-60" />}
      <div className="wrap relative">
        <Reveal className="mb-12 md:mb-16">
          <p className="eyebrow mb-5">{eyebrow}</p>
          <h2 className="h-display">{title}</h2>
        </Reveal>
        {children}
      </div>
    </section>
  );
}

const FACT_ICONS = [CalendarDays, MapPin, Clock];

export function Facts({ items }: { items: { k: string; v: string; sub?: string }[] }) {
  return (
    <Reveal as="dl" stagger={0.1} className="grid gap-4 md:grid-cols-3">
      {items.map((f, i) => {
        const Icon = FACT_ICONS[i % FACT_ICONS.length];
        return (
          <div key={f.k} className="card card-lift p-6 md:p-8">
            <span className="icon-tile mb-5"><Icon aria-hidden size={22} strokeWidth={1.6} /></span>
            <dt className="eyebrow mb-3">{f.k}</dt>
            <dd className="font-display text-2xl font-semibold leading-tight tracking-tight">{f.v}</dd>
            {f.sub ? <dd className="mt-2 text-sm text-fog">{f.sub}</dd> : null}
          </div>
        );
      })}
    </Reveal>
  );
}

export type Step = { date: string; time?: string; label: string; description: string; venue?: string; tags?: string[] };

export function Timeline({ steps }: { steps: Step[] }) {
  return (
    <Reveal as="ol" stagger={0.12} className="grid gap-4">
      {steps.map((s, i) => (
        <li key={s.label} className="card card-lift relative grid gap-4 overflow-hidden p-6 md:grid-cols-[16rem_1fr] md:gap-12 md:p-8">
          <span aria-hidden className="num-ghost pointer-events-none absolute -right-2 -top-2 text-[7rem] md:text-[9rem]">{String(i + 1).padStart(2, "0")}</span>
          <div className="relative">
            <p className="font-mono text-sm uppercase tracking-widest text-violet tnum">{s.date}</p>
            {s.time ? <p className="mt-2 font-mono text-xs text-fog">{s.time}</p> : null}
          </div>
          <div className="relative">
            <h3 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">{s.label}</h3>
            <p className="mt-3 max-w-[60ch] text-mist">{s.description}</p>
            {s.venue ? <p className="mt-3 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-fog"><MapPin aria-hidden size={14} strokeWidth={1.6} />{s.venue}</p> : null}
            {s.tags ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {s.tags.map((t) => (
                  <li key={t} className="rounded-full border border-violet/30 bg-violet/[0.08] px-3 py-1 font-mono text-[0.7rem] uppercase tracking-widest text-violet-soft shadow-[0_0_20px_-8px_rgb(164_143_245/0.8)]">
                    {t}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </li>
      ))}
    </Reveal>
  );
}

/** Native details/summary: keyboard accessible and readable without JS. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <Reveal stagger={0.08} className="grid max-w-4xl gap-3">
      {items.map((f) => (
        <details key={f.q} className="group card overflow-hidden">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 px-5 py-4 font-display text-lg font-semibold tracking-tight marker:hidden md:px-6 md:text-xl [&::-webkit-details-marker]:hidden">
            {f.q}
            <span aria-hidden className="icon-tile !size-9 !rounded-xl shrink-0 transition-transform duration-300 group-open:rotate-45"><Plus size={16} strokeWidth={1.8} /></span>
          </summary>
          <p className="max-w-[62ch] px-5 pb-6 text-mist md:px-6">{f.a}</p>
        </details>
      ))}
    </Reveal>
  );
}

export function BackLink() {
  return (
    <div className="relative py-12">
      <div className="wrap">
        <Link href="/events" className="link-draw inline-flex h-11 items-center font-mono text-xs uppercase tracking-widest">
          <ArrowLeft aria-hidden size={16} strokeWidth={1.6} className="mr-2" />Back to events
        </Link>
      </div>
    </div>
  );
}
