"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

/** Shared shell for 404 / error: own tiny header (these render without site chrome). */
export default function StatusScreen({
  code,
  title,
  children,
  actions,
}: {
  code: string;
  title: string;
  children: ReactNode;
  actions: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-status]", { y: 30, autoAlpha: 0, duration: 1, ease: "expo.out" });
        gsap.from("[data-status-item]", { y: 28, autoAlpha: 0, duration: 1, stagger: 0.08, delay: 0.15, ease: "expo.out" });
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <div ref={root} className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-[linear-gradient(180deg,#120339_0%,#08021a_70%)] px-5 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-10">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 55%, rgb(111 86 214 / 0.32), transparent 70%), repeating-conic-gradient(from 0deg at 50% 55%, rgb(164 143 245 / 0.06) 0deg 1deg, transparent 1deg 15deg)",
        }}
      />
      <div aria-hidden className="glow-top pointer-events-none absolute inset-0 -z-10" />
      <div aria-hidden className="glow-corner pointer-events-none absolute inset-0 -z-10" />
      <header className="flex h-20 items-center">
        <Link href="/" aria-label="BVP Optica home" className="inline-flex min-h-11 items-center">
          <Image src="/navbar_logo_light.png" alt="BVP Optica" width={150} height={40} className="h-9 w-auto" priority />
        </Link>
      </header>
      <div className="flex flex-1 items-center justify-center pb-16">
        <div data-status className="card relative w-full max-w-3xl overflow-hidden p-7 sm:p-12">
          <span aria-hidden className="glow-mid pointer-events-none absolute inset-0 -z-10 opacity-80" />
          <p aria-hidden data-status-item className="text-spectrum glow-text font-display text-[clamp(5rem,2rem+18vw,12rem)] leading-[0.85] font-extrabold tracking-[-0.05em]">
            {code}
          </p>
          <p data-status-item className="eyebrow mt-6">{code === "404" ? "Not found" : "Error"}</p>
          <h1 data-status-item className="mt-4 max-w-3xl font-display text-[clamp(1.9rem,1.2rem+3vw,3.5rem)] leading-[1] font-semibold tracking-tight text-paper text-balance">
            {title}
          </h1>
          <p data-status-item className="mt-5 max-w-md text-lg text-mist">{children}</p>
          <div data-status-item className="mt-8 flex flex-wrap gap-3">{actions}</div>
        </div>
      </div>
    </div>
  );
}
