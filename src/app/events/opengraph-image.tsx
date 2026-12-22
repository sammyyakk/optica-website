import { OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og/template";
import { renderOgImage } from "@/lib/og/render";

export const alt = "Events by BVP Optica";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgImage({
    art: "drum",
    title: "Every event, on the record",
    description: "Ideathons, seminars, quizzes, visits and competitions run by BVP Optica.",
  });
}
