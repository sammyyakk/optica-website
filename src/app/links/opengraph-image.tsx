import { OG_SIZE } from "@/lib/og/template";
import { renderOgImage } from "@/lib/og/render";

export const alt = "BVP Optica links";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default function Image() {
  return renderOgImage({
    art: "fibres",
    title: "All our links",
    description: "Website, socials and contact in one place.",
  });
}
