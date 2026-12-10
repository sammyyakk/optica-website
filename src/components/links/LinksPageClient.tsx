"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { LinkItem } from "@/lib/links/types";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import LinkCard from "./LinkCard";
import LinkQrCode from "./LinkQrCode";

const LightTunnel = dynamic(() => import("./LightTunnel"), { ssr: false });

interface LinksPageClientProps {
  pageUrl: string;
  links: LinkItem[];
}

function canUseWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function LinksPageClient({ pageUrl, links }: LinksPageClientProps) {
  const root = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setLive(!mq.matches && canUseWebGL());
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const list = root.current?.querySelector<HTMLElement>("[data-cards]");
        if (list) gsap.set(list, { visibility: "visible" });
        gsap.from("[data-intro]", { y: 24, autoAlpha: 0, duration: 1, stagger: 0.08 });
        gsap.from("[data-cards] > *", {
          y: 36,
          autoAlpha: 0,
          duration: 1,
          stagger: 0.07,
          delay: 0.25,
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="relative isolate min-h-dvh overflow-hidden bg-[linear-gradient(180deg,#120339_0%,#0a0222_60%,#08021a_100%)] px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))]"
    >
      {/* static fallback, also the base under the canvas */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 50% 38%, rgb(111 86 214 / 0.38), transparent 70%), repeating-conic-gradient(from 0deg at 50% 38%, rgb(164 143 245 / 0.07) 0deg 1.2deg, transparent 1.2deg 16deg)",
        }}
      />
      {live && (
        <div aria-hidden className="absolute inset-0 -z-10">
          <LightTunnel />
        </div>
      )}
      <div aria-hidden className="absolute inset-0 -z-[5] bg-void/35" />
      <div aria-hidden className="glow-top pointer-events-none absolute inset-0 -z-[4]" />
      <div aria-hidden className="glow-corner pointer-events-none absolute inset-0 -z-[4]" />
      <div aria-hidden className="glow-mid pointer-events-none absolute inset-0 -z-[4] opacity-70" />

      <div className="mx-auto flex w-full max-w-[30rem] flex-col items-center">
        <Link href="/" aria-label="BVP Optica home" className="mt-2 inline-flex min-h-11 items-center" data-intro>
          <Image src="/navbar_logo_light.png" alt="BVP Optica" width={150} height={40} className="h-9 w-auto" priority />
        </Link>

        <div className="mt-8 text-center" data-intro>
          <p className="eyebrow justify-center text-violet">Links</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-paper">BVP <span className="text-spectrum glow-text">Optica</span></h1>
          <p className="mx-auto mt-3 max-w-xs text-mist">Everything you need, one tap away.</p>
        </div>

        <div className="mt-8" data-intro>
          <LinkQrCode url={pageUrl} />
        </div>

        <ul data-cards data-reveal className="mt-8 flex w-full flex-col gap-3">
          {links.map((link, index) => (
            <li key={link.slug}>
              <LinkCard link={link} index={index} />
            </li>
          ))}
        </ul>

        <p className="mt-10 text-center font-mono text-xs uppercase tracking-[0.14em] text-fog">
          Scan the QR code to share this page
        </p>
      </div>
    </div>
  );
}
