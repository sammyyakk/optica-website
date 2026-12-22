import { createFoam, type FoamOptions, type FoamScene } from "./scene";

export type FoamMessage =
  | { type: "init"; canvas: OffscreenCanvas; opts: FoamOptions }
  | { type: "resize"; width: number; height: number; dpr: number }
  | { type: "progress"; value: number }
  | { type: "run"; value: boolean }
  | { type: "stats" };

let foam: FoamScene | undefined;

self.onmessage = (e: MessageEvent<FoamMessage>) => {
  const m = e.data;
  if (m.type === "init") {
    try {
      foam = createFoam(m.canvas, m.opts);
      self.postMessage("ready");
    } catch {
      self.postMessage("failed");
    }
  } else if (m.type === "resize") foam?.resize(m.width, m.height, m.dpr);
  else if (m.type === "progress") foam?.setProgress(m.value);
  else if (m.type === "run") foam?.setRunning(m.value);
  else if (m.type === "stats") self.postMessage(foam?.stats());
};
