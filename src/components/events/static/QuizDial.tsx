"use client";

import { useRef } from "react";
import { gsap, MOTION, useGSAP, lag } from "@/lib/motion/gsap";
import { Pin } from "./Kit";
import { step } from "@/lib/sound";

const TICKS = 30;
const R_ARC = 172;
const CIRC = 2 * Math.PI * R_ARC;

/**
 * A thirty-minute dial. Scrolling runs the hand once round: thirty ticks light,
 * the clock reads the minutes spent, and each fact lights as the hand passes its quarter.
 */
export default function QuizDial({ facts }: { facts: { k: string; v: string }[] }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const r = root.current!;
        const hand = r.querySelector<SVGGElement>("[data-hand]")!;
        const arc = r.querySelector<SVGCircleElement>("[data-arc]")!;
        const clock = r.querySelector<HTMLElement>("[data-clock]")!;
        const qn = r.querySelector<HTMLElement>("[data-q]")!;
        const ticks = gsap.utils.toArray<SVGLineElement>("[data-tick]", r);
        const cards = gsap.utils.toArray<HTMLElement>("[data-fact]", r);
        const s = { p: 0 };
        let front = 1;
        const render = () => {
          const min = s.p * 30;
          hand.setAttribute("transform", `rotate(${s.p * 360} 200 200)`);
          arc.style.strokeDashoffset = String(CIRC * (1 - s.p));
          const m = Math.floor(min);
          clock.textContent = `${String(m).padStart(2, "0")}:${String(Math.floor((min - m) * 60)).padStart(2, "0")}`;
          const q = Math.min(TICKS, Math.floor(s.p * TICKS) + 1);
          if (q !== front) {
            front = q;
            step(q, r);
          }
          qn.textContent = `Question ${q} of ${TICKS}`;
        };
        const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: r, start: "top top", end: "bottom bottom", scrub: lag(0.6) } });
        // 0.06 of the track to settle in, then the hand runs, then a short hold on 30:00
        tl.to(s, { p: 1, duration: 1, onUpdate: render }, 0.06);
        ticks.forEach((t, i) => tl.fromTo(t, { opacity: 0.2, attr: { "stroke-width": 2 } }, { opacity: 1, attr: { "stroke-width": 3.2 }, duration: 0.02 }, 0.06 + i / TICKS));
        cards.forEach((c) => {
          const i = Number(c.dataset.i);
          tl.fromTo(c, { opacity: 0.18, x: (i % 2 ? 1 : -1) * 40, scale: 0.96 }, { opacity: 1, x: 0, scale: 1, duration: 0.14, ease: "power2.out" }, 0.06 + (i / facts.length) * 0.94);
        });
        tl.to({}, { duration: 0.12 });
        render();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const fact = (i: number) => (
    <div key={facts[i].k} data-fact data-i={i} className="plate lit p-4 md:p-6">
      <p className="flex items-center gap-3 text-mist">
        <Pin />
        {facts[i].k}
      </p>
      <p className="d4 mt-2 md:mt-3">{facts[i].v}</p>
    </div>
  );

  return (
    <section data-cursor="figure" ref={root} aria-label="The quiz in numbers" className="relative md:motion-safe:h-[420svh] motion-safe:h-[250svh]">
      <div className="sticky top-0 flex h-lvh flex-col items-center justify-center gap-4 overflow-hidden pt-[calc(var(--nav-h)-1rem)] md:pt-0 motion-reduce:relative motion-reduce:h-auto motion-reduce:py-16">
        <div className="wrap grid w-full items-center gap-4 md:grid-cols-[1fr_auto_1fr] md:gap-10">
          <div className="hidden gap-4 md:grid">
            {fact(0)}
            {fact(2)}
          </div>
          <div className="relative mx-auto aspect-square w-[min(80vw,46svh)] md:w-[min(46vw,74svh)]">
            <svg viewBox="0 0 400 400" aria-hidden className="absolute inset-0 size-full overflow-visible">
              <defs>
                <linearGradient id="dial-arc" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#6f56d6" />
                  <stop offset="0.55" stopColor="#c9bcfa" />
                  <stop offset="1" stopColor="#ff8fb8" />
                </linearGradient>
                <radialGradient id="dial-head">
                  <stop offset="0" stopColor="#fff" />
                  <stop offset="0.3" stopColor="#ff8fb8" stopOpacity="0.9" />
                  <stop offset="1" stopColor="#a48ff5" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="200" cy="200" r="196" fill="none" stroke="rgb(201 188 250 / 0.14)" />
              <circle cx="200" cy="200" r={R_ARC} fill="none" stroke="rgb(201 188 250 / 0.1)" strokeWidth="6" />
              <circle data-arc cx="200" cy="200" r={R_ARC} fill="none" stroke="url(#dial-arc)" strokeWidth="6" strokeLinecap="round" strokeDasharray={CIRC} strokeDashoffset="0" transform="rotate(-90 200 200)" />
              {Array.from({ length: TICKS }, (_, i) => {
                const long = i % 5 === 0;
                return <line key={i} data-tick x1="200" y1={long ? 8 : 14} x2="200" y2="26" stroke="#e6defd" strokeWidth="3.2" strokeLinecap="round" transform={`rotate(${(i / TICKS) * 360} 200 200)`} />;
              })}
              <g data-hand transform="rotate(360 200 200)">
                <line x1="200" y1="200" x2="200" y2="52" stroke="#fff" strokeWidth="1.5" />
                <circle cx="200" cy="52" r="20" fill="url(#dial-head)" />
              </g>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <p data-clock className="metal lit tnum font-display text-[clamp(3rem,11vw,9rem)] leading-none font-semibold tracking-[-0.05em]">
                30:00
              </p>
              <p data-q className="tnum mt-3 text-mist">
                Question 30 of 30
              </p>
            </div>
          </div>
          <div className="hidden gap-4 md:grid">
            {fact(1)}
            {fact(3)}
          </div>
          <div className="grid grid-cols-2 gap-2.5 md:hidden">{facts.map((_, i) => fact(i))}</div>
        </div>
      </div>
    </section>
  );
}
