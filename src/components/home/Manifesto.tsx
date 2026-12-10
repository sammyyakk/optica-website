"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/motion/gsap";

const TEXT =
  "BVP Optica is the tech chapter at Bharati Vidyapeeth's College of Engineering. We build across AI, ML, cybersecurity, robotics, blockchain, cloud, AR/VR, IoT and optics, and we pull every member into a global network of researchers, journals and events.";

export default function Manifesto() {
  const root = useRef<HTMLElement>(null);
  const text = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let split: SplitText | undefined;
        document.fonts.ready.then(() => {
          if (!text.current) return;
          split = SplitText.create(text.current, { type: "words", autoSplit: true });
          gsap.set(text.current, { visibility: "visible" });
          gsap.fromTo(
            split.words,
            { opacity: 0.14 },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.12,
              scrollTrigger: { trigger: root.current, start: "top 65%", end: "bottom 55%", scrub: 0.6 },
            },
          );
        });
        return () => split?.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" className="relative flex min-h-[130svh] items-center py-32">
      <div className="wrap grid md:grid-cols-12">
        <div className="md:col-span-7 md:col-start-6">
          <p className="eyebrow mb-8">Who we are</p>
          <p ref={text} data-split className="font-display text-[clamp(1.75rem,1rem+2.8vw,3.6rem)] font-medium leading-[1.12] tracking-[-0.025em]">
            {TEXT}
          </p>
        </div>
      </div>
    </section>
  );
}
