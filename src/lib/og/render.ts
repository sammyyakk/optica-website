import { ImageResponse } from "next/og";
import { getOgFonts, OG_BODY, OG_DISPLAY } from "./font";
import { OG_SIZE, ogTemplate, type OgProps } from "./template";

export async function renderOgImage(props: OgProps) {
  const [[display, body], element] = await Promise.all([getOgFonts(), ogTemplate(props)]);
  return new ImageResponse(element, {
    ...OG_SIZE,
    fonts: [
      { name: OG_DISPLAY, data: display, style: "normal", weight: 500 },
      { name: OG_BODY, data: body, style: "normal", weight: 400 },
    ],
  });
}
