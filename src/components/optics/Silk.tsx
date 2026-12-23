"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { load3d } from "./load";

const SEEDS: [string, number][] = [["/about", 1.4], ["/events", 3.1], ["/team", 4.6], ["/blog", 6.2], ["/optiarchitects", 7.7], ["/links", 9.3], ["/sponsor", 10.8]];

/** The film and liquid glass behind every page. three.js arrives after the page is readable. */
export default function Silk() {
  const host = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const seed = useRef(0);
  useEffect(() => {
    seed.current = SEEDS.find(([p]) => pathname.startsWith(p))?.[1] ?? 0;
  }, [pathname]);
  useEffect(() => load3d(() => import("./silk-engine"), (m) => m.mountSilk(host.current!, seed)), []);
  return <div ref={host} aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-clip" />;
}
