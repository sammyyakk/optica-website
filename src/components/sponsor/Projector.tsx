"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { load3d } from "@/components/optics/load";
import { SPONSORS } from "@/lib/sponsors";
import { chime } from "@/lib/sound";

const INVITE = "Your name";
const REEL = SPONSORS.flatMap((s) => [s.name, INVITE]);

/** Brings the brand field to the middle of the screen, letters above it, ready to type in. */
export function askBrand(field: HTMLInputElement | null) {
  field?.focus({ preventScroll: true });
  field?.scrollIntoView({ block: "center" });
}

/**
 * A projector with a name cut into its plate; light pours through the letters. Shows the visitor's
 * brand as they type it, then a sponsor being pointed at (held), and otherwise runs the reel.
 */
export default function Projector({ brand, onBrand, held = null, field, className = "h-[72svh] md:h-[92svh]", children }: { brand: string; onBrand: (v: string) => void; held?: string | null; field?: RefObject<HTMLInputElement | null>; className?: string; children?: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const lamp = useRef<{ name(next: string, live?: boolean): void } | null>(null);
  const typed = brand.trim();
  const now = useRef(REEL[0]);

  useEffect(
    () =>
      load3d(() => import("./projector-engine"), (m) => {
        const p = m.mountProjector(stage.current!, now.current);
        lamp.current = p;
        return () => {
          lamp.current = null;
          p.dispose();
        };
      }, stage.current!),
    [],
  );

  useEffect(() => {
    const set = (name: string, live = false) => {
      now.current = name;
      lamp.current?.name(name, live);
    };
    if (typed) return set(typed, true);
    if (held) return set(held);
    let i = 0;
    const id = window.setInterval(() => set(REEL[++i % REEL.length]), 4600);
    return () => window.clearInterval(id);
  }, [typed, held]);

  return (
    <div className={`relative ${className}`}>
      <div ref={stage} aria-hidden data-cursor="caustic" className="absolute inset-0 font-display" />
      <div className="wrap absolute inset-x-0 bottom-[4svh] flex flex-col items-center gap-5 md:bottom-[7svh]">
        <div className="plate lit w-full max-w-[34rem] [--pad:0.5rem] p-(--pad)">
          <label htmlFor="sponsor-brand" className="sr-only">Your brand</label>
          <input
            ref={field}
            id="sponsor-brand"
            required
            maxLength={28}
            autoComplete="organization"
            value={brand}
            onChange={(e) => {
              chime(e.target.value.length);
              onBrand(e.target.value);
            }}
            placeholder="Type your brand"
            className="fit h-16 w-full bg-ink-deep/75 px-5 text-center font-display text-2xl font-medium tracking-[-0.02em] text-white shadow-[inset_0_0_0_1px_rgb(201_188_250/0.25)] transition-shadow placeholder:text-mist focus:shadow-[inset_0_0_0_1px_var(--color-violet),0_0_44px_-6px_rgb(164_143_245/0.9)] focus:outline-none md:h-[4.5rem] md:text-3xl"
          />
        </div>
        {children}
      </div>
    </div>
  );
}
