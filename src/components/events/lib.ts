import type { Event, EventCategory } from "@/lib/events/types";

/** Slim, serialisable event shape handed from server pages to client components. */
export type EventCard = {
  slug: string;
  title: string;
  subtitle: string;
  date: string;
  time: string;
  location: string;
  category: EventCategory;
  cover: string;
  upcoming: boolean;
  status: Event["status"];
  registrationOpen: boolean;
  registrationLink: string;
};

export function toCard(e: Event, upcoming: boolean): EventCard {
  return {
    slug: e.slug,
    title: e.title,
    subtitle: e.subtitle,
    date: e.date,
    time: e.time,
    location: e.location,
    category: e.category,
    cover: e.coverImage || "",
    upcoming,
    status: e.status,
    registrationOpen: !!e.registrationOpen,
    registrationLink: e.registrationLink && e.registrationLink !== "#" ? e.registrationLink : "",
  };
}

export const CATEGORY_LABEL: Record<EventCategory, string> = {
  ideathon: "Ideathon",
  seminar: "Seminar",
  quiz: "Quiz",
  debate: "Debate",
  visit: "Visit",
  competition: "Competition",
  exhibition: "Exhibition",
};

export const STATUS_LABEL = { upcoming: "Upcoming", ongoing: "Ongoing", completed: "Completed" } as const;

const piece = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" });
const [DAY, MONTH, YEAR] = [piece({ day: "2-digit" }), piece({ month: "short" }), piece({ year: "numeric" })];
const parts = (iso: string) => {
  const d = new Date(iso);
  return { day: DAY.format(d), month: MONTH.format(d), year: YEAR.format(d) };
};

export const dateParts = parts;
export const fmtDate = (iso: string) => {
  const p = parts(iso);
  return `${p.day} ${p.month} ${p.year}`;
};
export const fmtLong = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
