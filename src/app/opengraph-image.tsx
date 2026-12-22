import { OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og/template";
import { renderOgImage } from "@/lib/og/render";

export const alt = "BVP Optica, the tech chapter at BVCOE Delhi";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgImage({
    art: "lens",
    title: "The tech chapter at BVCOE Delhi",
    description: "AI, ML, cybersecurity, robotics, blockchain, cloud, AR/VR, IoT and optics, all in one student chapter.",
  });
}
