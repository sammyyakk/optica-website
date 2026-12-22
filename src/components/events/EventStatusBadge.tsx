import type { EventStatus } from "@/lib/events/types";
import { clsx } from "clsx";
import { STATUS_LABEL } from "./lib";

/** A small plaque: a lit pin and the status. Completed events sit dim, live ones glow. */
export default function EventStatusBadge({ status, className }: { status: EventStatus; className?: string }) {
  const done = status === "completed";
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-2.5 rounded-full px-3 py-1.5 text-sm font-medium",
        done ? "bg-ink-raised/60 text-fog shadow-[inset_0_0_0_1px_rgb(201_188_250/0.14)]" : "bg-violet/15 text-violet-soft shadow-[inset_0_0_0_1px_rgb(201_188_250/0.45),0_0_26px_-6px_rgb(164_143_245/0.8)]",
        className,
      )}
    >
      <span aria-hidden className={clsx("size-1.5 rotate-45", done ? "bg-fog" : "bg-pink-soft shadow-[0_0_10px_2px_rgb(255_143_184/0.9)]")} />
      {STATUS_LABEL[status]}
    </span>
  );
}
