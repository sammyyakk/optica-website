"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, MOTION, ScrollTrigger, useGSAP, lag } from "@/lib/motion/gsap";
import { useLenis } from "@/lib/motion/LenisProvider";
import s from "./focus-pull.module.css";

const TOPICS = [["AI"], ["Machine", "learning"], ["MLOps"], ["Cyber", "security"], ["Robotics"], ["Block", "chain"], ["Cloud"], ["AR/VR"], ["IoT"], ["Optics"]];
const NAMES = ["AI", "Machine learning", "MLOps", "Cybersecurity", "Robotics", "Blockchain", "Cloud", "AR/VR", "IoT", "Optics"];
/** Words that only break in two where the screen is narrow. */
const JOINS = new Set([3, 5]);
/** Rough width of a word in letters; capitals take more room. */
const span = (t: string) => [...t].reduce((n, c) => n + (/[A-Z]/.test(c) ? 1.35 : 1), 0);
const STEP = 15; // degrees of the ring from one name to the next
const LEAD = 1.1; // how far out of focus the first word starts

/** One subject at a time. Scrolling turns the focus ring: a word softens into colour and the next one sharpens. */
export default function FocusPull() {
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const lenis = useLenis();
  const last = TOPICS.length - 1;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const words = gsap.utils.toArray<HTMLElement>("[data-word]").map((el) => ({ el, on: null as boolean | null, layers: Array.from(el.children) as HTMLElement[] }));
        const names = gsap.utils.toArray<HTMLElement>("[data-name]");
        const ring = root.current!.querySelector<HTMLElement>("[data-ring]")!;
        let front = -1;
        const show = (raw: number) => {
          // rest on each word, then pull quickly to the next
          const i = Math.floor(raw);
          const t = gsap.utils.clamp(0, 1, (raw - i - 0.28) / 0.44);
          const f = i + t * t * (3 - 2 * t);
          words.forEach((w, k) => {
            const d = f - k;
            const a = Math.abs(d);
            // only one ever shows; the next is painted ahead, unseen, so it does not have to be on the frame it appears
            const on = a < 1.3;
            if (on !== w.on) {
              w.el.style.visibility = (w.on = on) ? "visible" : "hidden";
              w.el.toggleAttribute("data-live", on);
            }
            if (!on) return;
            w.el.style.transform = `scale(${(1 + d * 0.36).toFixed(4)})`;
            const [violet, pink, sharp] = w.layers;
            sharp.style.opacity = gsap.utils.clamp(0, 1, 1 - a * 4.5).toFixed(3);
            // the blur is painted once; only how much of it shows ever changes
            const soft = (0.85 * Math.min(1, a * 5) * gsap.utils.clamp(0, 1, (0.5 - a) * 12)).toFixed(3);
            violet.style.opacity = pink.style.opacity = soft;
            violet.style.transform = `translate3d(${(-a * 7).toFixed(2)}%,0,0)`;
            pink.style.transform = `translate3d(${(a * 7).toFixed(2)}%,0,0)`;
          });
          ring.style.transform = `rotate(${(-f * STEP).toFixed(3)}deg)`;
          const n = gsap.utils.clamp(0, last, Math.round(f));
          if (n === front) return;
          front = n;
          names.forEach((el, k) => el.toggleAttribute("data-on", k === n));
        };
        const v = { f: -LEAD };
        show(v.f);
        trigger.current = ScrollTrigger.create({
          trigger: root.current, start: "top 45%", end: "bottom bottom", scrub: lag(0.4),
          animation: gsap.to(v, { f: last + 0.2, ease: "none", onUpdate: () => show(v.f) }),
        });
        return () => (trigger.current = null);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const goTo = (i: number) => {
    const t = trigger.current;
    if (t) lenis?.scrollTo(t.start + ((i + LEAD) / (last + 0.2 + LEAD)) * (t.end - t.start), { duration: 1.2 });
  };

  return (
    <section ref={root} data-cursor="focus" aria-label="What we cover" className="relative motion-safe:h-[290svh] motion-safe:[content-visibility:auto] md:motion-safe:h-[430svh] motion-reduce:py-24">
      <ul className="motion-safe:sr-only motion-reduce:px-[var(--gutter)] motion-reduce:flex motion-reduce:flex-wrap motion-reduce:gap-x-10 motion-reduce:gap-y-3">
        {NAMES.map((n) => <li key={n} className="d3">{n}</li>)}
      </ul>
      <div aria-hidden className="sticky top-0 h-lvh overflow-hidden motion-reduce:hidden">
        {TOPICS.map((lines, i) => (
          <div key={NAMES[i]} data-word className={s.word} style={{ "--wide": JOINS.has(i) ? span(NAMES[i]) : Math.max(...lines.map(span)), "--slim": Math.max(...lines.map(span)) } as CSSProperties}>
            {[s.violet, s.pink, `metal ${s.sharp}`].map((layer) => (
              <span key={layer} className={layer}>
                {lines.map((l) => <span key={l} className={JOINS.has(i) ? s.join : s.line}>{l}</span>)}
              </span>
            ))}
          </div>
        ))}
        <div className={s.base}>
          <div className={s.dial}>
            {/* a drop of the same liquid glass as the cards; the radius is capped at half its size, so it comes out round */}
            <div className={`plate ${s.lens}`} data-r="9999" data-fade />
            <div data-ring className={s.ring}>
              {Array.from({ length: last * 5 + 21 }, (_, k) => (
                <i key={k} className={s.tick} style={{ rotate: `${((k - 10) * STEP) / 5}deg` }} />
              ))}
              {NAMES.map((n, i) => (
                <span key={n} className={s.spoke} style={{ rotate: `${i * STEP}deg` }}>
                  <span data-name data-cursor="lens" onClick={() => goTo(i)} className={s.name}>{n}</span>
                </span>
              ))}
            </div>
            <span className={s.mark} />
          </div>
        </div>
      </div>
    </section>
  );
}
