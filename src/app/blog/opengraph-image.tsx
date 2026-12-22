import { OG_SIZE } from "@/lib/og/template";
import { renderOgImage } from "@/lib/og/render";

export const alt = "The BVP Optica blog";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default function Image() {
  return renderOgImage({
    art: "film",
    title: "Notes from the light",
    description: "Stories, tutorials and event recaps from the people who build BVP Optica.",
  });
}
