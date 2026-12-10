import type { EventStatus } from "@/lib/events/types";
import { clsx } from "clsx";
import { STATUS_LABEL } from "./lib";

export default function EventStatusBadge({ status, className }: { status: EventStatus; className?: string }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[0.7rem] uppercase tracking-widest",
        status === "completed" ? "border-white/15 bg-white/[0.04] text-fog" : "border-violet/30 bg-violet/[0.08] text-violet-soft shadow-[0_0_20px_-8px_rgb(164_143_245/0.8)]",
        className,
      )}
    >
      <span aria-hidden className={clsx("size-1.5 rounded-full", status === "completed" ? "bg-fog" : "bg-violet shadow-[0_0_10px_2px_rgb(164_143_245/0.9)]")} />
      {STATUS_LABEL[status]}
    </span>
  );
}
