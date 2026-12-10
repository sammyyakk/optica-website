"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { sceneState, stageActive } from "@/lib/motion/scene-state";
import Hero from "./Hero";
import Manifesto from "./Manifesto";
import Benefits from "./Benefits";
import Numbers, { type Stat } from "./Numbers";
import EventsRail, { type RailEvent } from "./EventsRail";
import Advisor from "./Advisor";

const HomeStage = dynamic(() => import("@/components/three/HomeStage"), { ssr: false });

export default function HomeClient({ stats, events }: { stats: Stat[]; events: RailEvent[] }) {
  const zone = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: zone.current,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          sceneState.progress = self.progress;
        },
        onToggle: (self) => stageActive.set(self.isActive),
      });
      return () => {
        sceneState.progress = 0;
        stageActive.set(true);
      };
    },
    { scope: zone },
  );

  // Desktop full-section snapping. Pinned chapters and tall sections stay free-scrolling.
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const snapTo = (v: number) => {
        const max = ScrollTrigger.maxScroll(window);
        if (!max) return v;
        const px = v * max;
        const vh = window.innerHeight;
        const pins = ScrollTrigger.getAll().filter((t) => t.pin);
        const stops: number[] = [];
        let free = false;
        document.querySelectorAll<HTMLElement>("[data-snap]").forEach((el) => {
          const pin = pins.find((t) => t.trigger === el);
          if (pin) {
            stops.push(pin.start, pin.end);
            if (px > pin.start + 8 && px < pin.end - 8) free = true;
            return;
          }
          const top = el.getBoundingClientRect().top + window.scrollY;
          const h = el.offsetHeight;
          if (h > vh * 1.15) {
            stops.push(top);
            if (px > top + 8 && px < top + h - vh - 8) free = true;
            stops.push(top + h - vh);
          } else stops.push(top);
        });
        if (free) return v;
        const nearest = stops.reduce((a, b) => (Math.abs(b - px) < Math.abs(a - px) ? b : a), stops[0]);
        return Math.min(Math.max(nearest, 0), max) / max;
      };
      const st = ScrollTrigger.create({
        start: 0,
        end: "max",
        snap: { snapTo, duration: { min: 0.25, max: 0.8 }, delay: 0.1, ease: "power2.inOut" },
      });
      return () => st.kill();
    });
    return () => mm.revert();
  });

  return (
    <>
      <HomeStage />
      <div ref={zone} className="relative z-10">
        <Hero />
        <Manifesto />
        <Benefits />
      </div>
      <Numbers stats={stats} />
      <EventsRail events={events} />
      <Advisor />
    </>
  );
}
