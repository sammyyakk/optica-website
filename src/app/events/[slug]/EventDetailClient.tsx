"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useSyncExternalStore } from "react";
import { gsap, MOTION, useGSAP, lag } from "@/lib/motion/gsap";
import { Type } from "@/components/kit/Type";
import { Enter } from "@/components/kit/Enter";
import EventHero from "@/components/events/EventHero";
import EventStatusBadge from "@/components/events/EventStatusBadge";
import EventRegistrationButton from "@/components/events/EventRegistrationButton";
import EventGallery from "@/components/events/EventGallery";
import EventRelated from "@/components/events/EventRelated";
import { CATEGORY_LABEL, STATUS_LABEL, fmtLong, type EventCard } from "@/components/events/lib";
import { todayISO } from "@/components/events/text";
import type { CutName } from "@/components/optics/cuts";
import type { Event, EventCategory, EventStatus } from "@/lib/events/types";

const CUT: Record<EventCategory, CutName> = {
  ideathon: "brilliant",
  seminar: "emerald",
  quiz: "crystal",
  debate: "octahedron",
  visit: "prism",
  competition: "rose",
  exhibition: "brilliant",
};

const noop = () => () => {};

export default function EventDetailClient({ event, relatedEvents }: { event: Event; relatedEvents: EventCard[] }) {
  const root = useRef<HTMLDivElement>(null);
  // the stored status goes stale, so an event is over once its last day has passed
  const last = (event.endDate || event.date).slice(0, 10);
  const over = event.status === "completed" || last < todayISO();
  const done = useSyncExternalStore(noop, () => over, () => over);
  const status: EventStatus = done ? "completed" : event.status;
  const dateText = event.endDate && event.endDate !== event.date ? `${fmtLong(event.date)} to ${fmtLong(event.endDate)}` : fmtLong(event.date);
  const facts = [
    { k: "Date", v: dateText },
    { k: "Time", v: event.time },
    { k: "Location", v: event.location },
    { k: "Status", v: STATUS_LABEL[status] },
  ];
  const gallery = (event.gallery || []).filter(Boolean);
  const highlights = event.highlights || [];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        // a rail of light runs down the highlights; each stands up as it reaches them
        const rail = root.current!.querySelector<HTMLElement>("[data-rail]");
        if (rail) gsap.fromTo(rail, { scaleY: 0 }, { scaleY: 1, ease: "none", transformOrigin: "top", scrollTrigger: { trigger: rail.parentElement, start: "top 70%", end: "bottom 60%", scrub: lag(0.5) } });
        gsap.utils.toArray<HTMLElement>("[data-hl]").forEach((li) => {
          gsap.fromTo(li.querySelector("[data-pin]"), { scale: 0.3, opacity: 0.3 }, { scale: 1, opacity: 1, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: li, start: "top 72%", toggleActions: "play none none reverse" } });
          gsap.fromTo(li.querySelector("[data-text]"), { x: 36, opacity: 0.12 }, { x: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: li, start: "top 88%", end: "top 60%", scrub: lag(0.5) } });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <EventHero title={event.title} cover={event.coverImage || undefined} cut={CUT[event.category]} label={CATEGORY_LABEL[event.category]} status={<EventStatusBadge status={status} />} dateLine={[dateText, event.location].filter(Boolean).join(", ")} />

      <section aria-label="Event facts" className="wrap relative pt-[10vh]">
        <Enter as="dl" how="rise" each={0.09} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.k} className="plate lit p-5 md:p-6">
              <dt className="flex items-center gap-2.5 text-mist">
                <span aria-hidden className="size-1.5 rotate-45 bg-pink-soft shadow-[0_0_10px_2px_rgb(255_143_184/0.8)]" />
                {f.k}
              </dt>
              <dd className="d4 mt-3">{f.v}</dd>
            </div>
          ))}
        </Enter>
      </section>

      <section className="wrap relative grid gap-16 py-[8vh] md:py-[16vh] lg:grid-cols-[1fr_24rem] lg:gap-24">
        <div>
          <Type lines={["What it is"]} className="d2" share={0.55} />
          <Enter how="rise">
            <p className="lede mt-10 max-w-[60ch] whitespace-pre-line">{event.description}</p>
          </Enter>
          {highlights.length > 0 && (
            <div className="mt-[7vh] md:mt-[14vh]">
              <Type lines={["What stood out"]} className="d2" share={0.6} />
              <ol className="relative mt-12 grid gap-9 pl-9 md:gap-11 md:pl-14">
                <span aria-hidden className="absolute bottom-3 left-[0.45rem] top-3 w-px bg-line md:left-[0.7rem]">
                  <span data-rail className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--color-violet),#fff,var(--color-pink))] shadow-[0_0_14px_rgb(164_143_245/0.9)]" />
                </span>
                {highlights.map((h, i) => (
                  <li key={i} data-hl className="relative">
                    <span data-pin aria-hidden className="absolute -left-9 top-[0.55em] size-2.5 rotate-45 bg-white shadow-[0_0_16px_4px_rgb(164_143_245/0.9)] md:-left-14 md:size-3" />
                    <p data-text className="d3 max-w-[30ch]">{h}</p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="plate lit p-6 md:p-7">
            <h2 className="d4">{done ? "Registration" : "Take part"}</h2>
            <div className="mt-5">
              {done ? (
                <p className="text-mist">This event has concluded. Registration is closed.</p>
              ) : (
                <EventRegistrationButton registrationLink={event.registrationLink} registrationOpen={event.registrationOpen} maxParticipants={event.maxParticipants} currentParticipants={event.currentParticipants} />
              )}
            </div>
            {event.tags?.length > 0 && (
              <ul className="mt-7 flex flex-wrap gap-2 border-t border-line pt-6">
                {event.tags.map((t) => (
                  <li key={t} className="rounded-full bg-violet/12 px-2.5 py-1 text-sm text-violet-soft shadow-[inset_0_0_0_1px_rgb(201_188_250/0.28)]">
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </section>

      {gallery.length > 0 && <EventGallery images={gallery} title={event.title} />}

      {event.organizers && event.organizers.length > 0 && (
        <section className="wrap relative py-[8vh] md:py-[16vh]">
          <Type lines={["Run by"]} className="d2" share={0.5} />
          <Enter as="ul" how="rise" each={0.1} className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {event.organizers.map((o, i) => (
              <li key={i} className="plate lit flex items-center gap-4 [--pad:1rem] p-(--pad) md:[--pad:1.25rem]">
                {o.image ? (
                  <span className="relative size-16 fit shrink-0 overflow-hidden shadow-[0_0_30px_-6px_rgb(164_143_245/0.8)]">
                    <Image src={o.image} alt="" fill sizes="64px" className="object-cover" />
                  </span>
                ) : (
                  <span aria-hidden className="flex size-16 shrink-0 items-center fit justify-center bg-ink-raised/60 shadow-[inset_0_0_0_1px_rgb(201_188_250/0.25)]">
                    <span className="metal lit font-display text-3xl font-semibold">{o.name.trim().charAt(0)}</span>
                  </span>
                )}
                <span className="min-w-0">
                  <span className="d4 block">{o.name}</span>
                  <span className="block text-mist">{o.role}</span>
                </span>
              </li>
            ))}
          </Enter>
        </section>
      )}

      {relatedEvents.length > 0 && (
        <section className="wrap relative py-[8vh] md:py-[16vh]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Type lines={["Related events"]} className="d2" share={0.7} />
            <Link href="/events" className="link-draw inline-flex min-h-11 items-center">
              All events
            </Link>
          </div>
          <div className="mt-12">
            <EventRelated events={relatedEvents} />
          </div>
        </section>
      )}
    </div>
  );
}
