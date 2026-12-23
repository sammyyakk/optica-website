import { OG_SIZE } from "@/lib/og/template";
import { renderOgImage } from "@/lib/og/render";

export const alt = "The team behind BVP Optica";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default function Image() {
  return renderOgImage({
    art: "crystal",
    title: "The people behind the light",
    description: "The students leading BVP Optica's workshops, events and community.",
  });
}
