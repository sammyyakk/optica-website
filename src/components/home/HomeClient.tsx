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
  void gsap;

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
