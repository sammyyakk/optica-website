import { readFile } from "fs/promises";
import path from "path";

export const OG_DISPLAY = "Archivo";
export const OG_BODY = "Instrument Sans";

/**
 * The site's two typefaces, cut down to one weight each: the image renderer
 * cannot read variable fonts. Archivo is set at the width the headings use.
 */
let fonts: Promise<[Buffer, Buffer]> | undefined;

export function getOgFonts() {
  return (fonts ??= Promise.all([
    readFile(path.join(process.cwd(), "src/lib/og/fonts/Archivo-Display.ttf")),
    readFile(path.join(process.cwd(), "src/lib/og/fonts/InstrumentSans-Text.ttf")),
  ]));
}
