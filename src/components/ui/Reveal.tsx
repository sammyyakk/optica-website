"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";

/** Scroll-in for a block: rises once, never hides content when motion is reduced. */
export function Reveal({
  children,
  as: Tag = "div",
  className,
  delay = 0,
  y = 40,
  stagger = 0,
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  delay?: number;
  y?: number;
  /** when > 0 the direct children rise one after another instead of the block */
  stagger?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (stagger > 0) gsap.set(el, { visibility: "visible" });
        const targets = stagger > 0 ? Array.from(el.children) : el;
        gsap.fromTo(
          targets,
          { y, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 1.1,
            delay,
            stagger,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref} data-reveal className={className}>
      {children}
    </Tag>
  );
}

/** Headline that masks in line by line. Re-splits on resize and font load. */
export function SplitHeading({
  children,
  as: Tag = "h2",
  className,
  trigger = true,
  delay = 0,
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** false: play immediately (hero), true: when scrolled into view */
  trigger?: boolean;
  delay?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let split: SplitText | undefined;
        document.fonts.ready.then(() => {
          if (!ref.current) return;
          split = SplitText.create(el, {
            type: "lines",
            mask: "lines",
            linesClass: "split-line",
            autoSplit: true,
            onSplit: (self) => {
              gsap.set(el, { visibility: "visible" });
              return gsap.from(self.lines, {
                yPercent: 115,
                duration: 1.2,
                delay,
                stagger: 0.09,
                ease: "expo.out",
                scrollTrigger: trigger ? { trigger: el, start: "top 88%", once: true } : undefined,
              });
            },
          });
          ScrollTrigger.refresh();
        });
        return () => split?.revert();
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref} data-split className={className}>
      {children}
    </Tag>
  );
}
