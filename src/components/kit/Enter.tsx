"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { enter } from "@/lib/motion/enter";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { whenRevealed } from "@/components/transition/state";

const FROM = {
  rise: { transform: "translateY(48px)", opacity: 0 },
  wipe: { transform: "translateY(40px)", clipPath: "inset(0 0 100% 0)" },
} satisfies Record<string, Keyframe>;

/** One entrance per block. `each` staggers the direct children instead. */
export function Enter({
  children,
  as: Tag = "div",
  how = "rise",
  each = 0,
  now = false,
  delay = 0,
  className,
  ...rest
}: {
  children: ReactNode;
  as?: ElementType;
  how?: keyof typeof FROM;
  each?: number;
  now?: boolean;
  delay?: number;
  className?: string;
  [attr: `data-${string}` | `aria-${string}`]: string | undefined;
}) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const el = ref.current!;
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        let played: Animation[] = [];
        const play = () => {
          el.style.visibility = "visible";
          played = enter(each ? Array.from(el.children) : [el], FROM[how], { duration: 1.3, delay, each });
        };
        const cancel = now ? whenRevealed(play) : undefined;
        if (!now) ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: play });
        return () => {
          cancel?.();
          played.forEach((a) => a.cancel());
        };
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref} data-in="" className={className} {...rest}>
      {children}
    </Tag>
  );
}
