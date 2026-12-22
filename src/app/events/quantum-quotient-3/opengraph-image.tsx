import { OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og/template";
import { renderOgImage } from "@/lib/og/render";

export const alt = "Quantum Quotient 3.0, a quiz by BVP Optica";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgImage({
    art: "stone",
    title: "Quantum Quotient 3.0",
    description: "The optics and photonics quiz. 30 questions in 30 minutes.",
    note: "27 March 2026",
  });
}
