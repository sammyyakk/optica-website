"use client";

import { useRef } from "react";
import Link from "next/link";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { isActive, LINKS } from "./nav-links";
import s from "./navbar.module.css";

/**
 * The links with a bright lens lying over one of them. It rests on the current
 * page and flows to whatever is pointed at: the leading edge runs ahead, and
 * while it moves its light comes apart into violet and pink.
 */
export default function NavLens({ pathname }: { pathname: string }) {
  const root = useRef<HTMLDivElement>(null);
  const here = LINKS.findIndex((l) => isActive(pathname, l.href));

  useGSAP(
    () => {
      const el = root.current!;
      const [violet, pink, lens] = Array.from(el.querySelectorAll<HTMLElement>("[data-layer]"));
      const items = Array.from(el.querySelectorAll<HTMLElement>("li"));
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const at = { l: 0, r: 0 };
      let shown = false;
      let was = 0;
      const clip = (n: HTMLElement, by: number, grow: number) => (n.style.clipPath = `inset(0 ${(el.offsetWidth - at.r - by - grow).toFixed(1)}px 0 ${(at.l + by - grow).toFixed(1)}px round 999px)`);
      const paint = () => {
        const mid = (at.l + at.r) / 2;
        const v = gsap.utils.clamp(-9, 9, (mid - was) * 0.7);
        was = mid;
        clip(lens, 0, 0);
        clip(violet, -v, 0);
        clip(pink, v, 0);
      };
      const go = (i: number, jump = false) => {
        const on = i >= 0;
        gsap.to([violet, pink, lens], { opacity: on ? 1 : 0, duration: 0.25, overwrite: "auto" });
        if (!on) return void (shown = false);
        const l = items[i].offsetLeft;
        const r = l + items[i].offsetWidth;
        if (!shown) Object.assign(at, { l: jump ? l : (l + r) / 2 - 12, r: jump ? r : (l + r) / 2 + 12 });
        if (!shown) was = (l + r) / 2;
        shown = true;
        const right = l > at.l;
        const t = still || jump ? 0 : 1;
        gsap.to(at, { l, duration: (right ? 0.62 : 0.34) * t, ease: "power3.out", overwrite: "auto", onUpdate: paint });
        gsap.to(at, { r, duration: (right ? 0.34 : 0.62) * t, ease: "power3.out", overwrite: "auto", onUpdate: paint, onComplete: paint });
      };
      const rest = () => go(here);
      go(here, true);
      const offs = items.map((n, i) => {
        const enter = () => go(i);
        n.addEventListener("pointerenter", enter);
        n.addEventListener("focusin", enter);
        return () => {
          n.removeEventListener("pointerenter", enter);
          n.removeEventListener("focusin", enter);
        };
      });
      el.addEventListener("pointerleave", rest);
      el.addEventListener("focusout", rest);
      const ro = new ResizeObserver(() => el.offsetWidth && go(here, true));
      ro.observe(el);
      return () => {
        offs.forEach((f) => f());
        el.removeEventListener("pointerleave", rest);
        el.removeEventListener("focusout", rest);
        ro.disconnect();
      };
    },
    { scope: root, dependencies: [here] },
  );

  return (
    <div ref={root} className={s.links}>
      <ul className={s.row}>
        {LINKS.map((l, i) => (
          <li key={l.href}>
            <Link href={l.href} aria-current={i === here ? "page" : undefined} data-cursor="point" className={s.link}>{l.name}</Link>
          </li>
        ))}
      </ul>
      {[s.violet, s.pink, s.lens].map((layer) => (
        <div key={layer} data-layer aria-hidden className={`${s.layer} ${layer}`}>
          {layer === s.lens && LINKS.map((l) => <span key={l.href} className={s.link}><span>{l.name}</span></span>)}
        </div>
      ))}
    </div>
  );
}
