"use client";

import { useEffect, useRef } from "react";
import type { CutName } from "./cuts";
import { load3d } from "./load";

export type GemHandle = {
  /** 0 to cuts.length - 1; fractions are part-way through regrinding */
  cut(f: number): void;
  /** extra turn in radians, usually fed by scroll */
  turn(y: number, x?: number): void;
};

/** A cut stone. It is only built once the page nears it, and remembers what it was told before that. */
export default function Gem({ cuts = ["brilliant"], handleRef, tilt = 0.72, className }: { cuts?: CutName[]; handleRef?: React.RefObject<GemHandle | null>; tilt?: number; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const key = cuts.join();
  useEffect(() => {
    const el = host.current!;
    let gem: GemHandle | null = null;
    let cut = 0;
    let turn: [number, number] = [0, 0];
    if (handleRef)
      handleRef.current = {
        cut: (f) => void ((cut = f), gem?.cut(f)),
        turn: (y, x = 0) => void ((turn = [y, x]), gem?.turn(y, x)),
      };
    const stop = load3d(() => import("./gem-engine"), (m) => {
      const g = m.mountGem(el, key.split(",") as CutName[], tilt);
      g.cut(cut);
      g.turn(...turn);
      gem = g;
      return g.dispose;
    }, el);
    return () => {
      stop();
      if (handleRef) handleRef.current = null;
    };
  }, [key, handleRef, tilt]);
  return <div ref={host} aria-hidden className={className} />;
}
