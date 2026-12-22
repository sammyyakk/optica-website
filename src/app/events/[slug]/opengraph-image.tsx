import { OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og/template";
import { renderOgImage } from "@/lib/og/render";
import { getAllEvents, getEventBySlug } from "@/lib/events/events";
import { fmtDate } from "@/components/events/lib";

export const alt = "An event by BVP Optica";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export async function generateStaticParams() {
  return (await getAllEvents()).map(({ slug }) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const event = await getEventBySlug((await params).slug);
  if (!event) return renderOgImage({ art: "crystal", title: "Event not found" });
  return renderOgImage({
    art: "crystal",
    title: event.title,
    description: event.coverImage ? undefined : event.subtitle,
    note: fmtDate(event.date),
    photo: event.coverImage,
  });
}
