import type { ReactNode } from "react";
import { clsx } from "clsx";

/** Pure-CSS infinite ticker. Pauses on hover and under reduced motion. */
export function Marquee({ children, className, speed = 40 }: { children: ReactNode; className?: string; speed?: number }) {
  return (
    <div className={clsx("group/marquee flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]", className)}>
      {[0, 1].map((i) => (
        <div
          key={i}
          aria-hidden={i === 1}
          className="flex shrink-0 min-w-full items-center justify-around gap-12 pr-12 animate-[marquee_var(--d)_linear_infinite] group-hover/marquee:[animation-play-state:paused] motion-reduce:animate-none"
          style={{ ["--d" as string]: `${speed}s` }}
        >
          {children}
        </div>
      ))}
    </div>
  );
}
