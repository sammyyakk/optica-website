"use client";

import LiquidGlass from "@/components/optics/LiquidGlass";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { clsx } from "clsx";
import { gsap, Flip, MOTION, ScrollTrigger, useGSAP, lag } from "@/lib/motion/gsap";
import { enter } from "@/lib/motion/enter";
import { ButtonLink } from "@/components/ui/Button";
import { Type } from "@/components/kit/Type";
import CardLink from "@/components/kit/CardLink";
import { Enter } from "@/components/kit/Enter";
import EventCover from "./EventCover";
import type { DrumState } from "./EventDrum";
import { CATEGORY_LABEL, dateParts, fmtDate, type EventCard } from "./lib";

const EventDrum = dynamic(() => import("./EventDrum"), { ssr: false });

const DRUM_MAX = 24;

const chip = (on: boolean) =>
  clsx(
    "lit relative inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-full px-4 font-display text-[0.95rem] font-semibold transition-[background-color,color,box-shadow,scale] duration-300 active:scale-[0.98]",
    on
      ? "bg-[linear-gradient(104deg,#fff,#d5cbff_30%,#a48ff5_65%,#ffd3e3)] text-ink shadow-[inset_0_1px_0_#fff,0_8px_28px_-10px_rgb(164_143_245/0.9)]"
      : "bg-ink-raised/50 text-mist shadow-[inset_0_0_0_1px_rgb(201_188_250/0.2)] hover:text-white hover:shadow-[inset_0_0_0_1px_rgb(201_188_250/0.55)]",
  );

/** One event as a plate: cover under polished glass, date and title beside it on phones, below it from md up. */
function PlateCard({ e }: { e: EventCard }) {
  const p = dateParts(e.date);
  return (
    <CardLink href={`/events/${e.slug}`} className="plate lit group flex h-full gap-4 [--pad:0.75rem] p-(--pad) md:[--pad:0.875rem] md:block">
      <div className={clsx("plate-img relative w-28 shrink-0 md:w-full", !e.cover && "max-md:hidden")}>
        <EventCover src={e.cover} label={CATEGORY_LABEL[e.category]} sizes="(min-width:1280px) 28vw, (min-width:768px) 38vw, 120px" className="aspect-[4/3] md:aspect-[3/2]" imgClassName="transition-[scale] duration-1000 ease-(--ease-out-expo) group-hover:scale-110" />
        <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-[18deg] bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.4),rgb(255_143_184/0.2),transparent)] opacity-0 transition-[translate,opacity] duration-0 group-hover:translate-x-[520%] group-hover:opacity-100 group-hover:duration-[1100ms]" />
      </div>
      <div className="min-w-0 py-1 md:px-1.5 md:pb-2 md:pt-4">
        <p className="tnum text-sm text-mist">
          {p.day} {p.month} {p.year}
          <span className="text-fog"> &nbsp;{CATEGORY_LABEL[e.category]}</span>
        </p>
        <h3 className="d4 mt-1.5 line-clamp-3 transition-colors duration-500 group-hover:text-violet-soft">{e.title}</h3>
        {e.subtitle ? <p className="mt-2 line-clamp-2 hidden text-sm text-fog md:block">{e.subtitle}</p> : null}
      </div>
    </CardLink>
  );
}

function Upcoming({ e }: { e: EventCard }) {
  const p = dateParts(e.date);
  return (
    <li>
      <article className="plate lit group grid overflow-hidden md:grid-cols-[1.1fr_1fr]">
        <div className="plate-img relative">
          <EventCover src={e.cover} label={CATEGORY_LABEL[e.category]} sizes="(min-width:768px) 55vw, 100vw" className="aspect-[16/10] md:h-full md:min-h-80" imgClassName="transition-[scale] duration-1000 ease-(--ease-out-expo) group-hover:scale-105" />
        </div>
        <div className="flex flex-col justify-center gap-5 p-6 md:p-10">
          <p className="metal lit d2 tnum w-fit">{p.day} {p.month}</p>
          <p className="text-mist tnum">{p.year}, {e.time}, {e.location}</p>
          <h3 className="d3">
            <Link href={`/events/${e.slug}`} className="after:absolute after:inset-0 after:content-[''] hover:text-violet-soft">
              {e.title}
            </Link>
          </h3>
          {e.subtitle ? <p className="lede">{e.subtitle}</p> : null}
          {e.registrationOpen && e.registrationLink ? (
            <ButtonLink href={e.registrationLink} className="relative z-10 w-fit">
              Register
            </ButtonLink>
          ) : null}
        </div>
      </article>
    </li>
  );
}

