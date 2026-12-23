"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP, lag } from "@/lib/motion/gsap";

const TEXT =
  "We build across AI, ML, cybersecurity, robotics, blockchain, cloud, AR/VR, IoT and optics, and we pull every member into a global network of researchers, journals and events.";

/** A band of light reads across the paragraph as it scrolls. */
export default function Statement() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.fromTo(
          "[data-w]",
          { color: "rgb(201 188 250 / 0.16)" },
          { keyframes: { color: ["rgb(201 188 250 / 0.16)", "#ff8fb8", "#A48FF5", "#ffffff"] }, ease: "none", stagger: 0.14, duration: 1, scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 65%", scrub: lag(0.4) } },
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <section data-cursor="wave" ref={root} className="relative pb-[12vh] md:pb-[24vh] pt-[7vh] md:pt-[14vh]">
      <p className="wrap font-display text-[clamp(1.7rem,4.3vw,5.2rem)] font-medium leading-[1.08] tracking-[-0.035em]">
        {TEXT.split(" ").map((w, i) => (
          <span key={i} data-w>{w} </span>
        ))}
      </p>
    </section>
  );
}
