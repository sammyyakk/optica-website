"use client";

import { useSyncExternalStore } from "react";
import { play, setSound, soundOn, unlock, watchSound } from "@/lib/sound";

const BARS = [[5, 0.45], [9, 0.9], [13, 0.6], [17, 0.3]] as const;

/** Four level bars that fall flat when the site is muted. */
export default function SoundToggle() {
  const on = useSyncExternalStore(watchSound, soundOn, () => true);
  const flip = () => {
    if (on) play("off");
    setSound(!on);
    if (on) return;
    unlock();
    play("on");
  };
  return (
    <button type="button" data-sound="none" aria-pressed={on} aria-label="Sound effects" title={on ? "Mute sound effects" : "Turn on sound effects"} onClick={flip} className="btn btn-line !min-h-11 !w-11 shrink-0 !p-0 max-[350px]:!hidden">
      <svg viewBox="0 0 22 22" aria-hidden className="size-[1.375rem]" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        {BARS.map(([x, h]) => (
          <line key={x} x1={x} x2={x} y1="3" y2="19" className="origin-center transition-transform duration-500 ease-(--ease-out-expo)" style={{ transform: `scaleY(${on ? h : 0.06})`, vectorEffect: "non-scaling-stroke" }} />
        ))}
      </svg>
    </button>
  );
}
