"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "@/lib/motion/gsap";
import { setCovered } from "./state";
import { play } from "@/lib/sound";

/** Catches in-site link clicks, covers the page, navigates, then opens on the new route. */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const host = useRef<HTMLDivElement>(null);
  const reveal = useRef<(() => void) | null>(null);
  const busy = useRef(false);
  const target = useRef(""); // where the page change in progress is going
  const pushed = useRef(false);
  const liquid = useRef<typeof import("./liquid") | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href || a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
      const url = new URL(a.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      if (url.pathname.startsWith("/api") || /\.\w+$/.test(url.pathname) || a.dataset.transition === "off") return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault(); // next/link stands down when the event is already handled
      const href = url.pathname + url.search + url.hash;
      if (busy.current) {
        // the latest click wins: redirect a cover still closing, otherwise go at once under the open sheet
        if (href === target.current) return;
        target.current = href;
        if (pushed.current) return router.push(href);
        router.prefetch(href);
        return liquid.current?.name(url.pathname);
      }
      busy.current = true;
      target.current = href;
      pushed.current = false;
      router.prefetch(href);
      const built = liquid.current?.flood(host.current!, url.pathname, { x: e.clientX || innerWidth / 2, y: e.clientY || innerHeight / 2 });
      if (!built) {
        busy.current = false;
        return router.push(href);
      }

      setCovered(true);
      play("leave");
      const safety = gsap.delayedCall(9, () => reveal.current?.());
      reveal.current = () => {
        reveal.current = null;
        safety.kill();
        play("arrive");
        gsap.delayedCall(0.45, () => setCovered(false));
        built.reveal().then(() => (busy.current = false));
      };
      built.cover.eventCallback("onComplete", () => {
        pushed.current = true;
        router.push(target.current);
      });
    };
    window.addEventListener("click", onClick, true);
    // fetched once the page has settled; a click before that simply navigates
    const idle = setTimeout(() => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      import("./liquid").then((m) => {
        liquid.current = m;
        m.warm();
      }, () => {});
    }, 1800);
    return () => {
      clearTimeout(idle);
      window.removeEventListener("click", onClick, true);
    };
  }, [router]);

  // the new route has committed: give it a beat to lay out, then open
  useEffect(() => {
    if (!reveal.current) return;
    const id = setTimeout(() => reveal.current?.(), 180);
    return () => clearTimeout(id);
  }, [pathname]);

  return (
    <>
      {children}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[200] overflow-hidden">
        <div ref={host} className="absolute inset-0" />
      </div>
    </>
  );
}
