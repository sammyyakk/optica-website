import { getAllEvents, getUpcomingEvents } from "@/lib/events/events";
import { toCard } from "@/components/events/lib";
import EventsPageClient from "./EventsPageClient";

export const metadata = {
  title: "Events | BVP Optica",
  description: "Explore our diverse range of events from ideathons and seminars to research visits and competitions.",
};

export default async function EventsPage() {
  const [all, upcoming] = await Promise.all([getAllEvents(), getUpcomingEvents()]);
  const up = new Set(upcoming.map((e) => e.slug));
  // upcoming first (soonest first), the archive keeps newest-first order from the loader
  const events = all.map((e) => toCard(e, up.has(e.slug)));
  const next = events.filter((e) => e.upcoming).sort((a, b) => +new Date(a.date) - +new Date(b.date));
  return <EventsPageClient events={[...next, ...events.filter((e) => !e.upcoming)]} />;
}
