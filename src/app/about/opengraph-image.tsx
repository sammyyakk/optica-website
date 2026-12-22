import { OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og/template";
import { renderOgImage } from "@/lib/og/render";

export const alt = "About BVP Optica";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgImage({
    art: "prism",
    title: "About BVP Optica",
    description: "From AI and cybersecurity to robotics and optics, through education, innovation and global collaboration.",
  });
}
