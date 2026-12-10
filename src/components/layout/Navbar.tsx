"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { useLenis } from "@/lib/motion/LenisProvider";
import { ButtonLink } from "@/components/ui/Button";

const LINKS = [
  { name: "About", href: "/about" },
  { name: "Events", href: "/events" },
  { name: "Team", href: "/team" },
  { name: "Blog", href: "/blog" },
  { name: "OptiArchitects", href: "/optiarchitects" },
];
const JOIN = "https://www.optica.org/get_involved/students/";

export default function Navbar() {
  const pathname = usePathname();
  const lenis = useLenis();
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const menuOpenRef = useRef(false);

  // hide on scroll down, show on scroll up; solid after the fold
  useEffect(() => {
    let last = window.scrollY;
    let hidden = false;
    const el = bar.current;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 24);
      const shouldHide = y > last && y > 240;
      if (shouldHide !== hidden && el && !menuOpenRef.current) {
        hidden = shouldHide;
        gsap.to(el, { yPercent: hidden ? -110 : 0, duration: 0.6, ease: "power3.out", overwrite: true });
      }
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useGSAP(
    () => {
      gsap.from(bar.current, { yPercent: -100, autoAlpha: 0, duration: 1.2, delay: 0.2, ease: "expo.out" });
      const m = menu.current!;
      tl.current = gsap
        .timeline({ paused: true, defaults: { ease: "expo.inOut" } })
        .set(m, { visibility: "visible" })
        .fromTo(m, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.9 })
        .fromTo(m.querySelectorAll("[data-m]"), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06 }, "-=0.45")
        .fromTo(m.querySelectorAll("[data-f]"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.05, ease: "expo.out" }, "-=0.5");
    },
    { scope: bar },
  );

  useEffect(() => {
    menuOpenRef.current = open;
    const t = tl.current;
    if (!t) return;
    if (open) {
      t.timeScale(1).play();
      lenis?.stop();
      gsap.to(bar.current, { yPercent: 0, duration: 0.3, overwrite: true });
    } else {
      t.timeScale(1.4).reverse();
      lenis?.start();
    }
  }, [open, lenis]);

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
    <header ref={bar} className="fixed inset-x-0 top-0 z-50">
      <div
        className={`transition-[background-color,backdrop-filter,border-color] duration-500 border-b ${
          solid && !open ? "bg-ink/55 backdrop-blur-xl border-violet/15 shadow-[0_20px_60px_-30px_rgb(164_143_245/0.6)]" : "border-transparent"
        }`}
      >
        <nav aria-label="Primary" className="wrap flex h-[var(--nav-h)] items-center justify-between gap-6">
          <Link href="/" aria-label="BVP Optica home" className="relative z-[60] block shrink-0">
            <Image
              src="/navbar_logo_light.png"
              alt="BVP Optica, formerly OSA"
              width={4976}
              height={592}
              priority
              className="h-6 w-auto md:h-7"
            />
          </Link>

          <ul className="hidden items-center gap-9 lg:flex">
            {LINKS.map((l) => {
              const active = pathname === l.href || pathname.startsWith(l.href + "/");
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className="group relative block py-2 text-[0.92rem] text-mist transition-colors hover:text-paper aria-[current=page]:text-paper"
                  >
                    {l.name}
                    <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[linear-gradient(90deg,#A48FF5,#E91E63)] shadow-[0_0_10px_#A48FF5] transition-transform duration-500 ease-(--ease-out-expo) group-hover:scale-x-100 group-aria-[current=page]:scale-x-100" />
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="relative z-[60] flex items-center gap-3">
            <ButtonLink href={JOIN} variant="solid" className="hidden h-10 px-5 sm:inline-flex">
              Join Optica
            </ButtonLink>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((v) => !v)}
              className="relative grid size-11 place-items-center rounded-full border border-white/15 bg-white/[0.04] lg:hidden"
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span aria-hidden className={`absolute h-px w-5 bg-paper transition-transform duration-500 ease-(--ease-out-expo) ${open ? "rotate-45" : "-translate-y-[3px]"}`} />
              <span aria-hidden className={`absolute h-px w-5 bg-paper transition-transform duration-500 ease-(--ease-out-expo) ${open ? "-rotate-45" : "translate-y-[3px]"}`} />
            </button>
          </div>
        </nav>
      </div>

      <div
        id="site-menu"
        ref={menu}
        data-lenis-prevent
        inert={!open}
        className="invisible fixed inset-0 z-[55] flex flex-col justify-between overflow-y-auto bg-ink px-[var(--gutter)] pb-10 pt-28 lg:hidden"
      >
        <ul className="flex flex-col gap-1">
          {[{ name: "Home", href: "/" }, ...LINKS].map((l, i) => (
            <li key={l.href} className="overflow-hidden">
              <Link
                data-m
                href={l.href}
                className="flex items-baseline gap-4 py-2 font-display text-[clamp(2.5rem,11vw,4.5rem)] font-semibold leading-none tracking-tight text-paper"
              >
                <span className="font-mono text-xs tracking-widest text-violet">0{i + 1}</span>
                {l.name}
              </Link>
            </li>
          ))}
        </ul>
        <div data-f className="flex flex-col gap-6">
          <ButtonLink href={JOIN} className="w-full">Join Optica</ButtonLink>
          <p className="font-mono text-xs uppercase tracking-widest text-fog">bvpoptica@gmail.com</p>
        </div>
      </div>
    </header>
  );
}
