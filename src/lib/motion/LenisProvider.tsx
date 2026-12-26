"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { page } from "@/components/optics/rest";
import { gsap, ScrollTrigger } from "./gsap";

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

export function LenisProvider({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const pathname = usePathname();
  const first = useRef(true);

  // Re-measure every trigger once fonts and images have settled.
  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });
    const refresh = () => ScrollTrigger.refresh();
    document.fonts.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => window.removeEventListener("load", refresh);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const instance: Lenis = new Lenis({
      autoRaf: false, lerp: 0.09, smoothWheel: true, anchors: { offset: -90 }, allowNestedScroll: true,
      // a finger already moving the page needs nothing from Lenis, which would look up the style of every parent for each move
      virtualScroll: ({ event }) => !(event.type === "touchmove" && instance.isScrolling === "native" && !instance.isStopped && !instance.isLocked),
    });
    if (matchMedia("(pointer: coarse)").matches)
      // a finger scrolls the page itself: ScrollTrigger hears that on its own, and where the page stands was read when the frame began
      Object.defineProperty(instance, "actualScroll", { get: () => (instance.isScrolling === "smooth" ? window.scrollY : page.y) });
    else instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    // first in the frame: everything drawn after it sees where the page really is
    gsap.ticker.add(tick, false, true);
    gsap.ticker.lagSmoothing(0);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLenis(instance);
    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      setLenis(null);
    };
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    if (lenis) lenis.scrollTo(target ?? 0, { immediate: true, force: true });
    else window.scrollTo(0, target?.offsetTop ?? 0);
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(id);
  }, [pathname, lenis]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
