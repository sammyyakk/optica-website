"use client";

import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Clock, MapPin, Activity, Check, UserRound } from "lucide-react";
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
    { k: "Date", v: dateText, Icon: CalendarDays },
    { k: "Time", v: event.time, Icon: Clock },
    { k: "Location", v: event.location, Icon: MapPin },
    { k: "Status", v: STATUS_LABEL[event.status], Icon: Activity },
  ];
  const gallery = (event.gallery || []).filter(Boolean);

  return (
    <div>
      <header className="relative isolate flex min-h-[88svh] flex-col justify-end overflow-hidden pb-12 pt-40 md:pb-20">
        {event.coverImage ? (
          <Image src={event.coverImage} alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
        ) : (
          <div aria-hidden className="absolute inset-0 -z-20 flex items-center overflow-hidden">
            <span className="whitespace-nowrap font-display text-[clamp(8rem,34vw,34rem)] font-bold uppercase leading-none tracking-tighter text-violet/15">{CATEGORY_LABEL[event.category]}</span>
          </div>
        )}
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-void/90 via-void/50 to-void/10" />
        <div aria-hidden className="glow-top pointer-events-none absolute inset-0 -z-10" />
        <div aria-hidden className="glow-corner pointer-events-none absolute inset-0 -z-10" />
        <div className="wrap">
          <Link href="/events" className="link-draw mb-10 inline-flex h-11 items-center font-mono text-xs uppercase tracking-widest">
            ← All events
          </Link>
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-violet/30 bg-violet/[0.08] px-3 py-1 font-mono text-[0.7rem] uppercase tracking-widest text-violet-soft shadow-[0_0_20px_-8px_rgb(164_143_245/0.8)]">{CATEGORY_LABEL[event.category]}</span>
            <EventStatusBadge status={event.status} />
          </div>
          <SplitHeading as="h1" trigger={false} className="h-hero max-w-[18ch] [font-size:clamp(2.75rem,1.2rem+7vw,8rem)]">
            {event.title}
          </SplitHeading>
          {event.subtitle ? <p className="lede mt-8">{event.subtitle}</p> : null}
        </div>
      </header>

      <section aria-label="Event facts" className="relative py-10 md:py-14">
        <Reveal as="dl" stagger={0.08} className="wrap grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(({ k, v, Icon }) => (
            <div key={k} className="card card-lift flex items-start gap-4 p-5">
              <span className="icon-tile shrink-0"><Icon aria-hidden size={22} strokeWidth={1.6} /></span>
              <div className="min-w-0">
                <dt className="font-mono text-xs uppercase tracking-widest text-violet">{k}</dt>
                <dd className="mt-2 font-display text-lg font-semibold leading-tight tracking-tight">{v}</dd>
              </div>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="relative overflow-hidden py-20 md:py-32">
        <div aria-hidden className="glow-corner pointer-events-none absolute inset-0" />
        <div aria-hidden className="glow-mid pointer-events-none absolute inset-0" />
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
                  <h2 className="h-title mb-8">What <span className="text-spectrum">stood out.</span></h2>
                </Reveal>
                <Reveal as="ol" stagger={0.08} className="grid gap-3">
                  {event.highlights.map((h, i) => (
                    <li key={i} className="group card card-lift relative flex items-center gap-4 overflow-hidden p-4 md:p-5">
                      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 origin-left scale-x-0 bg-[linear-gradient(90deg,rgb(164_143_245/0.18),rgb(233_30_99/0.08)_60%,transparent)] transition-transform duration-700 ease-(--ease-out-expo) group-hover:scale-x-100" />
                      <span className="icon-tile !size-11 !rounded-xl shrink-0"><Check aria-hidden size={18} strokeWidth={1.8} /></span>
                      <span className="text-lg leading-snug text-paper">{h}</span>
                      <span aria-hidden className="num-ghost ml-auto hidden text-5xl sm:block">{String(i + 1).padStart(2, "0")}</span>
                    </li>
                  ))}
                </Reveal>
              </div>
            )}
          </div>
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="card relative p-6">
              <div aria-hidden className="glow-top pointer-events-none absolute inset-0 -z-10 rounded-[inherit] opacity-70" />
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
                    <li key={t} className="rounded-full border border-violet/30 bg-violet/[0.08] px-3 py-1 font-mono text-[0.7rem] uppercase tracking-widest text-violet-soft shadow-[0_0_20px_-8px_rgb(164_143_245/0.8)]">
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
        <section className="relative py-20 md:py-32">
          <div className="wrap">
            <Reveal className="mb-10">
              <p className="eyebrow mb-5">Organizers</p>
              <h2 className="h-title">Run <span className="text-spectrum">by.</span></h2>
            </Reveal>
            <Reveal as="ul" stagger={0.08} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {event.organizers.map((o, i) => (
                <li key={i} className="card card-lift flex items-center gap-4 p-5">
                  {o.image ? (
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-full shadow-[0_0_24px_-4px_rgb(164_143_245/0.8)] ring-1 ring-violet/40">
                      <Image src={o.image} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                  ) : (
                    <span className="icon-tile shrink-0"><UserRound aria-hidden size={22} strokeWidth={1.6} /></span>
                  )}
                  <span className="min-w-0">
                    <span className="block font-display text-lg font-semibold">{o.name}</span>
                    <span className="block font-mono text-xs uppercase tracking-widest text-fog">{o.role}</span>
                  </span>
                </li>
              ))}
            </Reveal>
          </div>
        </section>
      )}

      {relatedEvents.length > 0 && (
        <section className="relative overflow-hidden py-20 md:py-32">
          <div aria-hidden className="glow-mid pointer-events-none absolute inset-0" />
          <div className="wrap relative">
            <Reveal className="mb-10 flex items-end justify-between gap-6">
              <div>
                <p className="eyebrow mb-5">Keep going</p>
                <h2 className="h-title">Related <span className="text-spectrum">events.</span></h2>
              </div>
              <Link href="/events" className="link-draw hidden h-11 items-center md:inline-flex">
                All events
              </Link>
            </Reveal>
            <EventRelated events={relatedEvents} />
          </div>
        </section>
      )}
    </div>
  );
}
