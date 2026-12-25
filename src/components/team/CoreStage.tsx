"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap, MOTION, ScrollTrigger, useGSAP, lag } from "@/lib/motion/gsap";
import { load3d } from "@/components/optics/load";
import type { Person } from "@/lib/team";
import Socials from "./Socials";
import { step } from "@/lib/sound";

const SIZES = "(max-width: 768px) 80vw, 40vw";

function About({ p }: { p: Person }) {
  return (
    <>
      <h3 className="d1 !text-[clamp(3rem,8.4vw,10rem)]">
        {p.name.split(" ").map((w) => <span key={w} className="metal lit block w-fit">{w}</span>)}
      </h3>
      <div className="mt-3 flex flex-wrap items-center gap-x-8 gap-y-3 md:mt-7">
        <p className="lede !text-white">{p.role}</p>
        <Socials person={p} />
      </div>
    </>
  );
}

/** One frame for everyone. Scrolling floods it with a drop of glass, and the next person is inside. */
export default function CoreStage({ people }: { people: Person[] }) {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const at = useRef(0);
  const wipe = useRef<{ show(f: number): void } | null>(null);

  useEffect(() => {
    if (!matchMedia(MOTION).matches) return;
    const el = frame.current!;
    const stop = load3d(() => import("./lens-wipe"), (m) => {
      const w = m.mountWipe(el, Array.from(el.querySelectorAll("[data-photo]"), (n) => n.querySelector("img")));
      wipe.current = w;
      w.show(at.current);
      return w.dispose;
    }, el);
    return () => {
      stop();
      wipe.current = null;
    };
  }, [people]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const texts = gsap.utils.toArray<HTMLElement>("[data-text]");
        const photos = gsap.utils.toArray<HTMLElement>("[data-photo]");
        let front = 0;
        const show = (f: number) => {
          if (Math.round(f) !== front) {
            front = Math.round(f);
            step(front, root.current);
          }
          at.current = f;
          wipe.current?.show(f);
          // the plain photographs lie under the glass and carry the change where WebGL is missing
          photos.forEach((n, i) => (n.style.opacity = String(gsap.utils.clamp(0, 1, f - i + 1))));
          texts.forEach((n, i) => {
            const d = f - i;
            const t = gsap.utils.clamp(0, 1, (Math.abs(d) - 0.16) / 0.3);
            n.style.visibility = t < 1 ? "visible" : "hidden";
            n.style.opacity = String(1 - t);
            n.style.transform = `translate3d(0,${-Math.sign(d) * t * 70}px,0)`;
          });
        };
        show(0);
        const s = { f: 0 };
        const tl = gsap.timeline();
        for (let i = 1; i < people.length; i++) tl.to(s, { f: i, duration: 1, ease: "power1.inOut" }, "+=0.25");
        tl.to({}, { duration: 0.25 }).eventCallback("onUpdate", () => show(s.f));
        ScrollTrigger.create({ trigger: root.current, start: "top top", end: "bottom bottom", scrub: lag(0.5), animation: tl });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section data-cursor="focus" ref={root} aria-label="Core team" style={{ "--h": `${people.length * 85 + 60}svh`, "--h-phone": `${people.length * 48 + 60}svh` } as React.CSSProperties} className="relative motion-safe:h-[var(--h-phone)] md:motion-safe:h-[var(--h)]">
      <div className="wrap sticky top-0 grid h-lvh content-center gap-6 overflow-hidden md:grid-cols-12 md:items-center motion-reduce:hidden">
        <div ref={frame} className="relative mx-auto aspect-[4/5] h-[min(50svh,112vw)] overflow-hidden rounded-[2rem] md:order-2 md:col-span-5 md:mx-0 md:h-[min(78svh,48vw)]">
          {people.map((p, i) => (
            <div key={p.name} data-photo className="absolute inset-0" style={{ opacity: i ? 0 : 1 }}>
              {p.image && <Image src={p.image} alt={`${p.name}, ${p.role}`} fill sizes={SIZES} className="object-cover" />}
            </div>
          ))}
        </div>
        <ul className="grid md:order-1 md:col-span-7 md:items-center">
          {people.map((p, i) => (
            <li key={p.name} data-text className={`[grid-area:1/1] ${i ? "invisible" : ""}`}><About p={p} /></li>
          ))}
        </ul>
      </div>
      <ul className="wrap hidden space-y-20 py-20 motion-reduce:block">
        {people.map((p) => (
          <li key={p.name} className="grid gap-6 md:grid-cols-12 md:items-center">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] md:order-2 md:col-span-4">
              {p.image && <Image src={p.image} alt={`${p.name}, ${p.role}`} fill sizes={SIZES} className="object-cover" />}
            </div>
            <div className="md:order-1 md:col-span-8"><About p={p} /></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
