"use client";

import Logo from "@/components/brand/Logo";
import { useRef, type ReactNode } from "react";
import Link from "next/link";
import { gsap, HOVER_MOTION, MOTION, useGSAP } from "@/lib/motion/gsap";
import { Type } from "@/components/kit/Type";
import { Enter } from "@/components/kit/Enter";
import Gem, { type GemHandle } from "@/components/optics/Gem";

/** Greedy line breaks so a title is set large on every screen. */
function breakTitle(title: string, max: number) {
  const lines: string[] = [];
  let line = "";
  for (const w of title.split(/\s+/).filter(Boolean)) {
    if (line && (line + " " + w).length > max) {
      lines.push(line);
      line = w;
    } else line = line ? `${line} ${w}` : w;
  }
  if (line) lines.push(line);
  return lines;
}

const RAYS = [
  { to: "150 0", color: "#a48ff5" },
  { to: "150 12", color: "#ffffff" },
  { to: "150 100", color: "#ff8fb8" },
];
const CRACKS = ["M37 29 L46 44 L41 53 L54 65 L50 80", "M46 44 L58 40 L66 47", "M54 65 L66 68 L71 78", "M41 53 L31 58 L26 68"];

/**
 * Shared shell for 404 / error: with its own small header where the site has none.
 * The picture is an optics bench that has gone out of true: the beam still
 * reaches the stone, but what leaves it goes astray.
 */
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
  const gem = useRef<GemHandle | null>(null);
  const broken = code !== "404";

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const q = <T extends Element = SVGElement>(s: string) => gsap.utils.toArray<T>(s, root.current!);
        gsap.set("[data-rays]", { svgOrigin: "72 48" });

        // the bench lights up: beam arrives, stone appears, rays leave it in the wrong direction
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.fromTo("[data-gem]", { scale: 0.7, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.6 }, 0)
          .fromTo("[data-beam]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: "power3.inOut" }, 0.15)
          .fromTo(q("[data-ray]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.5, stagger: 0.12, ease: "power3.out" }, 0.9);
        if (broken) tl.fromTo(q("[data-crack]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, stagger: 0.1, ease: "power2.out" }, 1.4);

        // searching: the rays sway about the stone and never settle
        gsap.to("[data-rays]", { rotation: 2.4, duration: 3.4, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2 });
        if (broken) {
          const flick = gsap.timeline({ repeat: -1, repeatDelay: 2.2, delay: 2.4 });
          flick.to("[data-beam-glow]", { opacity: 0.1, duration: 0.05 }).to("[data-beam-glow]", { opacity: 1, duration: 0.07 }).to("[data-beam-glow]", { opacity: 0.2, duration: 0.05 }).to("[data-beam-glow]", { opacity: 1, duration: 0.3 });
        }
      });

      mm.add(HOVER_MOTION, () => {
        const el = root.current!;
        const tilt = gsap.quickTo("[data-rays]", "rotation", { duration: 1.4, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          const px = (e.clientX / innerWidth) * 2 - 1;
          const py = (e.clientY / innerHeight) * 2 - 1;
          tilt(py * 7);
          gem.current?.turn(px * 0.7, py * 0.3);
        };
        el.addEventListener("pointermove", move);
        return () => el.removeEventListener("pointermove", move);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const lines = breakTitle(title, 13);
  return (
    <div ref={root} className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-[linear-gradient(180deg,#120339_0%,#08021a_75%)] px-[var(--gutter)] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 50% 46% at 72% 50%, rgb(111 86 214 / 0.34), transparent 70%), radial-gradient(ellipse 40% 30% at 12% 62%, rgb(233 30 99 / 0.1), transparent 70%), repeating-conic-gradient(from 0deg at 72% 50%, rgb(164 143 245 / 0.05) 0deg 1deg, transparent 1deg 14deg)",
        }}
      />
      <header className="flex h-20 [[data-chrome]_&]:invisible shrink-0 items-center">
        <Link href="/" aria-label="BVP Optica home" className="inline-flex min-h-11 items-center">
          <Logo className="h-6 w-auto" />
        </Link>
      </header>

      <div className="mx-auto flex w-full max-w-[104rem] flex-1 flex-col-reverse justify-center gap-6 pb-10 md:grid md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:items-center md:gap-10 md:pb-16">
        <div className="relative z-10">
          <p aria-hidden className="metal lit mb-3 font-display text-[clamp(4.5rem,1.5rem+17vw,11rem)] leading-[0.85] font-[560] tracking-[-0.05em] [font-stretch:108%]">
            {code}
          </p>
          <Type lines={lines} as="h1" className="d2" now share={0.5} lens={false} delay={0.3} />
          <Enter how="rise" now delay={0.8} className="mt-6 max-w-[38ch] md:mt-8">
            <p className="lede">{children}</p>
          </Enter>
          <Enter how="rise" now delay={1} className="mt-8 flex flex-wrap gap-3">
            {actions}
          </Enter>
        </div>

        <div className="relative mx-auto aspect-square w-[min(74vw,19rem)] md:w-[min(46vw,34rem)]" aria-hidden>
          <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 size-full overflow-visible" fill="none" strokeLinecap="round">
            {/* the beam in */}
            <g data-beam-glow>
              <path d="M4 -90 L40 40" pathLength={1} strokeWidth="3.4" stroke="#a48ff5" opacity="0.22" strokeDasharray="1" data-beam />
              <path d="M4 -90 L40 40" pathLength={1} strokeWidth="0.9" stroke="#fff" strokeDasharray="1" data-beam />
            </g>
            {/* what leaves the stone, off axis */}
            <g data-rays style={{ mixBlendMode: "screen" }}>
              {RAYS.map((r) => (
                <g key={r.color}>
                  <path d={`M72 48 L${r.to}`} pathLength={1} stroke={r.color} strokeWidth="2.6" opacity="0.2" strokeDasharray="1" data-ray />
                  <path d={`M72 48 L${r.to}`} pathLength={1} stroke={r.color} strokeWidth="0.55" strokeDasharray="1" data-ray />
                </g>
              ))}
            </g>
          </svg>

          <div data-gem className="absolute inset-[15%]">
            <Gem cuts={[broken ? "crystal" : "brilliant"]} handleRef={gem} className="absolute inset-0" />
            {broken && (
              <svg viewBox="0 0 100 100" className="absolute inset-[-23.5%] size-[147%] overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ mixBlendMode: "screen" }}>
                {CRACKS.map((d) => (
                  <g key={d}>
                    <path d={d} pathLength={1} stroke="#a48ff5" strokeWidth="2.2" opacity="0.4" strokeDasharray="1" data-crack />
                    <path d={d} pathLength={1} stroke="#fff" strokeWidth="0.55" strokeDasharray="1" data-crack />
                  </g>
                ))}
              </svg>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
