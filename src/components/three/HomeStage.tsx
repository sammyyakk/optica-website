"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import CoreScene from "./Core";
import { sceneState, stageActive } from "@/lib/motion/scene-state";

/** One fixed WebGL canvas for the whole home page. Scroll + pointer write into sceneState. */
export default function HomeStage() {
  const wrap = useRef<HTMLDivElement>(null);
  const [animated, setAnimated] = useState(true);
  const [ok, setOk] = useState(true);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAnimated(!mq.matches);
    try {
      const c = document.createElement("canvas");
      if (!(c.getContext("webgl2") || c.getContext("webgl"))) setOk(false);
    } catch {
      setOk(false);
    }
    const onMove = (e: PointerEvent) => {
      sceneState.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      sceneState.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const off = stageActive.subscribe(setActive);
    return () => {
      window.removeEventListener("pointermove", onMove);
      off();
    };
  }, []);

  if (!ok) return null;
  return (
    <div ref={wrap} aria-hidden className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-700 ${active ? "opacity-100" : "opacity-0"}`}>
      <Canvas
        dpr={[1, 1.5]}
        gl={{ antialias: false, powerPreference: "high-performance", alpha: false }}
        camera={{ position: [0, 0, 7], fov: 38 }}
        frameloop={animated && active ? "always" : "demand"}
      >
        <CoreScene animated={animated} />
      </Canvas>
    </div>
  );
}
