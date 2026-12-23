"use client";

import { useSyncExternalStore } from "react";
import { ButtonLink } from "@/components/ui/Button";

const noop = () => () => {};
const tickEverySecond = (cb: () => void) => {
  const t = setInterval(cb, 1000);
  return () => clearInterval(t);
};
const when = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

/** True once the instant has passed. Read at render time, so a stale build still tells the truth. */
export function useClosed(target: string) {
  const t = new Date(target).getTime();
  return useSyncExternalStore(noop, () => Date.now() > t, () => Date.now() > t);
}

/** The register action while open; a plain link to the same page once the deadline has passed. */
export function RegisterLink({ href, target, label = "Register now", closedLabel = "View on Unstop", className }: { href: string; target: string; label?: string; closedLabel?: string; className?: string }) {
  const closed = useClosed(target);
  return (
    <ButtonLink href={href} tone={closed ? "line" : "light"} className={className}>
      {closed ? closedLabel : label}
    </ButtonLink>
  );
}

/** Live countdown to an ISO instant. Once it has passed it says so, with the date. */
export default function Countdown({ target, label, closedLabel = "Registration closed" }: { target: string; label: string; closedLabel?: string }) {
  // the snapshot is the current second; -1 means "not known yet" on the server
  const sec = useSyncExternalStore(tickEverySecond, () => Math.floor(Date.now() / 1000), () => -1);
  if (sec < 0) return <div className="h-28" aria-hidden />;
  const left = Math.floor(new Date(target).getTime() / 1000) - sec;

  if (left <= 0) {
    return (
      <div className="plate lit flex w-fit max-w-full items-center gap-4 px-5 py-4 md:px-7 md:py-5">
        <span aria-hidden className="size-2.5 shrink-0 rotate-45 bg-fog" />
        <div>
          <p className="d4 text-white">{closedLabel}</p>
          <p className="tnum text-mist">Closed on {when(target)}</p>
        </div>
      </div>
    );
  }
  const cells = [
    ["Days", Math.floor(left / 86400)],
    ["Hours", Math.floor((left % 86400) / 3600)],
    ["Minutes", Math.floor((left % 3600) / 60)],
    ["Seconds", left % 60],
  ] as const;
  return (
    <div>
      <p className="mb-3 text-mist">{label}</p>
      <div className="flex gap-2 sm:gap-3" role="timer" aria-label={`${label}: ${cells[0][1]} days ${cells[1][1]} hours`}>
        {cells.map(([k, v]) => (
          <div key={k} className="plate lit min-w-[4.4rem] px-3 py-3.5 text-center sm:min-w-[6.5rem] sm:px-5 sm:py-5">
            <p className="metal lit tnum font-display text-4xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">{String(v).padStart(2, "0")}</p>
            <p className="mt-2 text-xs text-mist sm:text-sm">{k}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
