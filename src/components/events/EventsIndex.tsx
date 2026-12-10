"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { clsx } from "clsx";
import { CalendarDays, Clock, MapPin, ArrowUpRight } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { Reveal, SplitHeading } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import EventCover from "./EventCover";
import EventStatusBadge from "./EventStatusBadge";
import { CATEGORY_LABEL, dateParts, fmtDate, type EventCard } from "./lib";

function RegisterOrBadge({ e }: { e: EventCard }) {
  if (e.registrationOpen && e.registrationLink) {
    return (
      <ButtonLink href={e.registrationLink} className="relative z-10">
        Register for {e.title.length > 28 ? "this event" : e.title}
      </ButtonLink>
    );
  }
  return <EventStatusBadge status={e.status} />;
}

function Feature({ e }: { e: EventCard }) {
  const p = dateParts(e.date);
  const meta = [
    { Icon: CalendarDays, t: fmtDate(e.date) },
    { Icon: Clock, t: e.time },
    { Icon: MapPin, t: e.location },
  ];
  return (
    <Reveal>
      <article className="group card relative my-6 grid gap-8 overflow-hidden p-5 md:grid-cols-12 md:gap-12 md:p-10">
        <div aria-hidden className="glow-corner pointer-events-none absolute inset-0 -z-10" />
        <div className="relative md:col-span-5">
          <p aria-hidden className="num-ghost pointer-events-none absolute -left-2 -top-4 select-none text-[clamp(9rem,26vw,22rem)] opacity-60">{p.day}</p>
          <p className="relative font-display text-[clamp(6.5rem,20vw,17rem)] font-bold leading-[0.8] tracking-[-0.05em] text-spectrum glow-text tnum">{p.day}</p>
          <p className="relative mt-5 inline-flex items-center gap-3 rounded-full border border-violet/30 bg-violet/[0.08] px-4 py-1.5 font-mono text-sm uppercase tracking-[0.2em] text-violet-soft shadow-[0_0_20px_-8px_rgb(164_143_245/0.8)]">
            {p.month} {p.year}
          </p>
        </div>
        <div className="flex flex-col gap-6 md:col-span-7">
          <div className="relative">
            <div aria-hidden className="absolute -inset-6 -z-10 bg-[radial-gradient(closest-side,rgb(164_143_245/0.35),rgb(233_30_99/0.1)_60%,transparent)] blur-2xl" />
            <div className="card p-2">
              <EventCover src={e.cover} label={CATEGORY_LABEL[e.category]} sizes="(min-width:768px) 55vw, 100vw" parallax className="aspect-[16/9] rounded-[14px]" imgClassName="transition-[scale] duration-700 ease-(--ease-out-expo) group-hover:scale-[1.16]" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-violet/30 bg-violet/[0.08] px-3 py-1 font-mono text-[0.7rem] uppercase tracking-widest text-violet-soft shadow-[0_0_20px_-8px_rgb(164_143_245/0.8)]">{CATEGORY_LABEL[e.category]}</span>
            <EventStatusBadge status={e.status} />
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {meta.map(({ Icon, t }) => (
              <li key={t} className="flex items-center gap-3 text-sm text-mist">
                <span className="icon-tile !size-10 !rounded-xl shrink-0"><Icon aria-hidden size={18} strokeWidth={1.6} /></span>
                <span className="min-w-0">{t}</span>
              </li>
            ))}
          </ul>
          <h2 className="h-title">
            <Link href={`/events/${e.slug}`} className="transition-colors duration-300 after:absolute after:inset-0 after:content-[''] hover:text-violet-soft">
              {e.title}
            </Link>
          </h2>
          {e.subtitle ? <p className="lede">{e.subtitle}</p> : null}
          <div className="mt-2 flex flex-wrap items-center gap-4">
            <RegisterOrBadge e={e} />
            <span className="inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-widest text-mist transition-transform duration-500 ease-(--ease-out-expo) group-hover:translate-x-1">
              Read the details <ArrowUpRight aria-hidden size={16} strokeWidth={1.6} />
            </span>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export default function EventsIndex({ events }: { events: EventCard[] }) {
  const root = useRef<HTMLDivElement>(null);
  const archive = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const previewImg = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");

  const categories = useMemo(() => {
    const m = new Map<string, number>();
    events.forEach((e) => m.set(e.category, (m.get(e.category) || 0) + 1));
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
  }, [events]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return events.filter(
      (e) =>
        (cat === "all" || e.category === cat) &&
        (!needle || [e.title, e.subtitle, e.category, e.location].some((s) => s.toLowerCase().includes(needle))),
    );
  }, [events, q, cat]);

  const upcoming = filtered.filter((e) => e.upcoming);
  const past = filtered.filter((e) => !e.upcoming);
  const years = useMemo(() => {
    const m = new Map<string, EventCard[]>();
    past.forEach((e) => {
      const y = dateParts(e.date).year;
      m.set(y, [...(m.get(y) || []), e]);
    });
    return Array.from(m.entries()).sort((a, b) => Number(b[0]) - Number(a[0]));
  }, [past]);

  const span = useMemo(() => {
    const ys = events.map((e) => Number(dateParts(e.date).year));
    return ys.length ? `${Math.min(...ys)} to ${Math.max(...ys)}` : "";
  }, [events]);

  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 60);
    return () => clearTimeout(t);
  }, [filtered]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        root.current!.querySelectorAll<HTMLElement>("[data-parallax]").forEach((img) => {
          gsap.fromTo(
            img,
            { yPercent: -4 },
            { yPercent: 4, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } },
          );
        });
      });
      mm.add("(hover: hover) and (min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const box = preview.current!;
        const list = archive.current!;
        const xTo = gsap.quickTo(box, "x", { duration: 0.6, ease: "power3" });
        const yTo = gsap.quickTo(box, "y", { duration: 0.6, ease: "power3" });
        const move = (ev: MouseEvent) => {
          xTo(ev.clientX + 28);
          yTo(ev.clientY - 110);
        };
        const show = (ev: Event) => {
          const row = (ev.target as HTMLElement).closest<HTMLElement>("[data-row]");
          const cover = row?.dataset.cover;
          if (!row || !cover) return hide();
          previewImg.current!.style.backgroundImage = `url(/_next/image?url=${encodeURIComponent(cover)}&w=640&q=75)`;
          gsap.to(box, { autoAlpha: 1, scale: 1, duration: 0.4 });
        };
        const hide = () => gsap.to(box, { autoAlpha: 0, scale: 0.9, duration: 0.3 });
        gsap.set(box, { autoAlpha: 0, scale: 0.9 });
        list.addEventListener("mouseover", show);
        list.addEventListener("focusin", show);
        list.addEventListener("mouseleave", hide);
        list.addEventListener("focusout", hide);
        window.addEventListener("mousemove", move);
        return () => {
          list.removeEventListener("mouseover", show);
          list.removeEventListener("focusin", show);
          list.removeEventListener("mouseleave", hide);
          list.removeEventListener("focusout", hide);
          window.removeEventListener("mousemove", move);
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [upcoming.length] },
  );

  const chip = (active: boolean) =>
    clsx(
      "inline-flex h-11 items-center rounded-full border px-5 font-mono text-xs uppercase tracking-widest transition-[background-color,color,border-color,transform] duration-300 active:scale-[0.97]",
      active ? "border-violet bg-[linear-gradient(110deg,#6F4CFF,#A48FF5)] text-void shadow-[0_0_24px_-6px_rgb(164_143_245/0.9)]" : "border-violet/30 bg-violet/[0.08] text-mist hover:border-violet/60 hover:text-paper",
    );

  return (
    <div ref={root}>
      <section className="relative flex min-h-[100svh] items-end overflow-hidden pb-16 pt-36 md:pb-24">
        <div aria-hidden className="glow-top pointer-events-none absolute inset-0" />
        <div aria-hidden className="glow-corner pointer-events-none absolute inset-0" />
        <div className="wrap relative">
          <p className="eyebrow mb-6">Events</p>
          <SplitHeading as="h1" trigger={false} className="h-hero max-w-[14ch]">
            Every event, on the <span className="text-spectrum">record.</span>
          </SplitHeading>
          <div className="mt-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <p className="lede">Ideathons, seminars, quizzes, visits and competitions run by BVP Optica.</p>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-fog tnum">
              {events.length} events{span ? ` / ${span}` : ""}
            </p>
          </div>
        </div>
      </section>

      <section aria-label="Filter events" className="border-y border-violet/15 bg-[linear-gradient(90deg,rgb(111_76_255/0.12),rgb(8_2_26/0.4),rgb(233_30_99/0.06))] py-6 backdrop-blur-md">
        <div className="wrap flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Category" className="-mx-1 flex flex-wrap gap-2 px-1">
            <button type="button" aria-pressed={cat === "all"} onClick={() => setCat("all")} className={chip(cat === "all")}>
              All
            </button>
            {categories.map(([c, n]) => (
              <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={chip(cat === c)}>
                {CATEGORY_LABEL[c as keyof typeof CATEGORY_LABEL]} <span className="ml-2 opacity-60 tnum">{n}</span>
              </button>
            ))}
          </div>
          <div className="relative w-full lg:w-80">
            <label htmlFor="event-search" className="sr-only">
              Search events
            </label>
            <input
              id="event-search"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search events"
              className="h-11 w-full rounded-full border border-violet/30 bg-violet/[0.06] px-5 font-body text-sm text-paper placeholder:text-fog focus:border-violet"
            />
          </div>
        </div>
      </section>

      <p className="sr-only" role="status" aria-live="polite">
        {filtered.length} events shown
      </p>

      {upcoming.length > 0 && (
        <section id="upcoming" className="relative overflow-hidden py-20 md:py-32">
          <div aria-hidden className="glow-mid pointer-events-none absolute inset-0" />
          <div className="wrap relative">
            <Reveal className="mb-12 md:mb-16">
              <p className="eyebrow mb-5">Next up</p>
              <h2 className="h-display"><span className="text-spectrum">Upcoming.</span></h2>
            </Reveal>
            <div>
              {upcoming.map((e) => (
                <Feature key={e.slug} e={e} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="archive" className="relative min-h-[100svh] overflow-hidden py-20 md:py-32">
        <div aria-hidden className="glow-mid pointer-events-none absolute inset-0" />
        <div aria-hidden className="glow-corner pointer-events-none absolute inset-0" />
        <div className="wrap relative">
          <Reveal className="mb-12 md:mb-16">
            <p className="eyebrow mb-5">Past events</p>
            <h2 className="h-display">The <span className="text-spectrum">archive.</span></h2>
          </Reveal>

          <div ref={archive}>
            {filtered.length === 0 && (
              <div className="border-t border-white/10 py-16">
                <p className="lede">No events match that search.</p>
                <button
                  type="button"
                  onClick={() => {
                    setQ("");
                    setCat("all");
                  }}
                  className="link-draw mt-6 inline-flex h-11 items-center"
                >
                  Clear filters
                </button>
              </div>
            )}
            {years.map(([year, list]) => (
              <Reveal key={year} className="grid border-t border-white/10 md:grid-cols-[11rem_1fr] md:gap-8">
                <h3 className="py-6 font-display text-5xl font-bold tracking-tight text-spectrum glow-text tnum md:sticky md:top-28 md:self-start md:text-6xl">{year}</h3>
                <div>
                  <ul className="hidden md:block">
                    {list.map((e) => (
                      <li key={e.slug} className="border-b border-white/10 last:border-b-0">
                        <Link
                          data-row
                          data-cover={e.cover}
                          href={`/events/${e.slug}`}
                          className="group relative grid grid-cols-[6.5rem_1fr_8rem_auto] items-baseline gap-x-6 overflow-hidden px-3 py-6"
                        >
                          <span aria-hidden className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-[linear-gradient(90deg,rgb(164_143_245/0.18),rgb(233_30_99/0.08)_60%,transparent)] transition-transform duration-700 ease-(--ease-out-expo) group-hover:scale-x-100" />
                          <span className="relative font-mono text-xs uppercase tracking-widest text-violet tnum">
                            {dateParts(e.date).day} {dateParts(e.date).month}
                          </span>
                          <span className="relative font-display text-2xl font-semibold leading-tight tracking-tight transition-transform duration-500 ease-(--ease-out-expo) group-hover:translate-x-3">
                            {e.title}
                          </span>
                          <span className="relative font-mono text-xs uppercase tracking-widest text-fog">{CATEGORY_LABEL[e.category]}</span>
                          <span aria-hidden className="relative text-violet transition-transform duration-500 ease-(--ease-out-expo) group-hover:translate-x-1">
                            →
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <ul className="grid grid-cols-2 gap-3 pb-8 md:hidden">
                    {list.map((e) => (
                      <li key={e.slug}>
                        <Link
                          href={`/events/${e.slug}`}
                          className="group card card-lift block h-full overflow-hidden"
                        >
                          <div className="p-1.5 pb-0">
                            <EventCover src={e.cover} label={CATEGORY_LABEL[e.category]} sizes="50vw" className="aspect-[4/3] rounded-xl" imgClassName="transition-transform duration-700 group-hover:scale-[1.04]" />
                          </div>
                          <div className="p-3">
                            <p className="flex items-center gap-1.5 font-mono text-[0.65rem] uppercase tracking-widest text-violet tnum"><CalendarDays aria-hidden size={12} strokeWidth={1.6} />{fmtDate(e.date)}</p>
                            <p className="mt-2 line-clamp-3 font-display text-base font-semibold leading-tight">{e.title}</p>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <div ref={preview} aria-hidden className="pointer-events-none invisible fixed left-0 top-0 z-40 hidden h-56 w-80 overflow-hidden rounded-2xl border border-violet/40 bg-ink opacity-0 shadow-[0_30px_80px_-20px_rgb(164_143_245/0.7)] md:block">
        <div ref={previewImg} className="size-full bg-cover bg-center" />
      </div>
    </div>
  );
}
