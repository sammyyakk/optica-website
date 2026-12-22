import { OG_SIZE } from "@/lib/og/template";
import { renderOgImage } from "@/lib/og/render";

export const alt = "AI Solution Expo by BVP Optica";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default function Image() {
  return renderOgImage({
    art: "slits",
    title: "AI Solution Expo",
    description: "Environment, healthcare and fintech. With the R&D Cell, BVCOE.",
    note: "21 March to 14 April 2026",
  });
}
