import { OG_SIZE } from "@/lib/og/template";
import { renderOgImage } from "@/lib/og/render";

export const alt = "Sponsor BVP Optica";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default function Image() {
  return renderOgImage({
    art: "slits",
    title: "Put your name in the light",
    description: "Sponsor a BVP Optica event at BVCOE Delhi.",
  });
}