/** The event at the front of the drum. It keeps its own count, so a turn of the drum does not render the whole archive again. */
function Front({ spun, turnRef, beam }: { spun: EventCard[]; turnRef: RefObject<(i: number) => void>; beam: RefObject<HTMLDivElement | null> }) {
  const caption = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState(0);
  const now = spun[Math.min(focus, spun.length - 1)];
  useLayoutEffect(() => {
    turnRef.current = setFocus;
  }, [turnRef]);

  // the caption re-strikes each time the drum brings a new cover to the front
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const struck = enter(Array.from(caption.current!.children), { transform: "translateY(18px)", opacity: 0 }, { duration: 0.8, each: 0.06 });
        return () => struck.forEach((a) => a.cancel());
      });
      return () => mm.revert();
    },
    { scope: caption, dependencies: [focus] },
  );

  return (
    <div className="plate lit w-full p-5 max-md:bg-ink/85 max-md:bg-none md:w-[26rem] md:p-6">
      <div ref={caption}>
        <p className="tnum text-sm text-mist">
          {fmtDate(now.date)}
          <span className="text-fog"> &nbsp;{CATEGORY_LABEL[now.category]}</span>
        </p>
        {/* always three lines tall, or the card jumps as titles change */}
        <div className="d3 mt-2 min-h-[3lh]">
          <h2 className="line-clamp-3">
            <Link href={`/events/${now.slug}`} className="transition-colors hover:text-violet-soft">
              {now.title}
            </Link>
          </h2>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <ButtonLink href={`/events/${now.slug}`} tone="line" className="!min-h-11">
            Open event
          </ButtonLink>
          <a href="#archive" className="link-draw text-mist hover:text-white">
            Jump to the archive
          </a>
        </div>
      </div>
      <div ref={beam} aria-hidden className="beam mt-5" />
    </div>
  );
}

