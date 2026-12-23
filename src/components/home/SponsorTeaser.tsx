"use client";

import { useRef, useState } from "react";
import { Type } from "@/components/kit/Type";
import { ButtonLink } from "@/components/ui/Button";
import Projector, { askBrand } from "@/components/sponsor/Projector";
import SponsorWall from "@/components/sponsor/SponsorWall";

/** Type a brand, see it lit, and carry it over to the sponsor page. */
export default function SponsorTeaser() {
  const [brand, setBrand] = useState("");
  const [held, setHeld] = useState<string | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const go = useRef<HTMLSpanElement>(null);
  const typed = brand.trim();
  return (
    <section aria-labelledby="sponsor-title" className="relative pt-[7vh] md:pt-[14vh]">
      <div className="wrap"><Type id="sponsor-title" lines={["Put your name", "in the light"]} className="d1" /></div>
      <form onSubmit={(e) => { e.preventDefault(); go.current?.querySelector("a")?.click(); }}>
        <Projector brand={brand} onBrand={setBrand} held={held} field={field}>
          <span ref={go}><ButtonLink href={typed ? `/sponsor?brand=${encodeURIComponent(typed)}` : "/sponsor"}>Sponsor an event</ButtonLink></span>
        </Projector>
      </form>
      <SponsorWall onHold={setHeld} onOpen={() => askBrand(field.current)} className="pt-[5vh]" />
    </section>
  );
}
