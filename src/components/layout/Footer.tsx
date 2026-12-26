"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { load3d } from "@/components/optics/load";
import { STACKED } from "@/components/brand/mark";
import { Type } from "@/components/kit/Type";
import { ICONS } from "@/components/team/Socials";
import { JOIN_URL, LINKS } from "./nav-links";
import f from "./footer.module.css";

const FOLLOW = [
  { icon: "instagram", href: "https://instagram.com/bvpoptica" },
  { icon: "linkedin", href: "https://www.linkedin.com/company/bvp-optica/" },
  { icon: "twitter", href: "https://twitter.com/bvpoptica" },
] as const;
const CONTACT = [
  { label: "General", email: "contact@bvpoptica.com" },
  { label: "Sponsorship", email: "outreach@bvpoptica.com" },
  { label: "Presidents", email: "president@bvpoptica.com" },
];
const ELSEWHERE = [
  { name: "OptiArchitects", href: "/optiarchitects" },
  { name: "Optica", href: "https://www.optica.org/" },
  { name: "BVCOE Delhi", href: "https://bvcoend.ac.in/" },
  { name: "All links", href: "/links" },
];

/** OPTICA as drawn in the logo, and the box those seven letters fill. */
const LETTERS = STACKED.parts.filter((p) => ["O", "P2", "T1", "T2", "I", "C", "A"].includes(p.id)).map((p) => p.d);
const BOX = { x: 0, y: 171.6, w: 653, h: 115.6 };

/** The word stands in a dark room as coloured glass; the pointer is the lamp. */
export default function Footer() {
  const room = useRef<HTMLDivElement>(null);
  const word = useRef<SVGSVGElement>(null);
  useEffect(
    () =>
      load3d(() => import("./footer-light"), (m) => {
        const stop = m.mountFooterLight(room.current!, word.current as unknown as HTMLElement, LETTERS, BOX);
        word.current!.style.opacity = "0";
        return stop;
      }, room.current!),
    [],
  );
  return (
    <footer className="relative z-10 overflow-hidden">
      <div className="wrap relative z-10 pt-[11vh] md:pt-[22vh]">
        <Type lines={["Light is", "the language.", "Come learn", "to speak it."]} share={0.72} className="d1" />
        <div className="mt-12 flex flex-wrap gap-3">
          <ButtonLink href={JOIN_URL}>Become a member</ButtonLink>
          <ButtonLink href="mailto:contact@bvpoptica.com" tone="line">contact@bvpoptica.com</ButtonLink>
        </div>
      </div>
      <div data-cursor="caustic" className="relative mt-[4vh] flex min-h-[88svh] flex-col justify-end md:min-h-svh">
        {/* starts above its own box so the light reaches the heading */}
        <div ref={room} aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 top-[-30vh] bg-[linear-gradient(to_bottom,transparent,rgb(6_1_20)_24%)]" />
        <div className="wrap relative flex flex-1 items-center py-[8vh]">
          <svg ref={word} aria-hidden viewBox={`${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`} className="block w-full" fill="#2a1a63">
            {LETTERS.map((d) => <path key={d.slice(0, 24)} d={d} />)}
          </svg>
        </div>
        <nav aria-label="Footer" className="wrap relative">
          <ul className={f.pages}>
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} data-glow data-cursor="slit" data-t={l.name} className={f.page}>{l.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <address className="wrap relative mt-10 not-italic md:mt-14">
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:flex lg:justify-between">
            {CONTACT.map(({ label, email }) => (
              <div key={email}>
                <dt className="text-mist">{label}</dt>
                <dd><a href={`mailto:${email}`} className={`${f.small} text-lg`}>{email}</a></dd>
              </div>
            ))}
            <div>
              <dt className="text-mist">Find us</dt>
              <dd>
                <a href="https://www.google.com/maps/search/?api=1&query=Bharati+Vidyapeeth%27s+College+of+Engineering+Paschim+Vihar+New+Delhi" target="_blank" rel="noopener noreferrer" className={`${f.small} max-w-[30ch] text-lg leading-snug`}>
                  Bharati Vidyapeeth&apos;s College of Engineering, Paschim Vihar, New Delhi
                </a>
              </dd>
            </div>
          </dl>
        </address>
        <div className="wrap relative mt-10 flex flex-col gap-8 md:mt-12 md:flex-row md:items-center md:justify-between">
          <ul className="flex gap-3">
            {FOLLOW.map(({ icon, href }) => (
              <li key={icon}>
                <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`BVP Optica on ${ICONS[icon].label}`} data-glow data-cursor="iris" className={f.disc}>
                  <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden><path d={ICONS[icon].path} /></svg>
                </a>
              </li>
            ))}
          </ul>
          <ul className="flex flex-wrap gap-x-7">
            {ELSEWHERE.map((l) => (
              <li key={l.name}>
                {l.href.startsWith("/") ? <Link href={l.href} className={f.small}>{l.name}</Link> : <a href={l.href} target="_blank" rel="noopener noreferrer" className={f.small}>{l.name}</a>}
              </li>
            ))}
          </ul>
        </div>
        <div className="wrap relative mt-6 flex justify-between gap-4 py-6 text-sm text-mist">
          <p>© {new Date().getFullYear()} BVP Optica</p>
          <p>Built by <a className="link-draw text-white" href="https://www.github.com/sammyyakk" target="_blank" rel="noopener noreferrer">sammyyakk</a></p>
        </div>
      </div>
    </footer>
  );
}
