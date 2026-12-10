"use client";

import { useEffect, useState } from "react";

/** Live countdown to an ISO instant. Renders a closed notice once the time has passed. */
export default function Countdown({ target, label, closedLabel = "Registration closed" }: { target: string; label: string; closedLabel?: string }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(new Date(target).getTime() - Date.now());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [target]);

  if (left === null) return <div className="h-24" aria-hidden />;
  if (left <= 0) {
    return (
      <div>
        <p className="eyebrow mb-3">{label}</p>
        <p className="font-display text-3xl font-semibold text-paper"><span className="text-spectrum">{closedLabel}</span></p>
      </div>
    );
  }
  const s = Math.floor(left / 1000);
  const cells = [
    ["Days", Math.floor(s / 86400)],
    ["Hours", Math.floor((s % 86400) / 3600)],
    ["Min", Math.floor((s % 3600) / 60)],
    ["Sec", s % 60],
  ] as const;
  return (
    <div>
      <p className="eyebrow mb-3">{label}</p>
      <div className="flex gap-2.5 sm:gap-4" role="timer" aria-label={`${label}: ${cells[0][1]} days ${cells[1][1]} hours`}>
        {cells.map(([k, v]) => (
          <div key={k} className="card min-w-[4.25rem] px-3 py-4 text-center sm:min-w-[6.5rem] sm:px-5 sm:py-6">
            <p className="font-display text-4xl font-bold leading-none tracking-tight text-spectrum glow-text tnum sm:text-6xl">{String(v).padStart(2, "0")}</p>
            <p className="mt-2 font-mono text-[0.65rem] uppercase tracking-widest text-fog">{k}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
