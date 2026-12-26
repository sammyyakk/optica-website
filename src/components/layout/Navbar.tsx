"use client";

import Logo from "@/components/brand/Logo";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { useLenis } from "@/lib/motion/LenisProvider";
import { ButtonLink } from "@/components/ui/Button";
import { JOIN_URL, LINKS } from "./nav-links";
import LiquidGlass from "@/components/optics/LiquidGlass";
import { page } from "@/components/optics/rest";
import NavLens from "./NavLens";
import s from "./navbar.module.css";
import SoundToggle from "@/components/sound/SoundToggle";

const ROWS = [{ name: "Home", href: "/" }, ...LINKS];

export default function Navbar() {
  const pathname = usePathname();
  const lenis = useLenis();
  const bar = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLSpanElement>(null);
  const tuck = useRef<(away: boolean) => void>(() => {});
  const openRef = useRef(false);
  const [open, setOpen] = useState(false);

  // tucks away while reading down, returns on the way up
  useEffect(() => {
    let last = scrollY;
    let hidden = false;
    let length = 1;
    const html = document.documentElement;
    tuck.current = (away) => {
      if (away === hidden) return;
      hidden = away;
      // bars that park under this one move up into its place
      html.toggleAttribute("data-nav-away", away);
      gsap.to(bar.current, { yPercent: away ? -150 : 0, duration: 0.7, overwrite: true });
    };
    const onScroll = () => {
      const y = page.y;
      const hide = y > last && y > 300 && !openRef.current;
      if (Math.abs(y - last) > 3) tuck.current(hide);
      beam.current!.style.transform = `scaleX(${Math.min(1, y / length).toFixed(4)})`;
      last = y;
    };
    const ro = new ResizeObserver(() => (length = Math.max(1, html.scrollHeight - innerHeight)));
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      ro.disconnect();
      html.removeAttribute("data-nav-away");
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useGSAP(
    () => {
      openRef.current = open;
      const m = menu.current!;
      const rows = m.querySelectorAll("[data-row]");
      const quick = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1;
      if (open) {
        lenis?.stop();
        gsap.set(m, { visibility: "visible" });
        gsap.fromTo(rows, { xPercent: (i) => (i % 2 ? 101 : -101) }, { xPercent: 0, duration: 0.7 * quick, stagger: 0.05 * quick, ease: "power4.out", overwrite: true });
      } else if (m.style.visibility === "visible") {
        lenis?.start();
        gsap.to(rows, { xPercent: (i) => (i % 2 ? -101 : 101), duration: 0.5 * quick, stagger: 0.03 * quick, ease: "power4.in", overwrite: true, onComplete: () => void gsap.set(m, { visibility: "hidden" }) });
      }
    },
    { dependencies: [open, lenis] },
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-[100]">
      <div ref={bar} onFocusCapture={() => tuck.current(false)} className="wrap relative z-10 pt-3">
        <nav
          aria-label="Primary"
                    onPointerMove={(e) => e.currentTarget.style.setProperty("--mx", `${Math.round(e.clientX - e.currentTarget.getBoundingClientRect().left)}px`)}
          className={`${s.bar} pointer-events-auto`}
        >
          <LiquidGlass />
          <Link href="/" aria-label="BVP Optica home" className="block shrink-0 py-3">
            <Logo className="h-[1.3rem] w-auto md:h-[1.7rem]" />
          </Link>
          <NavLens pathname={pathname} />
          <div className="flex items-center gap-2">
            <SoundToggle />
            <ButtonLink href={JOIN_URL} className="!hidden !min-h-11 !px-6 sm:!inline-flex">Join</ButtonLink>
            <button type="button" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen((v) => !v)} className="btn btn-line !min-h-11 !px-5 lg:!hidden">
              {open ? "Close" : "Menu"}
            </button>
          </div>
          <span ref={beam} aria-hidden className={s.beam} />
        </nav>
      </div>

      <div id="site-menu" ref={menu} inert={!open} data-lenis-prevent className="pointer-events-auto invisible fixed inset-0 overflow-hidden lg:hidden">
        <ul className="flex h-dvh flex-col">
          {ROWS.map((l) => (
            <li key={l.href} data-row className="flex-1 border-b border-line bg-ink first:pt-[var(--nav-h)]">
              <Link href={l.href} onClick={() => l.href === pathname && setOpen(false)} className="d3 flex h-full items-center px-5 !text-[clamp(1.8rem,9vw,3.4rem)]">{l.name}</Link>
            </li>
          ))}
          <li data-row className="bg-violet text-ink">
            <a href={JOIN_URL} target="_blank" rel="noopener noreferrer" className="d4 flex h-20 items-center px-5">Join Optica</a>
          </li>
        </ul>
      </div>
    </header>
  );
}
