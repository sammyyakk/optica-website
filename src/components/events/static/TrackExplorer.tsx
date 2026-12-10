"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { Plus } from "lucide-react";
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
              i === active ? "border-violet bg-[linear-gradient(110deg,#6F4CFF,#A48FF5)] text-void shadow-[0_0_24px_-6px_rgb(164_143_245/0.9)]" : "border-violet/30 bg-violet/[0.08] text-mist hover:border-violet/60 hover:text-paper",
            )}
          >
            {t.title}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="track-panel" aria-labelledby={`track-tab-${active}`} className="grid gap-3">
        {track.problems.map((p) => (
          <details key={p.title} className="group card overflow-hidden">
            <summary className="grid min-h-16 cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-x-6 px-5 py-5 marker:hidden md:px-8 md:py-6 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block font-display text-2xl font-semibold leading-tight tracking-tight md:text-3xl">{p.title}</span>
                <span className="mt-2 block text-fog">{p.shortDescription}</span>
              </span>
              <span aria-hidden className="icon-tile !size-10 !rounded-xl transition-transform duration-300 group-open:rotate-45"><Plus size={18} strokeWidth={1.8} /></span>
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
