"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { Observer } from "gsap/Observer";
import { useGSAP } from "@gsap/react";

let registered = false;
if (!registered && typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip, Observer, useGSAP);
  gsap.defaults({ ease: "expo.out", duration: 1 });
  registered = true;
}

export { gsap, ScrollTrigger, SplitText, Flip, Observer, useGSAP };

export const EASE = {
  out: "expo.out",
  inOut: "power4.inOut",
  soft: "power3.out",
} as const;
