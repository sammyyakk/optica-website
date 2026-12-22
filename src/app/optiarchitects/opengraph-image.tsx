import { OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og/template";
import { renderOgImage } from "@/lib/og/render";

export const alt = "OptiArchitects, the BVP Optica website team";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgImage({
    art: "rings",
    title: "OptiArchitects",
    description: "The developers and designers behind BVP Optica's website.",
  });
}
