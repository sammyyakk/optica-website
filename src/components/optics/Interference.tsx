"use client";

import { useEffect, useRef } from "react";
import { load3d } from "./load";

export type InterferenceHandle = { mode(m: number): void };

export default function Interference({ handleRef, mode = 0, className }: { handleRef?: React.RefObject<InterferenceHandle | null>; mode?: number; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current!;
    let field: InterferenceHandle | null = null;
    let now = mode;
    if (handleRef) handleRef.current = { mode: (m) => void ((now = m), field?.mode(m)) };
    const stop = load3d(() => import("./interference-engine"), (m) => {
      const f = m.mountInterference(el, now);
      field = f;
      return f.dispose;
    }, el);
    return () => {
      stop();
      if (handleRef) handleRef.current = null;
    };
  }, [handleRef, mode]);
  return <div ref={host} aria-hidden className={className} />;
}
