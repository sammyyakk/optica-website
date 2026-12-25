"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import { gsap } from "@/lib/motion/gsap";
import { useLenis } from "@/lib/motion/LenisProvider";
import { play } from "@/lib/sound";

/** Full-screen viewer: arrow keys, Escape, swipe, focus kept inside and handed back on close. */
export default function Lightbox({ images, title, index, from, onIndex, onClose }: { images: string[]; title: string; index: number; from: DOMRect | null; onIndex: (i: number) => void; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const n = images.length;
  const dir = useRef(1);
  const first = useRef(true);

  const go = useCallback(
    (d: number) => {
      dir.current = d;
      play("photo");
      onIndex((index + d + n) % n);
    },
    [index, n, onIndex],
  );

  // open: grow out of the thumbnail that was pressed
  useEffect(() => {
    const el = box.current!;
    const opener = document.activeElement as HTMLElement | null;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    el.querySelector<HTMLElement>("[data-close]")?.focus();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const cx = from ? ((from.left + from.width / 2) / innerWidth) * 100 : 50;
      const cy = from ? ((from.top + from.height / 2) / innerHeight) * 100 : 50;
      gsap.fromTo(el, { clipPath: `circle(0% at ${cx}% ${cy}%)` }, { clipPath: `circle(150% at ${cx}% ${cy}%)`, duration: 0.9, ease: "power3.inOut", clearProps: "clipPath" });
    }
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
      opener?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // each photo slides in from the side it was called from
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(stage.current, { x: 70 * dir.current, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: "expo.out" });
  }, [index]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab") {
        const f = Array.from(box.current!.querySelectorAll<HTMLElement>("button:not(:disabled)"));
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [go, onClose]);

  const down = useRef<number | null>(null);

  return (
    <div
      ref={box}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} photos`}
      data-lenis-prevent
      className="fixed inset-0 z-[100] flex touch-pan-y flex-col bg-ink-deep/98"
      onPointerDown={(e) => (down.current = e.clientX)}
      onPointerUp={(e) => {
        if (down.current === null) return;
        const dx = e.clientX - down.current;
        down.current = null;
        if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
      }}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,rgb(111_86_214/0.28),transparent),radial-gradient(40%_40%_at_100%_100%,rgb(233_30_99/0.12),transparent)]" />
      <div className="relative z-10 flex items-center justify-between px-[var(--gutter)] pt-4">
        <p className="tnum text-mist" aria-live="polite">
          {index + 1} of {n}
        </p>
        <button data-close data-sound="close" type="button" onClick={onClose} className="btn btn-line lit !min-h-11 !px-5">
          Close
        </button>
      </div>
      <div className="relative min-h-0 flex-1 p-3 md:p-10">
        <div ref={stage} className="plate relative size-full overflow-hidden">
          <Image key={images[index]} src={images[index]} alt={`${title}, photo ${index + 1}`} fill sizes="100vw" className="object-contain p-1" />
        </div>
      </div>
      <div className="relative z-10 flex justify-center gap-3 pb-5 md:pb-8">
        <button type="button" data-sound="none" onClick={() => go(-1)} className="btn btn-line lit !min-h-12 min-w-28">
          Previous
        </button>
        <button type="button" data-sound="none" onClick={() => go(1)} className="btn btn-line lit !min-h-12 min-w-28">
          Next
        </button>
      </div>
    </div>
  );
}