export default function EventsIndex({ events }: { events: EventCard[] }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const archive = useRef<HTMLDivElement>(null);
  const drum = useRef<DrumState>({ p: 0 });
  const flip = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const reveals = useRef<ScrollTrigger[]>([]);
  const turn = useRef<(i: number) => void>(() => {});
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");

  const upcoming = useMemo(() => events.filter((e) => e.upcoming), [events]);
  const past = useMemo(() => events.filter((e) => !e.upcoming), [events]);
  const spun = useMemo(() => events.filter((e) => e.cover).slice(0, DRUM_MAX), [events]);
  const covers = useMemo(() => spun.map((e) => e.cover), [spun]);

  const categories = useMemo(() => {
    const m = new Map<string, number>();
    past.forEach((e) => m.set(e.category, (m.get(e.category) || 0) + 1));
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
  }, [past]);

  const years = useMemo(() => {
    const m = new Map<string, EventCard[]>();
    past.forEach((e) => {
      const y = dateParts(e.date).year;
      m.set(y, [...(m.get(y) || []), e]);
    });
    return Array.from(m.entries()).sort((a, b) => Number(b[0]) - Number(a[0]));
  }, [past]);

  const needle = q.trim().toLowerCase();
  const match = (e: EventCard) => (cat === "all" || e.category === cat) && (!needle || [e.title, e.subtitle, CATEGORY_LABEL[e.category], e.location].some((s) => s.toLowerCase().includes(needle)));
  const shown = past.filter(match).length;

  const span = useMemo(() => {
    const ys = events.map((e) => Number(dateParts(e.date).year));
    return ys.length ? `${Math.min(...ys)} to ${Math.max(...ys)}` : "";
  }, [events]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        if (spun.length) {
          ScrollTrigger.create({
            trigger: track.current,
            start: "top top",
            end: "bottom bottom",
            onUpdate: (s) => {
              drum.current.p = Math.min(1, Math.max(0, (s.progress - 0.04) / 0.92));
              beam.current?.style.setProperty("--p", String(s.progress));
            },
          });
          gsap.to(head.current, { opacity: 0, yPercent: -24, ease: "none", scrollTrigger: { trigger: track.current, start: "top top", end: () => `+=${innerHeight * 1.1}`, scrub: true } });
        }
        // plates rise out of the dark as they arrive; settled before any filter reshuffles them
        const plates = gsap.utils.toArray<HTMLElement>("[data-plate]");
        gsap.set(plates, { visibility: "hidden" });
        reveals.current = plates.map((el) =>
          ScrollTrigger.create({
            trigger: el, start: "top 94%", once: true,
            onEnter: () => {
              el.style.visibility = "";
              enter([el], { transform: "translateY(56px)", opacity: 0 }, { duration: 1.1 });
            },
          }),
        );
        gsap.utils.toArray<HTMLElement>("[data-year]").forEach((el) =>
          gsap.fromTo(el, { yPercent: 12 }, { yPercent: -6, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: lag(0.6) } }),
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const reshuffle = (apply: () => void) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
    reveals.current.forEach((t) => t.kill());
    reveals.current = [];
    const items = gsap.utils.toArray<HTMLElement>("[data-plate]", archive.current);
    gsap.set(items, { clearProps: "opacity,visibility,transform" });
    flip.current = Flip.getState(items, { props: "opacity" });
    apply();
  };

  useLayoutEffect(() => {
    const st = flip.current;
    if (!st) return;
    flip.current = null;
    Flip.from(st, {
      duration: 0.9,
      ease: "power3.inOut",
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.7, delay: 0.3, ease: "expo.out" }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.9, duration: 0.35, ease: "power2.in" }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  }, [q, cat]);

  return (
    <div ref={root}>
      <section data-cursor="drag" aria-label="Events turning on a glass drum">
        <div ref={track} className={clsx("relative", spun.length ? "motion-safe:h-[300svh] md:motion-safe:h-[460svh]" : "")}>
          <div className={clsx("overflow-hidden", spun.length ? "sticky top-0 h-lvh motion-reduce:relative" : "")}>
            {spun.length > 0 && <EventDrum covers={covers} state={drum} onFocus={(i) => turn.current(i)} className="absolute inset-0" />}
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(10_3_32/0.82),transparent_30%,transparent_58%,rgb(10_3_32/0.92)),radial-gradient(70%_60%_at_65%_50%,rgb(111_86_214/0.2),transparent)] max-md:bg-[linear-gradient(to_bottom,rgb(10_3_32/0.9),transparent_26%,transparent_52%,rgb(10_3_32/0.94)_88%)]" />
            <div className={clsx("wrap relative z-10 flex flex-col", spun.length ? "h-full pb-[calc(3.5svh+var(--bar))] pt-[calc(var(--nav-h)+3svh)]" : "pb-16 pt-[calc(var(--nav-h)+12svh)]")}>
              <div ref={head} className="relative isolate">
                <div aria-hidden className="absolute -inset-x-[var(--gutter)] -bottom-20 -top-40 -z-10 bg-[linear-gradient(to_bottom,rgb(10_3_32/0.92)_72%,transparent)] md:hidden" />
                <Type as="h1" lines={["Every event,", "on the record"]} className="d2" share={0.55} now />
                <Enter now how="rise" delay={0.5}>
                  <p className="lede mt-5 max-md:text-[1.05rem]">
                    {events.length} events{span ? `, ${span}` : ""}. Ideathons, seminars, quizzes, visits and competitions run by BVP Optica.
                  </p>
                </Enter>
              </div>
              {spun.length > 0 && (
                <div className="mt-auto flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                  <Front spun={spun} turnRef={turn} beam={beam} />
                  <p aria-hidden className="hidden pb-2 text-mist md:block">Scroll to turn the drum</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {upcoming.length > 0 && (
        <section id="upcoming" aria-labelledby="coming-up" className="wrap relative pt-[7vh] md:pt-[14vh]">
          <Type id="coming-up" lines={["Coming up"]} className="d1" share={0.7} />
          <ul className="mt-[7vh] grid gap-4">
            {upcoming.map((e) => (
              <Upcoming key={e.slug} e={e} />
            ))}
          </ul>
        </section>
      )}

      <section id="archive" aria-labelledby="archive-h" className="relative pb-[8vh] md:pb-[16vh] pt-[9vh] md:pt-[18vh]">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Type id="archive-h" lines={["The archive"]} className="d1" share={0.8} />
            <p className="tnum text-mist">{past.length} past events</p>
          </div>
        </div>
        <div className="wrap parked z-30 mt-[6vh] max-md:!static max-md:!transition-none">
          <div className="tray flex flex-col gap-2 p-2 lg:flex-row lg:items-center lg:justify-between">
            <LiquidGlass />
            <div role="group" aria-label="Category" data-lenis-prevent className="hide-scrollbar flex min-w-0 gap-2 overflow-x-auto rounded-full">
              <button type="button" aria-pressed={cat === "all"} onClick={() => reshuffle(() => setCat("all"))} className={chip(cat === "all")}>
                All
              </button>
              {categories.map(([c, n]) => (
                <button key={c} type="button" aria-pressed={cat === c} onClick={() => reshuffle(() => setCat(c))} className={chip(cat === c)}>
                  {CATEGORY_LABEL[c as keyof typeof CATEGORY_LABEL]} <span className="tnum opacity-60">{n}</span>
                </button>
              ))}
            </div>
            <div className="w-full lg:w-72 lg:shrink-0">
              <label htmlFor="event-search" className="sr-only">
                Search events
              </label>
              <input
                id="event-search"
                type="search"
                value={q}
                onChange={(ev) => reshuffle(() => setQ(ev.target.value))}
                placeholder="Search events"
                className="h-11 w-full rounded-full bg-ink-raised/50 px-4 text-white shadow-[inset_0_0_0_1px_rgb(201_188_250/0.2)] transition-shadow placeholder:text-fog focus:shadow-[inset_0_0_0_1px_var(--color-violet),0_0_34px_-8px_rgb(164_143_245/0.85)]"
              />
            </div>
          </div>
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {shown} events shown
        </p>

        <div ref={archive} className="wrap mt-[8vh]">
          {shown === 0 && (
            <div className="py-10">
              <p className="lede">No events match that search.</p>
              <button type="button" onClick={() => reshuffle(() => (setQ(""), setCat("all")))} className="link-draw mt-5 inline-flex min-h-11 items-center">
                Clear filters
              </button>
            </div>
          )}
          {years.map(([year, list]) => {
            const any = list.some(match);
            return (
              <section key={year} hidden={!any} aria-label={`Events in ${year}`} className="grid gap-x-10 gap-y-5 pb-14 md:grid-cols-[11rem_1fr] md:pb-20">
                <div className="parked self-start [--under:6rem] max-md:!static max-md:!transition-none">
                  <p data-year className="metal lit tnum w-fit font-display text-[3.6rem] font-semibold leading-[0.9] md:text-[4.6rem] tracking-[-0.05em]">{year}</p>
                </div>
                <ul className="grid gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3">
                  {list.map((e) => (
                    <li key={e.slug} data-plate hidden={!match(e)}>
                      <PlateCard e={e} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </section>
    </div>
  );
}
