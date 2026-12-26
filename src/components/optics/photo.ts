import { Texture, type WebGLRenderer } from "three";
import { whenRest } from "./rest";

let queue: Promise<unknown> = Promise.resolve();

/**
 * Loads a photograph as a texture without holding up the page: it is decoded off the main thread,
 * and handed to the graphics chip one at a time while nobody is scrolling.
 * It arrives top row first, so shaders read it with y turned over.
 */
export async function photo(src: string, renderer: WebGLRenderer, setup: (t: Texture<ImageBitmap>) => void, gone: () => boolean) {
  const blob = await (await fetch(src)).blob();
  const t = new Texture(await createImageBitmap(blob, { premultiplyAlpha: "none", colorSpaceConversion: "none" }));
  t.flipY = false;
  t.needsUpdate = true;
  setup(t);
  const turn = queue.then(() => whenRest());
  queue = turn;
  await turn;
  if (gone()) {
    t.image.close();
    return null;
  }
  renderer.initTexture(t);
  return t;
}
