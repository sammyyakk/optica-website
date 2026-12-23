"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { Observer } from "gsap/Observer";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip, Observer, Draggable, InertiaPlugin, useGSAP);
  gsap.defaults({ ease: "expo.out", duration: 1 });
}

export { gsap, ScrollTrigger, SplitText, Flip, Observer, Draggable, useGSAP };

export const MOTION = "(prefers-reduced-motion: no-preference)";
export const PHONE_MOTION = "(max-width: 767.98px) and (prefers-reduced-motion: no-preference)";
export const DESKTOP_MOTION = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
export const HOVER_MOTION = "(hover: hover) and (prefers-reduced-motion: no-preference)";

/** Scrub smoothing suits a wheel's steps. A finger already moves smoothly, and any lag behind it reads as a fault. */
export const lag = (seconds: number) => (matchMedia("(pointer: coarse)").matches ? true : seconds);
