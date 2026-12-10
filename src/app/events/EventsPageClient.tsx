"use client";

import EventsIndex from "@/components/events/EventsIndex";
import type { EventCard } from "@/components/events/lib";

export default function EventsPageClient({ events }: { events: EventCard[] }) {
  return (
    <main>
      <EventsIndex events={events} />
    </main>
  );
}
