import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import EventCover from "./EventCover";
import { CATEGORY_LABEL, fmtDate, type EventCard } from "./lib";

export default function EventRelated({ events }: { events: EventCard[] }) {
  if (!events.length) return null;
  return (
    <Reveal as="ul" stagger={0.1} className="grid gap-5 md:grid-cols-3">
      {events.map((e) => (
        <li key={e.slug}>
          <Link href={`/events/${e.slug}`} className="group card card-lift flex h-full flex-col overflow-hidden active:scale-[0.99]">
            <div className="p-2 pb-0">
              <EventCover src={e.cover} label={CATEGORY_LABEL[e.category]} sizes="(min-width:768px) 33vw, 100vw" className="aspect-[16/10] rounded-[14px]" imgClassName="transition-transform duration-700 ease-(--ease-out-expo) group-hover:scale-[1.04]" />
            </div>
            <div className="flex flex-1 flex-col gap-3 p-5">
              <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-violet tnum">
                <CalendarDays aria-hidden size={14} strokeWidth={1.6} />
                {fmtDate(e.date)} <span className="text-fog">/ {CATEGORY_LABEL[e.category]}</span>
              </p>
              <h3 className="font-display text-xl font-semibold leading-tight tracking-tight">{e.title}</h3>
              {e.subtitle ? <p className="line-clamp-2 text-sm text-mist">{e.subtitle}</p> : null}
            </div>
          </Link>
        </li>
      ))}
    </Reveal>
  );
}
