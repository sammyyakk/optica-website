"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { clsx } from "clsx";
import { gsap, MOTION, useGSAP } from "@/lib/motion/gsap";
import { RegisterLink } from "./Countdown";

export type Problem = {
  title: string;
  shortDescription: string;
  problemStatement: string;
  objective: string;
  expectedOutcome?: string;
  approachLevels?: { beginner: string; advanced: string };
  deliverables?: string[];
};
export type Track = { title: string; problems: Problem[] };

function Detail({ k, children }: { k: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-violet-soft">{k}</dt>
      <dd className="mt-1 text-mist">{children}</dd>
    </div>
  );
}

/** Tabs for the three tracks; each challenge opens in place. Switching a track deals its challenges in again. */
export default function TrackExplorer({ tracks, registerHref, deadline }: { tracks: Track[]; registerHref: string; deadline: string }) {
  const [active, setActive] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const track = tracks[active];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.fromTo(Array.from(panel.current!.children), { y: 46, autoAlpha: 0, rotateX: -22, transformPerspective: 900, transformOrigin: "50% 0%" }, { y: 0, autoAlpha: 1, rotateX: 0, duration: 1, stagger: 0.09, ease: "expo.out", clearProps: "transform,opacity,visibility" });
      });
      return () => mm.revert();
    },
    { scope: panel, dependencies: [active] },
  );

  const onKey = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (active + d + tracks.length) % tracks.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Tracks" onKeyDown={onKey} className="mb-8 flex flex-wrap gap-2 md:mb-12">
        {tracks.map((t, i) => (
          <button
            key={t.title}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            role="tab"
            id={`track-tab-${i}`}
            aria-selected={i === active}
            aria-controls="track-panel"
            tabIndex={i === active ? 0 : -1}
            type="button"
            onClick={() => setActive(i)}
            className={clsx(
              "lit relative inline-flex min-h-14 items-center gap-3 rounded-full px-6 font-display text-lg font-semibold transition-[background-color,color,box-shadow,scale] duration-300 active:scale-[0.98]",
              i === active
                ? "bg-[linear-gradient(104deg,#fff,#d5cbff_30%,#a48ff5_65%,#ffd3e3)] text-ink shadow-[inset_0_1px_0_#fff,0_10px_34px_-10px_rgb(164_143_245/0.9)]"
                : "bg-ink-raised/50 text-mist shadow-[inset_0_0_0_1px_rgb(201_188_250/0.2)] hover:text-white hover:shadow-[inset_0_0_0_1px_rgb(201_188_250/0.55)]",
            )}
          >
            {t.title}
            <span className="tnum text-sm opacity-60">{t.problems.length}</span>
          </button>
        ))}
      </div>
      <div ref={panel} role="tabpanel" id="track-panel" aria-labelledby={`track-tab-${active}`} className="grid gap-3">
        {track.problems.map((p) => (
          <details key={`${active}-${p.title}`} className="plate lit group">
            <summary className="grid min-h-20 cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-x-6 px-5 py-5 marker:hidden md:px-8 md:py-7 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="d3 block transition-colors duration-500 group-hover:text-violet-soft">{p.title}</span>
                <span className="mt-2 block text-mist">{p.shortDescription}</span>
              </span>
              <span aria-hidden className="relative size-6 transition-transform duration-500 ease-(--ease-out-expo) group-open:rotate-45">
                <span className="absolute inset-x-0 top-1/2 h-px bg-violet-soft" />
                <span className="absolute inset-y-0 left-1/2 w-px bg-violet-soft" />
              </span>
            </summary>
            <div className="px-5 pb-8 md:px-8 md:pb-10">
              <dl className="grid max-w-3xl gap-6">
                <Detail k="Problem">{p.problemStatement}</Detail>
                <Detail k="Objective">{p.objective}</Detail>
                {p.expectedOutcome ? <Detail k="Expected outcome">{p.expectedOutcome}</Detail> : null}
                {p.approachLevels ? (
                  <>
                    <Detail k="Beginner approach">{p.approachLevels.beginner}</Detail>
                    <Detail k="Advanced approach">{p.approachLevels.advanced}</Detail>
                  </>
                ) : null}
                {p.deliverables?.length ? (
                  <Detail k="Deliverables">
                    <ul className="list-disc space-y-1 pl-5">
                      {p.deliverables.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </Detail>
                ) : null}
              </dl>
              <RegisterLink href={registerHref} target={deadline} label="Register for this challenge" className="mt-8" />
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
