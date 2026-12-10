"use client";

import Image from "next/image";
import Link from "next/link";
import { Reveal, SplitHeading } from "@/components/ui/Reveal";
import EventStatusBadge from "@/components/events/EventStatusBadge";
import EventRegistrationButton from "@/components/events/EventRegistrationButton";
import EventGallery from "@/components/events/EventGallery";
import EventRelated from "@/components/events/EventRelated";
import { CATEGORY_LABEL, STATUS_LABEL, fmtLong, type EventCard } from "@/components/events/lib";
import type { Event } from "@/lib/events/types";

export default function EventDetailClient({ event, relatedEvents }: { event: Event; relatedEvents: EventCard[] }) {
  const done = event.status === "completed";
  const dateText = event.endDate && event.endDate !== event.date ? `${fmtLong(event.date)} to ${fmtLong(event.endDate)}` : fmtLong(event.date);
  const facts = [
    { k: "Date", v: dateText },
    { k: "Time", v: event.time },
    { k: "Location", v: event.location },
    { k: "Status", v: STATUS_LABEL[event.status] },
  ];
  const gallery = (event.gallery || []).filter(Boolean);

  return (
    <main>
      <header className="relative isolate flex min-h-[88svh] flex-col justify-end overflow-hidden bg-ink-deep pb-12 pt-40 md:pb-20">
        {event.coverImage ? (
          <Image src={event.coverImage} alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
        ) : (
          <div aria-hidden className="absolute inset-0 -z-20 flex items-center overflow-hidden bg-ink">
            <span className="whitespace-nowrap font-display text-[clamp(8rem,34vw,34rem)] font-bold uppercase leading-none tracking-tighter text-violet/10">{CATEGORY_LABEL[event.category]}</span>
          </div>
        )}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-void via-void/70 to-void/20" />
        <div className="wrap">
          <Link href="/events" className="link-draw mb-10 inline-flex h-11 items-center font-mono text-xs uppercase tracking-widest">
            ← All events
          </Link>
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-violet">{CATEGORY_LABEL[event.category]}</span>
            <EventStatusBadge status={event.status} />
          </div>
          <SplitHeading as="h1" trigger={false} className="h-hero max-w-[18ch] [font-size:clamp(2.75rem,1.2rem+7vw,8rem)]">
            {event.title}
          </SplitHeading>
          {event.subtitle ? <p className="lede mt-8">{event.subtitle}</p> : null}
        </div>
      </header>

      <section aria-label="Event facts" className="border-y border-white/10 bg-void">
        <dl className="wrap grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.k} className="border-b border-white/10 py-6 last:border-b-0 sm:border-b-0 lg:pr-6">
              <dt className="eyebrow mb-3">{f.k}</dt>
              <dd className="font-display text-xl font-semibold leading-tight tracking-tight">{f.v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="relative overflow-hidden bg-void py-20 md:py-32">
        <div aria-hidden className="glow-corner pointer-events-none absolute inset-0" />
        <div className="wrap relative grid gap-16 lg:grid-cols-[1fr_22rem] lg:gap-24">
          <div>
            <Reveal>
              <p className="eyebrow mb-5">About</p>
              <h2 className="h-title mb-8">What it <span className="text-spectrum">is.</span></h2>
              <p className="max-w-[62ch] whitespace-pre-line text-lg leading-relaxed text-mist">{event.description}</p>
            </Reveal>
            {event.highlights?.length > 0 && (
              <div className="mt-20">
                <Reveal>
                  <p className="eyebrow mb-5">Highlights</p>
                  <h2 className="h-title mb-8">What stood out.</h2>
                </Reveal>
                <Reveal as="ol" stagger={0.08} className="border-t border-white/10">
                  {event.highlights.map((h, i) => (
                    <li key={i} className="grid grid-cols-[3.5rem_1fr] items-baseline gap-4 border-b border-white/10 py-5 md:grid-cols-[5rem_1fr]">
                      <span className="font-mono text-sm text-violet tnum">{String(i + 1).padStart(2, "0")}</span>
                      <span className="text-lg leading-snug text-paper">{h}</span>
                    </li>
                  ))}
                </Reveal>
              </div>
            )}
          </div>
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[var(--radius-card)] border border-white/10 bg-ink/70 p-6">
              <p className="eyebrow mb-4">{done ? "Registration" : "Take part"}</p>
              {done ? (
                <p className="text-mist">This event has concluded. Registration is closed.</p>
              ) : (
                <EventRegistrationButton
                  registrationLink={event.registrationLink}
                  registrationOpen={event.registrationOpen}
                  maxParticipants={event.maxParticipants}
                  currentParticipants={event.currentParticipants}
                />
              )}
              {event.tags?.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-6">
                  {event.tags.map((t) => (
                    <li key={t} className="rounded-full border border-white/15 px-3 py-1 font-mono text-[0.7rem] uppercase tracking-widest text-mist">
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </section>

      {gallery.length > 0 && <EventGallery images={gallery} title={event.title} />}

      {event.organizers && event.organizers.length > 0 && (
        <section className="bg-void py-20 md:py-32">
          <div className="wrap">
            <Reveal className="mb-10">
              <p className="eyebrow mb-5">Organizers</p>
              <h2 className="h-title">Run by.</h2>
            </Reveal>
            <ul className="grid gap-px border-t border-white/10 sm:grid-cols-2 lg:grid-cols-3">
              {event.organizers.map((o, i) => (
                <li key={i} className="flex items-center gap-4 border-b border-white/10 py-5">
                  {o.image ? (
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-full border border-white/10">
                      <Image src={o.image} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                  ) : null}
                  <span>
                    <span className="block font-display text-lg font-semibold">{o.name}</span>
                    <span className="block font-mono text-xs uppercase tracking-widest text-fog">{o.role}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {relatedEvents.length > 0 && (
        <section className="surface-ink relative py-20 md:py-32">
          <div className="wrap">
            <Reveal className="mb-10 flex items-end justify-between gap-6">
              <div>
                <p className="eyebrow mb-5">Keep going</p>
                <h2 className="h-title">Related events.</h2>
              </div>
              <Link href="/events" className="link-draw hidden h-11 items-center md:inline-flex">
                All events
              </Link>
            </Reveal>
            <EventRelated events={relatedEvents} />
          </div>
        </section>
      )}
    </main>
  );
}
