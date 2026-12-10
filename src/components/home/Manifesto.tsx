"use client";

import { useRef } from "react";
import { gsap, SplitText, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";

const TEXT =
  "BVP Optica is the tech chapter at Bharati Vidyapeeth's College of Engineering. We build across AI, ML, cybersecurity, robotics, blockchain, cloud, AR/VR, IoT and optics, and we pull every member into a global network of researchers, journals and events.";

export default function Manifesto() {
  const root = useRef<HTMLElement>(null);
  const text = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Pin is created synchronously so every trigger below it measures the pin spacing.
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=140%",
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
            refreshPriority: 2,
          },
        });
        let split: SplitText | undefined;
        let cancelled = false;
        document.fonts.ready.then(() => {
          if (cancelled || !text.current) return;
          split = SplitText.create(text.current, { type: "words", aria: "none" });
          gsap.set(text.current, { visibility: "visible" });
          const KEY = /^(AI|ML|optics|robotics|global|network|Optica)/i;
          split.words.forEach((w) => {
            if (KEY.test((w as HTMLElement).textContent ?? "")) (w as HTMLElement).classList.add("kw");
          });
          tl.fromTo(split.words, { opacity: 0.12, filter: "blur(3px)" }, { opacity: 1, filter: "blur(0px)", ease: "none", stagger: 0.1 }, 0);
          tl.fromTo(".kw", { color: "#ffffff", textShadow: "0 0 0 rgba(164,143,245,0)" }, { color: "#c9bcfa", textShadow: "0 0 28px rgba(164,143,245,0.9)", ease: "none", stagger: 0.1 }, 0.15);
          ScrollTrigger.refresh();
        });
        return () => {
          cancelled = true;
          split?.revert();
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" className="relative flex min-h-[100svh] items-center py-28">
      <div aria-hidden className="glow-mid pointer-events-none absolute inset-0" />
      <div className="wrap relative grid md:grid-cols-12">
        <div className="md:col-span-7 md:col-start-6">
          <p className="eyebrow mb-8">Who we are</p>
          <p ref={text} data-split aria-label={TEXT} className="font-display text-[clamp(1.75rem,1rem+2.8vw,3.6rem)] font-medium leading-[1.12] tracking-[-0.025em]">
            {TEXT}
          </p>
        </div>
      </div>
    </section>
  );
}
