"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { ButtonLink } from "@/components/ui/Button";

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

function Detail({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="eyebrow mb-2">{k}</dt>
      <dd className="text-mist">{children}</dd>
    </div>
  );
}

export default function TrackExplorer({ tracks, registerHref }: { tracks: Track[]; registerHref: string }) {
  const [active, setActive] = useState(0);
  const track = tracks[active];
  return (
    <div>
      <div role="tablist" aria-label="Tracks" className="mb-10 flex flex-wrap gap-2">
        {tracks.map((t, i) => (
          <button
            key={t.title}
            role="tab"
            id={`track-tab-${i}`}
            aria-selected={i === active}
            aria-controls="track-panel"
            type="button"
            onClick={() => setActive(i)}
            className={clsx(
              "inline-flex h-12 items-center rounded-full border px-6 font-mono text-xs uppercase tracking-widest transition-[background-color,color,border-color,transform] duration-300 active:scale-[0.97]",
              i === active ? "border-violet bg-violet text-void" : "border-white/15 text-mist hover:border-violet/60 hover:text-paper",
            )}
          >
            {t.title}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="track-panel" aria-labelledby={`track-tab-${active}`} className="border-t border-white/10">
        {track.problems.map((p) => (
          <details key={p.title} className="group border-b border-white/10">
            <summary className="grid min-h-16 cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-x-6 py-6 marker:hidden [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block font-display text-2xl font-semibold leading-tight tracking-tight md:text-3xl">{p.title}</span>
                <span className="mt-2 block text-fog">{p.shortDescription}</span>
              </span>
              <span aria-hidden className="font-mono text-xl text-violet transition-transform duration-300 group-open:rotate-45">+</span>
            </summary>
            <div className="pb-10">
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
              <ButtonLink href={registerHref} variant="line" className="mt-8">
                Register for this challenge
              </ButtonLink>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
