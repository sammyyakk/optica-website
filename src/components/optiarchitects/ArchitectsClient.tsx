"use client";

import Image from "next/image";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { gsap, DESKTOP_MOTION, lag, PHONE_MOTION, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { flow } from "@/lib/motion/flow";
import { Type } from "@/components/kit/Type";
import { Enter } from "@/components/kit/Enter";
import { ButtonLink } from "@/components/ui/Button";
import Interference, { type InterferenceHandle } from "@/components/optics/Interference";
import Socials from "@/components/team/Socials";
import type { Person, PersonGroup } from "@/lib/team";
import s from "./architects.module.css";

/** Bottom to top: the frame, what runs, what is said, what is read, what is seen. */
const ORDER = ["lead", "code", "content", "blog", "design"];

const ART: Record<string, ReactNode> = {
  lead: (
    <>
      <rect x="6" y="6" width="88" height="88" rx="3" />
      <rect x="20" y="20" width="60" height="60" rx="2" strokeOpacity=".6" />
      <rect x="34" y="34" width="32" height="32" rx="1.5" strokeOpacity=".4" />
      <path d="M50 6v88M6 50h88" strokeOpacity=".35" />
      <circle cx="50" cy="50" r="5" fill="currentColor" stroke="none" />
      <path d="M6 22h6M6 78h6M94 22h-6M94 78h-6M22 6v6M78 6v6M22 94v-6M78 94v-6" />
    </>
  ),
  code: (
    <>
      {[
        [10, 16, 30],
        [18, 26, 44],
        [18, 36, 26],
        [26, 46, 38],
        [26, 56, 20],
        [18, 66, 34],
        [10, 76, 22],
        [10, 86, 40],
      ].map(([x, y, w], i) => (
        <path key={i} d={`M${x} ${y}h${w}`} strokeWidth="3" strokeLinecap="round" strokeOpacity={i % 3 === 0 ? 0.95 : 0.5} />
      ))}
      <path d="M72 14l-8 8 8 8M84 14l8 8-8 8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M74 46h18M70 58h22M76 70h16" strokeLinecap="round" stroke="var(--color-pink-soft)" strokeOpacity=".8" />
    </>
  ),
  content: (
    <>
      <path d="M10 14h46" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="10" y="26" width="46" height="34" rx="2" />
      <path d="M10 60l14-16 10 10 8-6 14 12M44 36.5a3 3 0 1 0 .01 0" strokeLinejoin="round" />
      <path d="M64 28h26M64 38h22M64 48h26M64 58h18" strokeLinecap="round" strokeOpacity=".6" />
      <path d="M10 72h80M10 82h64M10 92h72" strokeLinecap="round" strokeOpacity=".45" />
    </>
  ),
  blog: (
    <>
      <path d="M10 16h58M10 28h38" strokeWidth="4" strokeLinecap="round" />
      <path d="M10 44h36M10 54h40M10 64h30M10 74h38M10 84h26M54 44h36M54 54h32M54 64h36M54 74h28" strokeLinecap="round" strokeOpacity=".5" />
      <path d="M78 14v18M86 14v18" strokeWidth="3" strokeLinecap="round" stroke="var(--color-pink-soft)" />
    </>
  ),
  design: (
    <>
      <circle cx="38" cy="40" r="22" />
      <circle cx="62" cy="40" r="22" strokeOpacity=".6" />
      <path d="M8 84C26 54 44 100 64 70S88 62 94 74" strokeLinecap="round" />
      <path d="M8 84l14-14M64 70l-4-16M94 74l-8-12" strokeOpacity=".4" />
      <path d="M20 66h4v4h-4zM58 52h4v4h-4zM84 60h4v4h-4z" fill="currentColor" stroke="none" />
      <path d="M10 94h20M36 94h20M62 94h20" strokeWidth="4" strokeLinecap="round" stroke="var(--color-pink-soft)" strokeOpacity=".8" />
    </>
  ),
  fallback: (
    <>
      <path d="M10 10h80v80H10zM10 36.6h80M10 63.3h80M36.6 10v80M63.3 10v80" strokeOpacity=".5" />
    </>
  ),
};

function Portrait({ p, sizes, className = "" }: { p: Person; sizes: string; className?: string }) {
  return (
    <span className={`relative block shrink-0 fit overflow-hidden bg-ink-raised shadow-[0_0_0_1px_rgb(201_188_250/0.4),0_0_26px_-8px_rgb(164_143_245/0.8)] ${className}`}>
      {p.image ? (
        <Image src={p.image} alt={`${p.name}, ${p.title ?? p.role}`} fill sizes={sizes} className="object-cover" />
      ) : (
        <span aria-hidden className="d3 metal absolute inset-0 grid place-items-center !pb-0 !mb-0">
          {p.name.charAt(0)}
        </span>
      )}
    </span>
  );
}

export default function ArchitectsClient({ tagline, groups }: { tagline: string; groups: PersonGroup[] }) {
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<InterferenceHandle | null>(null);
  const total = groups.reduce((n, g) => n + g.members.length, 0);
  const layers = [...groups].sort((a, b) => {
    const ia = ORDER.indexOf(a.id);
    const ib = ORDER.indexOf(b.id);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  const N = layers.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const setup = (phone: boolean) => {
        const el = root.current!;
        const track = el.querySelector<HTMLElement>("[data-track]")!;
        const rig = el.querySelector<HTMLElement>("[data-rig]")!;
        const slabs = gsap.utils.toArray<HTMLElement>("[data-slab]", el);
        const caps = gsap.utils.toArray<HTMLElement>("[data-cap]", el);
        const ticks = gsap.utils.toArray<HTMLElement>("[data-tick]", el);
        const st = { e: 0.08, f: -0.9, spin: 0 };
        const lit = (f: number, k: number) => gsap.utils.clamp(0, 1, 1.25 - Math.abs(f - k) * 1.7);

        const draw = () => {
          rig.style.setProperty("--e", st.e.toFixed(3));
          rig.style.setProperty("--spin", st.spin.toFixed(2));
          slabs.forEach((sl, k) => sl.style.setProperty("--on", lit(st.f, k).toFixed(3)));
          ticks.forEach((t, k) => t.style.setProperty("--on", lit(st.f, k).toFixed(3)));
          if (!phone) caps.forEach((c, k) => {
            const d = k - st.f;
            c.style.opacity = String(gsap.utils.clamp(0, 1, 1.9 - Math.abs(d) * 3.4));
            c.style.transform = `translate3d(0,${d * 42}vh,0)`;
            c.style.visibility = Math.abs(d) < 0.6 ? "visible" : "hidden";
          });
          field.current?.mode(Math.max(0, st.f) * (5 / Math.max(1, N - 1)));
        };
        draw();

        const undo = phone
          ? flow(track, caps, 0.44, (f) => {
              st.f = f;
              st.spin = f * 7;
              draw();
            })
          : undefined;
        if (phone) gsap.to(st, { e: 1, ease: "power2.inOut", onUpdate: draw, scrollTrigger: { trigger: track, start: "top 45%", end: "top -15%", scrub: true } });

        const tl = gsap.timeline({ paused: phone, defaults: { ease: "power2.inOut" } });
        tl.to(st, { e: 1, duration: 1.5, ease: "power3.inOut" }, 0).to(st, { f: 0, duration: 1.3 }, 0.15);
        for (let i = 1; i < N; i++) tl.to(st, { f: i, duration: 1 }, "+=0.7");
        tl.to({}, { duration: 0.8 });
        tl.to(st, { spin: 34, duration: tl.duration(), ease: "none" }, 0);
        tl.eventCallback("onUpdate", draw);

        const cover = (on: boolean) => document.documentElement.toggleAttribute("data-covered", on);
        ScrollTrigger.create({ trigger: track, start: "top top", end: "bottom bottom", ...(phone ? {} : { scrub: lag(0.5), animation: tl }), onToggle: (t) => cover(t.isActive) });
        // soft ends while the section arrives and leaves, closed while it is pinned and the page behind it rests
        gsap.fromTo("[data-melt]", { "--in": "30vh" }, { "--in": "0vh", ease: "none", scrollTrigger: { trigger: track, start: "top 30%", end: "top top", scrub: true } });
        gsap.fromTo("[data-melt]", { "--out": "0vh" }, { "--out": "24vh", ease: "none", scrollTrigger: { trigger: track, start: "bottom bottom", end: "bottom 76%", scrub: true } });

        // the line under the title carries a highlight as the page opens up
        gsap.fromTo(el.querySelector("[data-hair]"), { "--p": 0 }, { "--p": 1, ease: "none", scrollTrigger: { trigger: el.querySelector("[data-hero]"), start: "top top", end: "bottom top", scrub: lag(0.6) } });
        return () => {
          undo?.();
          cover(false);
        };
      };
      mm.add(PHONE_MOTION, () => setup(true));
      mm.add(DESKTOP_MOTION, () => setup(false));
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <section data-cursor="prism" data-hero aria-labelledby="architects" className="relative flex min-h-svh flex-col justify-end pb-[9svh] pt-40">
        <div className="wrap">
          <Type id="architects" as="h1" lines={["Opti", "Architects"]} className="d1" now share={0.82} />
          <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-12 md:items-end">
            <Enter now delay={0.5} className="md:col-span-7">
              <p className="d3 max-w-[22ch]">The students who design, write and build this website.</p>
            </Enter>
            <Enter now delay={0.7} className="md:col-span-4 md:col-start-9">
              <p className="lede">{tagline}</p>
              <p className="mt-4 text-mist">Website team, {total} people</p>
            </Enter>
          </div>
          <div data-hair className="beam mt-14 md:mt-20" aria-hidden />
        </div>
      </section>

      <section data-cursor="layer" data-track aria-label="The layers of this website and the people behind each" className="relative md:motion-safe:h-[640svh]">
        <div className="sticky top-0 overflow-hidden motion-safe:h-lvh motion-reduce:relative">
          {/* the whole backdrop melts into the page at both ends, so the section has no edge */}
          <div data-melt aria-hidden className="absolute inset-0 [mask:linear-gradient(transparent,#000_var(--in,26%),#000_calc(100%-var(--out,16%)),transparent)]">
            <Interference handleRef={field} className="absolute inset-0 opacity-45" />
            <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,var(--color-ink-deep),transparent_30%,transparent_78%,var(--color-ink-deep)),radial-gradient(70vmin_circle_at_72%_50%,rgb(10_3_32/0.55),transparent)] max-md:bg-[linear-gradient(to_top,var(--color-ink-deep)_8%,transparent_55%,transparent_85%,var(--color-ink-deep))]" />
          </div>

          <div className={`${s.stage} inset-x-0 top-[var(--nav-h)] h-[max(26svh,calc(100svh-var(--nav-h)-23.5rem))] md:inset-0 md:top-0 md:h-auto motion-reduce:!relative motion-reduce:!h-[64svh] motion-reduce:!top-0`}>
            <div data-rig className={s.rig} style={{ "--mid": (N - 1) / 2 } as CSSProperties}>
              {layers.map((g, k) => (
                <div key={g.id} data-slab className={s.slab} style={{ "--i": k } as CSSProperties}>
                  <div aria-hidden className={s.halo} />
                  <div aria-hidden className={s.edge} />
                  <div aria-hidden className={s.face}>
                    <svg viewBox="0 0 100 100" className={s.art}>
                      {ART[g.id] ?? ART.fallback}
                    </svg>
                    <span className={s.scan} />
                    <span className={s.rim} />
                  </div>
                  {g.members.slice(0, 4).map((m, j) => (
                    <span key={m.name} aria-hidden className={s.who} style={{ left: `${9 + j * 20}%` }}>
                      <Portrait p={m} sizes="96px" className="size-full" />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div aria-hidden className="absolute right-[2.4vw] top-1/2 hidden -translate-y-1/2 flex-col items-end gap-3.5 md:flex motion-reduce:hidden">
            {layers.map((g) => (
              <span key={g.id} data-tick className={`${s.tick} block h-[2px] w-7 bg-[linear-gradient(90deg,transparent,var(--color-violet),#fff)]`} style={{ "--on": 0 } as CSSProperties} />
            ))}
          </div>

        </div>
        <div className="relative motion-safe:-mt-[100lvh] md:motion-safe:pointer-events-none md:motion-safe:sticky md:motion-safe:top-0 md:motion-safe:h-lvh">
          <ol className="wrap relative h-full max-md:motion-safe:pt-[78svh] motion-reduce:h-auto motion-reduce:space-y-10 motion-reduce:pb-24 motion-reduce:pt-10">
            {layers.map((g) => (
              <li key={g.id} data-cap className="pointer-events-auto max-md:motion-safe:min-h-[50svh] md:motion-safe:absolute md:motion-safe:left-[var(--gutter)] md:motion-safe:top-1/2 md:motion-safe:w-[min(34rem,44vw)]">
                <div className="md:motion-safe:-translate-y-1/2">
                  <div className="plate lit max-md:bg-ink/85 max-md:bg-none [--pad:1.25rem] p-(--pad) md:[--pad:2rem]">
                    <h2 className="d3 mb-5 md:mb-7">
                      <span className="metal lit">{g.label}</span>
                    </h2>
                    <ul className="grid gap-4 md:gap-5">
                      {g.members.map((m) => (
                        <li key={`${m.name}-${m.role}`} className="flex items-start gap-4">
                          <Portrait p={m} sizes="96px" className="size-14 md:size-[4.5rem] motion-reduce:size-20" />
                          <div className="min-w-0 flex-1">
                            <h3 className="d4">{m.name}</h3>
                            <p className="mt-1 text-mist">{m.title}</p>
                            <Socials person={m} className="mt-2.5 -ml-0.5" />
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="relative flex min-h-[80svh] items-center py-[8vh] md:py-[16vh]">
        <div className="wrap flex flex-col gap-12 md:flex-row md:items-end md:justify-between">
          <Type lines={["Built by", "the chapter,", "for the chapter."]} className="d2" share={0.7} />
          <Enter each={0.1} className="flex flex-wrap gap-3">
            <ButtonLink href="/team">Meet the whole team</ButtonLink>
            <ButtonLink href="/about" tone="line">About BVP Optica</ButtonLink>
          </Enter>
        </div>
      </section>
    </div>
  );
}
