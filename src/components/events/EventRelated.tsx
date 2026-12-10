import Link from "next/link";
import EventCover from "./EventCover";
import { CATEGORY_LABEL, fmtDate, type EventCard } from "./lib";

export default function EventRelated({ events }: { events: EventCard[] }) {
  if (!events.length) return null;
  return (
    <ul className="grid gap-5 md:grid-cols-3">
      {events.map((e) => (
        <li key={e.slug}>
          <Link
            href={`/events/${e.slug}`}
            className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-ink/70 transition-[transform,border-color] duration-300 ease-(--ease-out-expo) hover:-translate-y-1 hover:border-violet/50 active:scale-[0.99]"
          >
            <EventCover src={e.cover} label={CATEGORY_LABEL[e.category]} sizes="(min-width:768px) 33vw, 100vw" className="aspect-[16/10]" imgClassName="transition-transform duration-700 ease-(--ease-out-expo) group-hover:scale-105" />
            <div className="flex flex-1 flex-col gap-3 p-5">
              <p className="font-mono text-xs uppercase tracking-widest text-violet tnum">
                {fmtDate(e.date)} <span className="text-fog">/ {CATEGORY_LABEL[e.category]}</span>
              </p>
              <h3 className="font-display text-xl font-semibold leading-tight tracking-tight">{e.title}</h3>
              {e.subtitle ? <p className="line-clamp-2 text-sm text-mist">{e.subtitle}</p> : null}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
