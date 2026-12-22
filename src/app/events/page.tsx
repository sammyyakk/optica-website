import { getAllEvents } from "@/lib/events/events";
import { toCard } from "@/components/events/lib";
import EventsPageClient from "./EventsPageClient";

export const revalidate = 86400;

export const metadata = {
  title: "Events",
  description: "Explore our diverse range of events from ideathons and seminars to research visits and competitions.",
};

export default async function EventsPage() {
  const all = await getAllEvents();
  // the stored status goes stale, so what is upcoming is decided by date against today
  const today = new Date().toISOString().slice(0, 10);
  const events = all.map((e) => toCard(e, e.date.slice(0, 10) >= today));
  const next = events.filter((e) => e.upcoming).sort((a, b) => +new Date(a.date) - +new Date(b.date));
  return <EventsPageClient events={[...next, ...events.filter((e) => !e.upcoming)]} />;
}
