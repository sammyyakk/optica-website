"use client";

import { useRef } from "react";
import { GraduationCap, Presentation, BookOpen, FlaskConical, Trophy, Users, type LucideIcon } from "lucide-react";
import { gsap, useGSAP } from "@/lib/motion/gsap";

const ICONS: LucideIcon[] = [GraduationCap, Presentation, BookOpen, FlaskConical, Trophy, Users];

const BENEFITS = [
  { t: "Scholarships & grants", d: "Travel grants for international conferences and scholarship opportunities." },
  { t: "Expert webinars", d: "Sessions led by global experts in AI, ML, MLOps, cybersecurity, robotics, blockchain, cloud, AR/VR, IoT and optics." },
  { t: "Research access", d: "Exclusive access to cutting-edge journals and monthly research magazines." },
  { t: "Lab visits", d: "Hands-on experience through organised laboratory visits and tours." },
  { t: "Competitions", d: "Quizzes, photography competitions and ideathons." },
  { t: "Community", d: "Close-knit interactions and collaborative learning." },
];

/** Pinned section: vertical scroll drives the track sideways. */
export default function Benefits() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const t = track.current!;
        const dist = () => t.scrollWidth - window.innerWidth + 2 * parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--gutter") || "0");
        const scrollTween = gsap.to(t, {
          x: () => -Math.max(0, t.scrollWidth - (root.current!.clientWidth)),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            pin: true,
            scrub: 0.8,
            start: "top top",
            end: () => "+=" + Math.max(600, t.scrollWidth - root.current!.clientWidth) * 1.1,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            refreshPriority: 1,
            onUpdate: (self) => {
              if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
            },
          },
        });
        void dist;
        // each card swings in from depth as it crosses into view
        gsap.utils.toArray<HTMLElement>("[data-card]").forEach((card, i) => {
          if (i < 2) return;
          gsap.fromTo(
            card,
            { rotateY: -38, z: -220, autoAlpha: 0.25, xPercent: 20 },
            { rotateY: 0, z: 0, autoAlpha: 1, xPercent: 0, ease: "power2.out", scrollTrigger: { trigger: card, containerAnimation: scrollTween, start: "left 100%", end: "left 62%", scrub: true } },
          );
        });
        gsap.from("[data-card]:nth-child(-n+2)", { y: 80, autoAlpha: 0, rotateX: -20, duration: 1.2, stagger: 0.12, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
      });
      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-card]").forEach((el) =>
          gsap.from(el, { y: 50, autoAlpha: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } }),
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="benefits" className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden py-24 max-md:overflow-visible">
      <div className="wrap mb-12 md:mb-16">
        <p className="eyebrow mb-5">Life as a member</p>
        <h2 className="h-display max-w-[14ch]">Six <span className="text-spectrum">reasons</span> to show up.</h2>
      </div>
      <div
        ref={track}
        className="flex gap-5 px-[var(--gutter)] will-change-transform [perspective:1400px] [transform-style:preserve-3d] max-md:flex-col md:w-max"
      >
        {BENEFITS.map((b, i) => {
          const Icon = ICONS[i];
          return (
            <article
              key={b.t}
              data-card
              className="card card-lift group flex w-full flex-col justify-between overflow-hidden p-8 md:h-[24rem] md:w-[27rem] md:shrink-0"
            >
              <span aria-hidden className="num-ghost pointer-events-none absolute -right-3 -top-4 text-[9rem] transition-[-webkit-text-stroke-color] duration-500 group-hover:[-webkit-text-stroke-color:rgb(233_30_99/0.55)]">
                0{i + 1}
              </span>
              <div className="flex items-center justify-between">
                <span className="icon-tile transition-transform duration-500 ease-(--ease-out-expo) group-hover:-rotate-6 group-hover:scale-110">
                  <Icon aria-hidden className="size-6" strokeWidth={1.6} />
                </span>
              </div>
              <div className="relative">
                <h3 className="font-display text-3xl font-semibold leading-none tracking-tight">{b.t}</h3>
                <p className="mt-4 text-[0.95rem] leading-relaxed text-mist">{b.d}</p>
              </div>
            </article>
          );
        })}
      </div>
      <div aria-hidden className="wrap mt-12 hidden md:block">
        <div className="h-px w-full bg-white/10">
          <span ref={bar} className="block h-px origin-left scale-x-0 bg-violet" />
        </div>
      </div>
    </section>
  );
}
