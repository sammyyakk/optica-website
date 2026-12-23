import { ImageResponse } from "next/og";
import sharp from "sharp";
import { getOgFonts, OG_BODY, OG_DISPLAY } from "./font";
import { OG_CONTENT_TYPE, OG_SIZE, ogTemplate, type OgProps } from "./template";

/**
 * Sent as a plain (not progressive) JPEG: the renderer only makes PNGs, and at 600 KB and up WhatsApp drops the preview.
 * The ?hash on an image's URL comes from its opengraph-image.tsx alone. After a change here or in the
 * template, edit those files too, or apps that cached the old picture never fetch the new one.
 */
export async function renderOgImage(props: OgProps) {
  const [[display, body], element] = await Promise.all([getOgFonts(), ogTemplate(props)]);
  const png = new ImageResponse(element, {
    ...OG_SIZE,
    fonts: [
      { name: OG_DISPLAY, data: display, style: "normal", weight: 500 },
      { name: OG_BODY, data: body, style: "normal", weight: 400 },
    ],
  });
  const jpeg = await sharp(await png.arrayBuffer()).jpeg({ quality: 84, trellisQuantisation: true, overshootDeringing: true, quantisationTable: 3, chromaSubsampling: "4:4:4" }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": OG_CONTENT_TYPE, "Cache-Control": png.headers.get("Cache-Control") ?? "public, max-age=0, must-revalidate" } });
}
