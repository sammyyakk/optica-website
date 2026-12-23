"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { load3d } from "@/components/optics/load";

const toggleFull = () => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())?.catch(() => {});

/** A show for the big screen: runs by itself for as long as the page is open. */
export default function Stage() {
  const room = useRef<HTMLDivElement>(null);
  const [awake, setAwake] = useState(true); // someone is at the controls
  const [full, setFull] = useState(false);

  useEffect(() => load3d(() => import("./stage-engine"), (m) => m.mountStage(room.current!)), []);

  useEffect(() => {
    let idle = 0;
    const stir = () => {
      setAwake(true);
      clearTimeout(idle);
      idle = window.setTimeout(() => setAwake(false), 2500);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "f" && !e.metaKey && !e.ctrlKey && !e.altKey) toggleFull();
    };
    const onFull = () => setFull(!!document.fullscreenElement);
    // keeps the projector from going to sleep; the browser lets go whenever the tab is hidden
    let lock: WakeLockSentinel | undefined;
    let gone = false;
    const hold = async () => {
      if (document.hidden) return;
      try {
        const l = await navigator.wakeLock?.request("screen");
        if (gone) void l?.release();
        else lock = l;
      } catch {}
    };
    stir();
    void hold();
    window.addEventListener("pointermove", stir);
    window.addEventListener("pointerdown", stir);
    window.addEventListener("keydown", onKey);
    document.addEventListener("fullscreenchange", onFull);
    document.addEventListener("visibilitychange", hold);
    return () => {
      gone = true;
      clearTimeout(idle);
      void lock?.release();
      window.removeEventListener("pointermove", stir);
      window.removeEventListener("pointerdown", stir);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("fullscreenchange", onFull);
      document.removeEventListener("visibilitychange", hold);
    };
  }, []);

  return (
    <div className={`fixed inset-0 z-[90] overflow-hidden bg-black ${awake ? "" : "cursor-none"}`} onDoubleClick={toggleFull}>
      <h1 className="sr-only">BVP Optica</h1>
      <div ref={room} aria-hidden className="absolute inset-0" />
      {!full && (
        <div className={`absolute inset-x-0 bottom-8 flex justify-center transition-opacity duration-700 focus-within:opacity-100 ${awake ? "" : "pointer-events-none opacity-0"}`}>
          <Button tone="line" onClick={toggleFull}>Full screen (F)</Button>
        </div>
      )}
    </div>
  );
}
