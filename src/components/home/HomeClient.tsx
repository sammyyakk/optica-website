"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { sceneState, stageActive } from "@/lib/motion/scene-state";
import Hero from "./Hero";
import Manifesto from "./Manifesto";
import Benefits from "./Benefits";
import Numbers, { type Stat } from "./Numbers";
import EventsRail, { type RailEvent } from "./EventsRail";
import Advisor from "./Advisor";
import TopicBand from "./TopicBand";
import Gallery from "./Gallery";
import JoinCTA from "./JoinCTA";

const HomeStage = dynamic(() => import("@/components/three/HomeStage"), { ssr: false });

export default function HomeClient({ stats, events, photos, eventCount }: { stats: Stat[]; events: RailEvent[]; photos: string[]; eventCount: number }) {
  const zone = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      let inZone = true;
      let inCta = false;
      const sync = () => stageActive.set(inZone || inCta);
      ScrollTrigger.create({
        trigger: zone.current,
        start: "top top",
        end: "bottom 30%",
        onUpdate: (self) => {
          sceneState.progress = self.progress;
        },
        onToggle: (self) => {
          inZone = self.isActive;
          sync();
        },
      });
      ScrollTrigger.create({
        trigger: "#join",
        start: "top 70%",
        end: "bottom top",
        onToggle: (self) => {
          inCta = self.isActive;
          sync();
        },
      });
      return () => {
        sceneState.progress = 0;
        stageActive.set(true);
      };
    },
    { scope: zone },
  );

  return (
    <>
      <HomeStage />
      <div ref={zone} className="relative z-10">
        <Hero eventCount={eventCount} />
        <Manifesto />
        <Benefits />
      </div>
      <TopicBand />
      <Numbers stats={stats} />
      <Gallery photos={photos} />
      <EventsRail events={events} />
      <Advisor />
      <JoinCTA />
    </>
  );
}
