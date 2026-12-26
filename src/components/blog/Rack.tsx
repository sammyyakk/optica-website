"use client";

import { useRef, type CSSProperties } from "react";
import CardLink from "@/components/kit/CardLink";
import type { BlogPost } from "@/lib/blog/types";
import { gsap, ScrollTrigger, useGSAP, lag } from "@/lib/motion/gsap";
import { useLenis } from "@/lib/motion/LenisProvider";
import PostCover, { PostMeta } from "./PostCover";
import { ArrowUpRight } from "./Icons";
import s from "./rack.module.css";
import { step } from "@/lib/sound";

const PHONE = "(max-width: 767px) and (prefers-reduced-motion: no-preference)";
const DESK = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

/**
 * Posts as thick glass slides in a rack. Scrolling flips through them: the one
 * facing you is lit by a band of light that rakes across it, the next ones
 * stand behind it, the ones you have read tip back and away.
 */
export default function Rack({ posts }: { posts: BlogPost[] }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const lenis = useLenis();
  const n = posts.length;
  const live = n > 1;

  const goTo = (i: number) => {
    const st = trigger.current;
    if (!st) return;
    const y = st.start + (i / (n - 1)) * (st.end - st.start);
    if (lenis) lenis.scrollTo(y, { duration: 1.3 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  useGSAP(
    () => {
      if (!live) return;
      const mm = gsap.matchMedia();
      const run = (phone: boolean) => {
        const el = root.current!;
        const slots = gsap.utils.toArray<HTMLElement>("[data-slot]", el);
        const dots = gsap.utils.toArray<HTMLElement>("[data-dot]", el);
        // told one by one: inherited, the number would have every word on the slide styled again on every frame
        const parts = slots.map((sl) => [sl, ...sl.querySelectorAll<HTMLElement>("[data-d]")]);
        let target = 0;
        let cur = 0;
        let shown = NaN;
        let front = -1;

        const apply = () => {
          if (cur === shown) return;
          shown = cur;
          slots.forEach((sl, i) => {
            const d = i - cur;
            const on = d > -0.55 && d < 3.6;
            // a slide nobody can see is not worth styling
            if (on || sl.style.visibility !== "hidden") parts[i].forEach((e) => e.style.setProperty("--ahead", d.toFixed(3)));
            sl.style.visibility = on ? "" : "hidden";
          });
          const f = Math.max(0, Math.min(n - 1, Math.round(cur)));
          if (f !== front) {
            if (front >= 0) step(f, track.current);
            front = f;
            slots.forEach((sl, i) => (sl.dataset.front = String(i === f)));
            dots.forEach((b, i) => b.setAttribute("aria-current", String(i === f)));
          }
        };
        const tick = (_t: number, dt: number) => {
          cur += (target - cur) * (1 - Math.exp(-dt / 105));
          if (Math.abs(target - cur) < 0.0008) cur = target;
          apply();
        };

        const st = ScrollTrigger.create({
          trigger: track.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => (target = self.progress * (n - 1)),
          onToggle: (self) => {
            if (self.isActive) gsap.ticker.add(tick);
            else gsap.ticker.remove(tick);
          },
        });
        trigger.current = st;
        target = cur = st.progress * (n - 1);
        apply();

        // the whole rack rises out of the page and tips up to face you
        const intro = gsap.fromTo(
          deck.current,
          { yPercent: phone ? 10 : 14, rotateX: phone ? 10 : 15, transformOrigin: "50% 100%" },
          { yPercent: 0, rotateX: 0, ease: "none", scrollTrigger: { trigger: track.current, start: "top 95%", end: "top top", scrub: lag(0.6) } },
        );

        return () => {
          gsap.ticker.remove(tick);
          st.kill();
          intro.scrollTrigger?.kill();
          intro.kill();
          trigger.current = null;
          slots.forEach((sl, i) => {
            parts[i].forEach((e) => e.style.setProperty("--ahead", String(i)));
            sl.style.visibility = "";
            sl.removeAttribute("data-front");
          });
          gsap.set(deck.current, { clearProps: "transform" });
        };
      };
      mm.add(DESK, () => run(false));
      mm.add(PHONE, () => run(true));
      return () => mm.revert();
    },
    { scope: root, dependencies: [n] },
  );

  return (
    <div ref={root} className={s.root} data-live={live ? "true" : "false"} style={{ "--n": n } as CSSProperties}>
      <div ref={track} className={s.track}>
        <div className={s.stage}>
          <div ref={deck} className={s.deck}>
            <ul className={s.list} aria-label="Latest articles">
              {posts.map((p, i) => (
                <li key={p.slug} data-slot className={s.slot} style={{ "--ahead": i } as CSSProperties} data-front={i === 0 ? "true" : "false"}>
                  <div className={s.slab}>
                    <span aria-hidden data-d style={{ "--ahead": i } as CSSProperties} className={s.back} />
                    <span aria-hidden data-d style={{ "--ahead": i } as CSSProperties} className={`${s.edge} ${s.edgeTop}`} />
                    <span aria-hidden data-d style={{ "--ahead": i } as CSSProperties} className={`${s.edge} ${s.edgeBottom}`} />
                    <span aria-hidden data-d style={{ "--ahead": i } as CSSProperties} className={`${s.edge} ${s.edgeLeft}`} />
                    <span aria-hidden data-d style={{ "--ahead": i } as CSSProperties} className={`${s.edge} ${s.edgeRight}`} />
                    <span aria-hidden data-d style={{ "--ahead": i } as CSSProperties} className={s.floor} />
                    <CardLink
                      data-cursor="slit"
                      href={`/blog/${p.slug}`}
                      onFocus={() => live && trigger.current && goTo(i)}
                      className={`plate lit group [--pad:0.625rem] md:[--pad:0.75rem] ${s.face}`}
                      data-d
                      style={{ "--pr": "6px", "--ahead": i } as CSSProperties}
                    >
                      <PostCover
                        post={p}
                        priority={i === 0}
                        sizes="(min-width:768px) 38vw, 90vw"
                        className={`${s.cover} m-(--pad) aspect-[16/10] md:aspect-auto`}
                      />
                      <div className="flex min-h-0 flex-col justify-center gap-3 overflow-hidden px-5 pt-2 pb-6 md:gap-5 md:px-10 md:py-10">
                        <PostMeta post={p} />
                        <h3 className="metal lit line-clamp-3 font-display text-[clamp(1.6rem,1.05rem+2.4vw,3.3rem)] leading-[1.05] font-[560] tracking-[-0.03em] [font-stretch:108%]">
                          {p.title}
                        </h3>
                        <p className="line-clamp-2 max-w-[46ch] text-mist md:line-clamp-3">{p.excerpt}</p>
                        <span className="mt-1 inline-flex items-center gap-2 font-display text-[1rem] font-semibold text-paper">
                          Read article
                          <ArrowUpRight className="size-4 transition-transform duration-500 ease-(--ease-out-expo) group-hover:translate-x-1 group-hover:-translate-y-1" />
                        </span>
                      </div>
                      <span aria-hidden data-d style={{ "--ahead": i } as CSSProperties} className={s.rake} />
                      <span aria-hidden data-d style={{ "--ahead": i } as CSSProperties} className={s.veil} />
                    </CardLink>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          {live && (
            <div className={s.rail} role="group" aria-label="Choose an article">
              {posts.map((p, i) => (
                <button key={p.slug} type="button" data-dot aria-label={p.title} aria-current={i === 0} onClick={() => goTo(i)}>
                  <span className={s.tick} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
