import Link from "next/link";
import { Enter } from "@/components/kit/Enter";
import EventCover from "./EventCover";
import { CATEGORY_LABEL, fmtDate, type EventCard } from "./lib";

export default function EventRelated({ events }: { events: EventCard[] }) {
  if (!events.length) return null;
  return (
    <Enter as="ul" how="rise" each={0.12} className="grid gap-4 md:grid-cols-3">
      {events.map((e) => (
        <li key={e.slug}>
          <Link href={`/events/${e.slug}`} className="plate lit group flex h-full flex-col [--pad:0.75rem] p-(--pad) md:[--pad:0.875rem]">
            <div className={e.cover ? "plate-img relative" : "plate-img relative max-md:hidden"}>
              <EventCover src={e.cover} label={CATEGORY_LABEL[e.category]} sizes="(min-width:768px) 33vw, 100vw" className="aspect-[16/10]" imgClassName="transition-[scale] duration-1000 ease-(--ease-out-expo) group-hover:scale-110" />
              <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-[18deg] bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.4),rgb(255_143_184/0.2),transparent)] opacity-0 transition-[translate,opacity] duration-0 group-hover:translate-x-[520%] group-hover:opacity-100 group-hover:duration-[1100ms]" />
            </div>
            <div className="flex flex-1 flex-col gap-2 px-1.5 pb-3 pt-3 md:pt-5">
              <p className="tnum text-sm text-mist">
                {fmtDate(e.date)}
                <span className="text-fog"> &nbsp;{CATEGORY_LABEL[e.category]}</span>
              </p>
              <h3 className="d4 transition-colors duration-500 group-hover:text-violet-soft">{e.title}</h3>
              {e.subtitle ? <p className="line-clamp-2 text-sm text-fog">{e.subtitle}</p> : null}
            </div>
          </Link>
        </li>
      ))}
    </Enter>
  );
}
