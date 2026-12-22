/* eslint-disable @next/next/no-img-element -- drawn by the image renderer, not a browser */
import { readFile } from "fs/promises";
import path from "path";
import { OG_BODY, OG_DISPLAY } from "./font";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/jpeg";

/** Stills of the site's own scenes, one per section. */
export type OgArt = "lens" | "prism" | "drum" | "crystal" | "film" | "rings" | "fibres" | "stone" | "slits";

export interface OgProps {
  art: OgArt;
  title: string;
  description?: string;
  /** One quiet line under the description: a date, a category, a byline. */
  note?: string;
  /** A picture from `public`, shown in place of the scene's subject. */
  photo?: string;
}

const MAX_PHOTO_BYTES = 8_000_000;
const METAL = "linear-gradient(104deg, #ffffff 0%, #d9d0ff 22%, #a48ff5 44%, #ffffff 58%, #c9bcfa 74%, #f29abf 90%, #ffffff 100%)";

/** Width over height, from the file header. */
function ratio(file: Buffer) {
  if (file[0] === 0x89) return file.readUInt32BE(16) / file.readUInt32BE(20);
  for (let i = 2; i + 9 < file.length; i += 2 + file.readUInt16BE(i + 2)) {
    const frame = file[i + 1] >= 0xc0 && file[i + 1] <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(file[i + 1]);
    if (frame) return file.readUInt16BE(i + 7) / file.readUInt16BE(i + 5);
  }
  return 4 / 3;
}

async function readPhoto(src: string) {
  if (src.startsWith("http")) return undefined;
  try {
    const file = await readFile(path.join(process.cwd(), "public", src));
    // told from the bytes: some covers carry the wrong extension, and the renderer throws on anything else
    const type = file[0] === 0xff && file[1] === 0xd8 ? "image/jpeg" : file[0] === 0x89 && file[1] === 0x50 ? "image/png" : undefined;
    if (!type || file.byteLength > MAX_PHOTO_BYTES) return undefined;
    const shape = Math.min(Math.max(ratio(file), 0.75), 2.2);
    const width = Math.min(470, 420 * shape);
    return { src: `data:${type};base64,${file.toString("base64")}`, width, height: width / shape };
  } catch {
    return undefined; // a missing cover falls back to the scene
  }
}

const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, s.lastIndexOf(" ", max)).replace(/[\s,.;:]+$/, "")}...` : s);

export async function ogTemplate({ art, title, description, note, photo }: OgProps) {
  const [scene, logo, picture] = await Promise.all([
    readFile(path.join(process.cwd(), "src/lib/og/art", `${art}.jpg`)),
    readFile(path.join(process.cwd(), "public/brand/logo-wide.svg")),
    photo ? readPhoto(photo) : undefined,
  ]);
  const name = clip(title, 100);
  const longest = Math.max(...name.split(/\s+/).map((w) => w.length));
  const size = Math.min(name.length <= 18 ? 108 : name.length <= 34 ? 78 : name.length <= 60 ? 62 : 50, (picture ? 900 : 1080) / longest);

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", backgroundColor: "#0a0320", fontFamily: OG_BODY }}>
      <img src={`data:image/jpeg;base64,${scene.toString("base64")}`} alt="" width={1200} height={630} style={{ position: "absolute", top: 0, left: 0 }} />
      <div
        style={{
          position: "absolute", top: 0, left: 0, width: 1200, height: 630, display: "flex",
          backgroundImage: picture
            ? "linear-gradient(90deg, rgba(6,2,22,0.9), rgba(6,2,22,0.62))"
            : "linear-gradient(90deg, rgba(6,2,22,0.92) 0%, rgba(6,2,22,0.74) 42%, rgba(6,2,22,0) 74%)",
        }}
      />
      {picture && (
        <div style={{ position: "absolute", top: (630 - picture.height) / 2, right: 64, width: picture.width, height: picture.height, display: "flex", padding: 2, borderRadius: 34, backgroundImage: "linear-gradient(150deg, #ffffff, #8f78ee 30%, #2a1566 55%, #ff8fb8)" }}>
          <img src={picture.src} alt="" width={picture.width - 4} height={picture.height - 4} style={{ borderRadius: 32, objectFit: "cover" }} />
        </div>
      )}
      <div style={{ position: "absolute", top: 0, left: 64, width: picture ? 570 : 700, height: 630, display: "flex", flexDirection: "column", justifyContent: "space-between", paddingTop: 56, paddingBottom: 58 }}>
        <img src={`data:image/svg+xml;base64,${logo.toString("base64")}`} alt="" width={336} height={46} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex", fontFamily: OG_DISPLAY, fontSize: size, lineHeight: 1, letterSpacing: "-0.04em", paddingBottom: 10, textWrap: "balance",
              color: "transparent", backgroundClip: "text", backgroundImage: METAL,
            }}
          >
            {name}
          </div>
          {description && (
            <div style={{ display: "flex", marginTop: 18, fontSize: 28, lineHeight: 1.36, color: "#cfc8e6", maxWidth: 620 }}>{clip(description, 135)}</div>
          )}
          {note && <div style={{ display: "flex", marginTop: 18, fontSize: 24, color: "#ffffff" }}>{note}</div>}
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1200, height: 4, display: "flex", backgroundImage: "linear-gradient(90deg, #6f56d6, #a48ff5 30%, #ffffff 52%, #ff8fb8 66%, #e91e63 80%, rgba(233,30,99,0))" }} />
    </div>
  );
}
