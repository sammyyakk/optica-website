import type { ReactNode } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { Type } from "@/components/kit/Type";
import { Enter } from "@/components/kit/Enter";

/** Page opening: hand-broken title in metal, a line of keywords, then the page's own actions. */
export function Hero({ lines, presenter, tagline, backdrop, children }: { lines: string[]; presenter: string; tagline?: string[]; backdrop?: ReactNode; children?: ReactNode }) {
  return (
    <header className="relative flex min-h-svh items-end overflow-hidden pb-[9svh] pt-[calc(var(--nav-h)+6svh)]">
      {backdrop}
      <div className="wrap relative">
        <Type as="h1" lines={lines} className="d1" share={0.9} now />
        <Enter now how="rise" delay={0.45}>
          <p className="lede mt-7 !text-white">{presenter}</p>
          {tagline ? (
            <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-mist">
              {tagline.map((t, i) => (
                <span key={t} className="flex items-center gap-4">
                  {i > 0 && <span aria-hidden className="size-1.5 rotate-45 bg-pink-soft shadow-[0_0_10px_2px_rgb(255_143_184/0.7)]" />}
                  {t}
                </span>
              ))}
            </p>
          ) : null}
        </Enter>
        <Enter now how="rise" delay={0.7} className="mt-10 flex flex-col gap-8">
          {children}
        </Enter>
      </div>
    </header>
  );
}

export function Chapter({ id, lines, children, className }: { id?: string; lines: string[]; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={clsx("relative py-[14vh] md:py-[18vh]", className)}>
      <div className="wrap">
        <Type lines={lines} className="d2" share={0.62} />
        <div className="mt-[7vh]">{children}</div>
      </div>
    </section>
  );
}

export function Pin({ className }: { className?: string }) {
  return <span aria-hidden className={clsx("block size-2 shrink-0 rotate-45 bg-pink-soft shadow-[0_0_12px_2px_rgb(255_143_184/0.8)]", className)} />;
}

export function Tags({ items }: { items: string[] }) {
  return (
    <ul className="mt-7 flex flex-wrap gap-2">
      {items.map((t) => (
        <li key={t} className="rounded-full bg-violet/12 px-3 py-1.5 text-sm text-violet-soft shadow-[inset_0_0_0_1px_rgb(201_188_250/0.3)]">
          {t}
        </li>
      ))}
    </ul>
  );
}

export function Facts({ items }: { items: { k: string; v: string; sub?: string }[] }) {
  return (
    <Enter as="dl" how="rise" each={0.1} className="grid gap-3 md:grid-cols-3 md:gap-4">
      {items.map((f) => (
        <div key={f.k} className="plate lit p-6 md:p-8">
          <dt className="flex items-center gap-3 text-mist">
            <Pin />
            {f.k}
          </dt>
          <dd className="metal lit d3 mt-5 w-fit">{f.v}</dd>
          {f.sub ? <dd className="mt-2 text-mist">{f.sub}</dd> : null}
        </div>
      ))}
    </Enter>
  );
}

export type Step = { date: string; time?: string; label: string; description: string; venue?: string; tags?: string[] };

/** A plain run of dated stages. */
export function Timeline({ steps }: { steps: Step[] }) {
  return (
    <Enter as="ol" how="rise" each={0.12} className="grid gap-3 md:gap-4">
      {steps.map((s) => (
        <li key={s.label} className="plate lit grid gap-4 p-6 md:grid-cols-[17rem_1fr] md:gap-12 md:p-8">
          <div>
            <p className="metal lit d4 tnum w-fit">{s.date}</p>
            {s.time ? <p className="tnum mt-2 text-mist">{s.time}</p> : null}
          </div>
          <div>
            <h3 className="d3">{s.label}</h3>
            <p className="mt-3 max-w-[60ch] text-mist">{s.description}</p>
            {s.venue ? <p className="mt-3 text-fog">{s.venue}</p> : null}
            {s.tags ? <Tags items={s.tags} /> : null}
          </div>
        </li>
      ))}
    </Enter>
  );
}

/** Native details/summary: keyboard accessible and readable without JS. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <Enter how="rise" each={0.08} className="grid max-w-4xl gap-3">
      {items.map((f) => (
        <details key={f.q} className="plate lit group">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 px-5 py-4 marker:hidden md:px-7 [&::-webkit-details-marker]:hidden">
            <span className="d4">{f.q}</span>
            <span aria-hidden className="relative size-5 shrink-0 transition-transform duration-500 ease-(--ease-out-expo) group-open:rotate-45">
              <span className="absolute inset-x-0 top-1/2 h-px bg-violet-soft" />
              <span className="absolute inset-y-0 left-1/2 w-px bg-violet-soft" />
            </span>
          </summary>
          <p className="max-w-[62ch] px-5 pb-7 text-mist md:px-7">{f.a}</p>
        </details>
      ))}
    </Enter>
  );
}

export function BackLink() {
  return (
    <div className="relative pb-[12vh] pt-4">
      <div className="wrap">
        <Link href="/events" className="link-draw inline-flex min-h-11 items-center gap-2">
          <span aria-hidden>←</span> Back to events
        </Link>
      </div>
    </div>
  );
}
