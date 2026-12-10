"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { Reveal, SplitHeading } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import Socials from "./Socials";
import type { Person, PersonGroup } from "@/lib/team";

const keyOf = (g: string, p: Person) => `${g}:${p.name}:${p.role}`;

function nameSize(groupId: string, p: Person) {
  if (groupId === "core") {
    return p.role === "President"
      ? "md:text-[clamp(2.75rem,1rem+5.4vw,6.5rem)]"
      : "md:text-[clamp(2.25rem,1rem+3.8vw,4.75rem)]";
  }
  return "md:text-[clamp(1.75rem,1rem+2.2vw,3.25rem)]";
}

function Initial({ name }: { name: string }) {
  return (
    <span className="grid size-full place-items-center bg-[linear-gradient(140deg,rgb(111_76_255/0.35),rgb(233_30_99/0.15))] font-display text-5xl font-bold text-violet" aria-hidden>
      {name.charAt(0)}
    </span>
  );
}

export default function TeamClient({ intro, groups }: { intro: string; groups: PersonGroup[] }) {
  const root = useRef<HTMLDivElement>(null);
  const pv = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const total = groups.reduce((n, g) => n + g.members.length, 0);

  // Desktop only: a portrait follows the pointer (or sits by the focused row) while a row is active.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(hover:hover) and (min-width: 768px)", () => {
        const el = pv.current;
        if (!el) return;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const d = reduce ? 0 : 0.5;
        const xTo = gsap.quickTo(el, "x", { duration: d, ease: "power3.out" });
        const yTo = gsap.quickTo(el, "y", { duration: d, ease: "power3.out" });
        const place = (x: number, y: number) => {
          xTo(Math.min(x + 36, window.innerWidth - el.offsetWidth - 24));
          yTo(Math.max(88, Math.min(y - el.offsetHeight / 2, window.innerHeight - el.offsetHeight - 16)));
        };
        const show = (row: HTMLElement, x: number, y: number) => {
          setActive(row.dataset.key ?? null);
          const first = gsap.getProperty(el, "autoAlpha") === 0;
          if (first) gsap.set(el, { x: x + 36, y: y - el.offsetHeight / 2 });
          place(x, y);
          gsap.to(el, { autoAlpha: 1, scale: 1, duration: reduce ? 0 : 0.4, overwrite: "auto" });
        };
        const hide = () => gsap.to(el, { autoAlpha: 0, scale: 0.96, duration: reduce ? 0 : 0.3, overwrite: "auto" });

        const rows = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-row]") ?? []);
        const offs = rows.flatMap((row) => {
          const enter = (e: PointerEvent) => show(row, e.clientX, e.clientY);
          const move = (e: PointerEvent) => place(e.clientX, e.clientY);
          const focus = () => {
            const r = row.getBoundingClientRect();
            show(row, r.left + r.width * 0.55, r.top + r.height / 2);
          };
          row.addEventListener("pointerenter", enter);
          row.addEventListener("pointermove", move);
          row.addEventListener("pointerleave", hide);
          row.addEventListener("focusin", focus);
          row.addEventListener("focusout", hide);
          return [
            () => row.removeEventListener("pointerenter", enter),
            () => row.removeEventListener("pointermove", move),
            () => row.removeEventListener("pointerleave", hide),
            () => row.removeEventListener("focusin", focus),
            () => row.removeEventListener("focusout", hide),
          ];
        });
        return () => offs.forEach((f) => f());
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden pb-16 pt-36 md:pb-24">
        <div aria-hidden className="glow-top pointer-events-none absolute inset-0" />
        <div aria-hidden className="glow-corner pointer-events-none absolute inset-0" />
        <div className="wrap relative">
          <p className="eyebrow mb-8">Team · {total} people</p>
          <SplitHeading as="h1" trigger={false} delay={0.2} className="h-hero max-w-[11ch]">
            The people behind the <span className="text-spectrum">light.</span>
          </SplitHeading>
          <Reveal className="mt-10 md:mt-14">
            <p className="lede">{intro}</p>
          </Reveal>
        </div>
      </section>

      {groups.map((g, gi) => (
        <section key={g.id} aria-labelledby={`team-${g.id}`} className="relative overflow-hidden py-16 md:py-28">
          <div aria-hidden className={`${gi % 2 === 0 ? "glow-corner" : "glow-mid"} pointer-events-none absolute inset-0`} />
          <div className="wrap relative grid gap-10 md:grid-cols-12 md:gap-8">
            <div className="md:col-span-3">
              <div className="md:sticky md:top-28">
                <p className="eyebrow mb-3 tnum">{String(g.members.length).padStart(2, "0")} members</p>
                <h2 id={`team-${g.id}`} className="h-title text-spectrum">
                  {g.label}
                </h2>
              </div>
            </div>
            <Reveal as="ul" stagger={0.05} y={28} className="grid grid-cols-2 gap-3 md:col-span-9 md:block">
              {g.members.map((p) => {
                const key = keyOf(g.id, p);
                return (
                  <li
                    key={key}
                    data-row
                    data-key={key}
                    className="group/row card relative flex flex-col gap-3 overflow-hidden p-2 pb-4 md:flex-row md:items-center md:gap-8 md:rounded-none md:border-t md:border-white/10 md:!bg-none md:!shadow-none md:!backdrop-blur-none md:px-4 md:py-5 md:transition-colors md:duration-300 md:hover:border-violet/60 md:focus-within:border-violet/60"
                  >
                    <span aria-hidden className="pointer-events-none absolute inset-0 -z-0 hidden origin-left scale-x-0 bg-[linear-gradient(90deg,rgb(164_143_245/0.18),rgb(233_30_99/0.08)_60%,transparent)] transition-transform duration-700 ease-(--ease-out-expo) group-hover/row:scale-x-100 group-focus-within/row:scale-x-100 md:block" />
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[14px] md:hidden">
                      {p.image ? (
                        <Image src={p.image} alt={`${p.name}, ${p.role}`} fill sizes="(min-width:768px) 0px, 45vw" className="object-cover" />
                      ) : (
                        <Initial name={p.name} />
                      )}
                    </div>
                    <div className="relative flex min-w-0 flex-1 flex-col gap-1 px-2 md:flex-row md:items-baseline md:justify-between md:gap-8">
                      <h3 className={`font-display text-xl font-semibold leading-[1.05] tracking-[-0.02em] transition-transform duration-500 ease-(--ease-out-expo) md:font-bold md:group-hover/row:translate-x-3 md:group-focus-within/row:translate-x-3 ${nameSize(g.id, p)}`}>
                        {p.name}
                      </h3>
                      <p className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-fog md:max-w-[16rem] md:shrink-0 md:text-right md:text-xs">{p.role}</p>
                    </div>
                    <Socials person={p} className="relative px-2 md:w-[11.5rem] md:shrink-0 md:justify-end md:px-0" />
                  </li>
                );
              })}
            </Reveal>
          </div>
        </section>
      ))}

      {/* Floating portrait, desktop pointer only. Images are decorative duplicates of the row names. */}
      <div ref={pv} aria-hidden className="pointer-events-none invisible fixed left-0 top-0 z-30 hidden h-[17.5rem] w-56 opacity-0 md:block">
        <div className="absolute -inset-5 bg-[radial-gradient(closest-side,rgb(164_143_245/0.55),rgb(233_30_99/0.2)_60%,transparent)] blur-2xl" />
        <div className="card absolute inset-0 p-2">
        <div className="relative size-full overflow-hidden rounded-[14px]">
        {groups.flatMap((g) =>
          g.members.map((p) => {
            const key = keyOf(g.id, p);
            return (
              <div key={key} className={`absolute inset-0 transition-opacity duration-200 ${active === key ? "opacity-100" : "opacity-0"}`}>
                {p.image ? <Image src={p.image} alt="" fill sizes="224px" className="object-cover" /> : <Initial name={p.name} />}
              </div>
            );
          }),
        )}
        </div>
        </div>
      </div>

      <section className="relative flex min-h-[70svh] items-center overflow-hidden py-24 md:py-36">
        <div aria-hidden className="glow-mid pointer-events-none absolute inset-0" />
        <div aria-hidden className="glow-top pointer-events-none absolute inset-0" />
        <div className="wrap relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow mb-6">Join us</p>
            <p className="h-title max-w-[18ch]">Light is better with <span className="text-spectrum">more people.</span></p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="https://www.optica.org/get_involved/students/">Become a member</ButtonLink>
            <ButtonLink href="/optiarchitects" variant="ghost">Meet the OptiArchitects</ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
