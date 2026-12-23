"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, DESKTOP_MOTION, MOTION, useGSAP, lag } from "@/lib/motion/gsap";
import { ButtonLink } from "@/components/ui/Button";
import { Type } from "@/components/kit/Type";
import { Enter } from "@/components/kit/Enter";
import Interference from "@/components/optics/Interference";
import Dispersion from "./Dispersion";

const SIDES = [
  { id: "mission", title: "Mission", text: "To advance every frontier of technology by giving students real opportunities to learn, research and collaborate. We build a community where innovation thrives and members explore cutting-edge technologies together." },
  { id: "vision", title: "Vision", text: "To establish BVP Optica as the coolest tech chapter on campus, empowering the next generation of technologists and engineers, and to see our members contribute to advances across every frontier of tech, globally." },
];

const ACTIVITIES = [
  { title: "Workshops and seminars", text: "Interactive sessions with industry experts covering AI, ML, MLOps, cybersecurity, robotics, blockchain, cloud, AR/VR, IoT and optics." },
  { title: "Research opportunities", text: "Access to research projects and global collaborations." },
  { title: "Networking events", text: "Professionals, alumni and peers, through our global network." },
  { title: "Competitions", text: "Ideathons, quizzes and technical competitions." },
  { title: "Publications", text: "Exclusive access to journals, magazines and research papers." },
  { title: "Community", text: "A close-knit community driving innovation together." },
];

