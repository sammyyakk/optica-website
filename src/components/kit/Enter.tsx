"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/motion/gsap";
import { whenRevealed } from "@/components/transition/state";

const FROM = {
  rise: { y: 48, opacity: 0 },
  wipe: { clipPath: "inset(0 0 100% 0)", y: 40 },
} satisfies Record<string, gsap.TweenVars>;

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
        gsap.set(el, { visibility: "visible" });
        const tw = gsap.from(each ? Array.from(el.children) : el, {
          ...FROM[how],
          duration: 1.3,
          ease: "expo.out",
          stagger: each,
          delay,
          clearProps: "transform,opacity,clipPath",
          paused: now,
          scrollTrigger: now ? undefined : { trigger: el, start: "top 88%", once: true },
        });
        return now ? whenRevealed(() => tw.play()) : undefined;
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
