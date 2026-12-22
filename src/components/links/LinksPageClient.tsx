"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Logo from "@/components/brand/Logo";
import Gem, { type GemHandle } from "@/components/optics/Gem";
import Silk from "@/components/optics/Silk";
import { whenRevealed } from "@/components/transition/state";
import type { LinkItem } from "@/lib/links/types";
import { gsap } from "@/lib/motion/gsap";
import { mountFibres } from "./fibres";
import LinkCard from "./LinkCard";
import LinkQrCode from "./LinkQrCode";

/** One beam in, one colour out for every link. */
export default function LinksPageClient({ pageUrl, links }: { pageUrl: string; links: LinkItem[] }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stone = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const gem = useRef<GemHandle | null>(null);

  useEffect(() => {
    const rows = Array.from(list.current!.querySelectorAll<HTMLElement>("[data-link]"));
    if (!rows.length) return;
    const f = mountFibres(canvas.current!, root.current!.querySelector("h1")!, stone.current!, rows);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      f.state.grow = 1;
      f.draw();
      return f.dispose;
    }
    f.start();
    let hand = 0; // when someone last pointed at a row
    let next = 0;
    const pick = (i: number) => {
      f.state.focus = i;
      rows.forEach((r, k) => r.toggleAttribute("data-on", k === i));
      if (i >= 0) gem.current?.turn(i * 0.9, (i / rows.length - 0.5) * 0.5);
    };
    // until someone points, the light tries each fibre in turn
    const cycle = gsap.delayedCall(2.6, function turn() {
      if (performance.now() - hand > 4000) pick(next++ % rows.length);
      cycle.restart(true);
    });
    const onOver = (e: Event) => {
      const i = rows.indexOf((e.target as Element).closest<HTMLElement>("[data-link]")!);
      if (i < 0) return;
      hand = performance.now();
      next = i + 1;
      pick(i);
    };
    const el = list.current!;
    el.addEventListener("pointerover", onOver);
    el.addEventListener("focusin", onOver);
    // rows light up as their fibre arrives, and can be tapped the whole time
    const tl = gsap
      .timeline({ paused: true })
      .to(f.state, { grow: 1, duration: 1.5, ease: "power2.inOut" }, 0.1)
      .fromTo(rows, { x: 46, opacity: 0 }, { x: 0, opacity: 1, duration: 0.9, stagger: 0.06, ease: "expo.out", clearProps: "transform,opacity" }, 0.5);
    const cancel = whenRevealed(() => void tl.play());
    return () => {
      cancel();
      tl.kill();
      cycle.kill();
      f.dispose();
      el.removeEventListener("pointerover", onOver);
      el.removeEventListener("focusin", onOver);
    };
  }, [links]);

  return (
    <div ref={root} data-cursor="prism" className="relative isolate min-h-svh overflow-x-clip">
      <Silk />
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 z-[1] size-full" />
      <div className="wrap relative z-[2] grid min-h-svh grid-cols-[minmax(0,1fr)] pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-x-[7vw] md:py-10">
        <header className="flex flex-col items-center md:sticky md:top-10 md:h-[calc(100svh-5rem)] md:items-start md:justify-between">
          <h1>
            <Link href="/" aria-label="BVP Optica, go to the website" className="inline-flex min-h-11 items-center">
              <Logo className="h-7 w-auto md:h-9" />
            </Link>
          </h1>
          <div ref={stone} className="relative size-[min(58vw,30svh)] md:mx-auto md:size-[min(30vw,48svh)]">
            <Gem cuts={["prism"]} handleRef={gem} tilt={0.35} className="absolute inset-0" />
          </div>
          <div className="hidden md:block">
            <LinkQrCode url={pageUrl} />
          </div>
        </header>
        <ul ref={list} className="ml-4 mt-3 flex flex-col gap-2.5 md:ml-0 md:mt-0 md:justify-center md:gap-3">
          {links.map((link, i) => (
            <li key={link.slug} className="flex min-w-0 md:max-h-[8.2rem] md:flex-1">
              <LinkCard link={link} index={i} count={links.length} />
            </li>
          ))}
        </ul>
        <div className="mt-12 flex justify-center md:hidden">
          <LinkQrCode url={pageUrl} />
        </div>
      </div>
    </div>
  );
}