export default function AboutClient({ years }: { years: number }) {
  const root = useRef<HTMLDivElement>(null);
  const history = [
    { when: "2019", text: "Dr. Yugnanda Puri founded the club at Bharati Vidyapeeth's College of Engineering, Delhi." },
    { when: "A new name", text: "BVP OSA became BVP Optica when the Optical Society of America became Optica." },
    { when: "Today", text: `${years} years on, the chapter spans every frontier of tech, not only optics.` },
  ];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        // one slab, two faces
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: "[data-slab]", start: "top top", end: "bottom bottom", scrub: lag(0.6) } })
          .fromTo("[data-turn]", { rotateX: 0 }, { rotateX: 180, duration: 1, ease: "power2.inOut" }, 0.55)
          .fromTo("[data-turn]", { scale: 1 }, { keyframes: { scale: [1, 0.78, 1] }, duration: 1 }, 0.55)
          .to({}, { duration: 0.55 });
        gsap.fromTo("[data-slab-in]", { rotateX: -50, y: 220, scale: 0.7 }, { rotateX: 0, y: 0, scale: 1, ease: "power2.out", scrollTrigger: { trigger: "[data-slab]", start: "top 95%", end: "top top", scrub: lag(0.6) } });

        gsap.fromTo("[data-spine]", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: "[data-history]", start: "top 70%", end: "bottom 55%", scrub: lag(0.5) } });
        gsap.utils.toArray<HTMLElement>("[data-era]").forEach((e) =>
          gsap.fromTo(e.children, { clipPath: "inset(0% 100% 0% 0%)", x: -60 }, { clipPath: "inset(0% 0% -20% 0%)", x: 0, ease: "power2.out", stagger: 0.15, scrollTrigger: innerWidth < 768 ? { trigger: e, start: "top 84%", once: true } : { trigger: e, start: "top 82%", end: "top 42%", scrub: lag(0.6) } }),
        );

        // the portrait opens like an emerald cut
        gsap.fromTo(
          "[data-cut]",
          { clipPath: "inset(40% 38% 40% 38% round 240px)" },
          { clipPath: "inset(0% 0% 0% 0% round 30px)", ease: "power2.inOut", scrollTrigger: { trigger: "[data-cut]", start: "top 88%", end: "top 18%", scrub: lag(0.6) } },
        );
        gsap.fromTo("[data-cut] img", { scale: 1.6 }, { scale: 1.05, ease: "none", scrollTrigger: { trigger: "[data-cut]", start: "top bottom", end: "bottom top", scrub: lag(0.6) } });
      });

      mm.add(DESKTOP_MOTION, () => {
        const track = root.current!.querySelector<HTMLElement>("[data-track]")!;
        const far = () => track.scrollWidth - innerWidth;
        const plates = gsap.utils.toArray<HTMLElement>("[data-act]");
        const lean = () =>
          plates.forEach((p) => {
            const b = p.getBoundingClientRect();
            const d = gsap.utils.clamp(-1.2, 1.2, (b.left + b.width / 2 - innerWidth / 2) / innerWidth);
            (p.firstElementChild as HTMLElement).style.transform = `perspective(1300px) translateZ(${-Math.abs(d) * 260}px) rotateY(${d * -58}deg)`;
          });
        gsap.to(track, { x: () => -far(), ease: "none", onUpdate: lean, scrollTrigger: { trigger: "[data-acts]", start: "top top", end: "bottom bottom", scrub: lag(0.6), invalidateOnRefresh: true } });
        lean();
      });
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-act]").forEach((p, i) =>
          gsap.fromTo(p.firstElementChild, { rotateY: i % 2 ? -62 : 62, x: i % 2 ? 90 : -90, autoAlpha: 0, transformPerspective: 900 }, { rotateY: 0, x: 0, autoAlpha: 1, ease: "power2.out", scrollTrigger: { trigger: p, start: "top 98%", end: "top 74%", scrub: lag(0.5) } }),
        );
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="overflow-x-clip">
      <Dispersion />

      <section data-cursor="caustic" data-slab aria-label="Mission and vision" className="relative motion-safe:h-[210svh] md:motion-safe:h-[300svh]">
        <div className="wrap grid place-items-center [perspective:1700px] motion-safe:sticky motion-safe:top-0 motion-safe:h-lvh motion-reduce:gap-6">
          <div data-slab-in className="w-full [transform-style:preserve-3d]">
            <div data-turn className="relative w-full [transform-style:preserve-3d] motion-reduce:space-y-6">
              {SIDES.map((s, i) => (
                <div key={s.id} className={`plate lit p-7 [backface-visibility:hidden] motion-safe:min-h-[62svh] md:motion-safe:min-h-[72svh] md:p-[4.5vw] ${i ? "motion-safe:!absolute motion-safe:inset-0 motion-safe:[transform:rotateX(180deg)]" : ""}`}>
                  <h2 className="d1 metal lit w-fit">{s.title}</h2>
                  <p className="mt-8 max-w-[34ch] font-display text-[clamp(1.6rem,2.7vw,3rem)] font-medium leading-[1.16] tracking-[-0.025em] md:mt-[5vw] md:ml-auto">{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section data-acts aria-labelledby="what" className="relative py-[7vh] md:py-[14vh] lg:py-0 lg:motion-safe:h-[480svh]">
        <div className="lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:flex lg:motion-safe:h-svh lg:motion-safe:items-center lg:overflow-hidden">
          <div data-track className="flex w-full flex-col gap-4 px-[var(--gutter)] lg:w-max lg:flex-row lg:items-center lg:gap-[3vw] lg:motion-reduce:w-full lg:motion-reduce:flex-wrap">
            <div className="mb-10 shrink-0 lg:mb-0 lg:w-[62vw]"><Type id="what" lines={["What", "we do"]} className="d1" /></div>
            {ACTIVITIES.map((a) => (
              <article key={a.title} data-act className="shrink-0 lg:w-[34vw]">
                <div className="plate lit flex lg:min-h-[15rem] flex-col justify-between gap-10 p-7 lg:h-[64svh] lg:p-[2.6vw]">
                  <h3 className="d2 !text-[clamp(2.1rem,3.9vw,4.6rem)]">{a.title.split(" ").map((w) => <span key={w} className="metal lit block w-fit">{w}</span>)}</h3>
                  <p className="lede">{a.text}</p>
                </div>
              </article>
            ))}
            <div aria-hidden className="hidden w-[8vw] shrink-0 lg:block" />
          </div>
        </div>
      </section>

      <section data-cursor="wave" data-history aria-label="History" className="wrap relative py-[9vh] md:py-[18vh]">
        <div aria-hidden className="absolute bottom-[9vh] left-[var(--gutter)] top-[9vh] md:bottom-[18vh] md:top-[18vh] w-px bg-line">
          <div data-spine className="absolute -left-px inset-y-0 w-[3px] origin-top bg-[linear-gradient(to_bottom,#6f56d6,#A48FF5_40%,#fff_80%,#E91E63)] shadow-[0_0_22px_rgb(164_143_245/0.9)]" />
        </div>
        <ol className="space-y-[8vh] md:space-y-[16vh] pl-8 md:pl-[8vw]">
          {history.map((h) => (
            <li key={h.when} data-era>
              <h2 className="d1 metal lit tnum w-fit !text-[clamp(4rem,15vw,17rem)]">{h.when}</h2>
              <p className="d3 mt-4 max-w-[26ch]">{h.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section data-cursor="figure" aria-labelledby="affiliation" className="relative overflow-hidden py-[11vh] md:py-[22vh]">
        <Interference mode={5} className="absolute inset-0 opacity-70 [mask:linear-gradient(transparent,#000_30%,#000_70%,transparent)]" />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70vmax_circle_at_20%_50%,rgb(10_3_32/0.9),transparent)]" />
        <div className="wrap relative">
          <Type id="affiliation" lines={["Optica,", "formerly OSA"]} className="d1" />
          <Enter>
            <p className="lede mt-8 !text-white">BVP Optica is Optica&apos;s chapter on campus. Optica was formerly OSA, the Optical Society of America. Membership connects every one of us to a global network of researchers, journals and events.</p>
            <div className="mt-9"><ButtonLink href="https://www.optica.org/" tone="line">Visit Optica</ButtonLink></div>
          </Enter>
        </div>
      </section>

      <section aria-labelledby="advisor" className="wrap grid gap-12 py-[8vh] md:py-[16vh] md:grid-cols-12 md:items-center">
        <div data-cut className="relative aspect-[4/5] overflow-hidden rounded-[30px] md:col-span-5">
          <Image src="/team/yugnanda-puri.jpg" alt="Dr. Yugnanda Puri, faculty advisor of BVP Optica" fill sizes="(min-width: 768px) 40vw, 92vw" className="object-cover" />
        </div>
        <div className="md:col-span-7 md:pl-[3vw]">
          <Type id="advisor" lines={["Dr. Yugnanda", "Puri"]} className="d2" share={0.52} />
          <Enter each={0.1}>
            <p className="lede mt-6 !text-white">Founder and faculty advisor. President, Institute Innovation Cell, IIC (AICTE, Ministry of Education).</p>
            <p className="mt-5 max-w-[56ch] text-mist">Having founded this club in 2019, Dr. Puri has been key in establishing and nurturing it ever since. A Ph.D. in Optical Communication, Dean of R&amp;D and associate professor, Dr. Puri has been a driving force behind the chapter&apos;s growth.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="/team">Meet the team</ButtonLink>
              <ButtonLink href="/events" tone="line">See events</ButtonLink>
            </div>
          </Enter>
        </div>
      </section>
    </div>
  );
}
