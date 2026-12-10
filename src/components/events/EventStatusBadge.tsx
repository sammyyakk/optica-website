import type { EventStatus } from "@/lib/events/types";
import { clsx } from "clsx";
import { STATUS_LABEL } from "./lib";

export default function EventStatusBadge({ status, className }: { status: EventStatus; className?: string }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[0.7rem] uppercase tracking-widest",
        status === "completed" ? "border-white/15 text-fog" : "border-violet/50 text-violet",
        className,
      )}
    >
      <span aria-hidden className={clsx("size-1.5 rounded-full", status === "completed" ? "bg-fog" : "bg-violet")} />
      {STATUS_LABEL[status]}
    </span>
  );
}
