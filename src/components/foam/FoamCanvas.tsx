"use client";

import { useEffect, useRef } from "react";
import type { FoamScene } from "./scene";
import type { FoamMessage } from "./foam.worker";

export type FoamHandle = { progress(p: number): void; run(on: boolean): void };

/** Mounts the foam off the main thread when the browser allows it, on it otherwise. */
export default function FoamCanvas({ handle, className }: { handle?: React.RefObject<FoamHandle | null>; className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dead = false;
    let worker: Worker | undefined;
    let local: FoamScene | undefined;
    let wanted = true;
    let canvas: HTMLCanvasElement;

    const mount = () => {
      canvas = document.createElement("canvas");
      canvas.className = "absolute inset-0 size-full opacity-0 transition-opacity duration-1000";
      el.replaceChildren(canvas);
    };
    const opts = () => ({
      width: el.clientWidth,
      height: el.clientHeight,
      dpr: devicePixelRatio || 1,
      mobile: innerWidth < 768,
      still,
    });
    const send = (m: FoamMessage, transfer?: Transferable[]) => worker?.postMessage(m, transfer ?? []);
    const sync = () => {
      const on = wanted && !document.hidden;
      if (worker) send({ type: "run", value: on });
      else local?.setRunning(on);
    };
    const show = () => {
      canvas.style.opacity = "1";
      sync();
    };
    const runLocal = async () => {
      worker?.terminate();
      worker = undefined;
      const { createFoam } = await import("./scene");
      if (dead) return;
      mount();
      try {
        local = createFoam(canvas, opts());
        show();
      } catch {
        el.replaceChildren(); // no WebGL: the ink background stands on its own
      }
    };

    mount();
    if ("transferControlToOffscreen" in canvas! && typeof Worker !== "undefined") {
      worker = new Worker(new URL("./foam.worker.ts", import.meta.url), { type: "module" });
      worker.onmessage = (e) => {
        if (e.data === "ready") show();
        else if (e.data === "failed") runLocal();
      };
      worker.onerror = () => runLocal();
      const off = canvas!.transferControlToOffscreen();
      send({ type: "init", canvas: off, opts: opts() }, [off]);
    } else runLocal();

    if (handle)
      handle.current = {
        progress(p) {
          if (worker) send({ type: "progress", value: p });
          else local?.setProgress(p);
        },
        run(on) {
          wanted = on;
          sync();
        },
      };

    let w = el.clientWidth;
    let h = el.clientHeight;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === w && Math.abs(el.clientHeight - h) < 90) return; // ignore mobile URL bar
      w = el.clientWidth;
      h = el.clientHeight;
      if (!w || !h) return;
      if (worker) send({ type: "resize", width: w, height: h, dpr: devicePixelRatio });
      else local?.resize(w, h, devicePixelRatio);
    });
    ro.observe(el);
    document.addEventListener("visibilitychange", sync);

    return () => {
      dead = true;
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
      worker?.terminate();
      local?.dispose();
      if (handle) handle.current = null;
    };
  }, [handle]);

  return <div ref={host} aria-hidden className={className} />;
}
