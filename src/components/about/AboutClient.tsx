"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, SplitText, useGSAP } from "@/lib/motion/gsap";
import { Reveal, SplitHeading } from "@/components/ui/Reveal";
import { Marquee } from "@/components/ui/Marquee";
import { ButtonLink } from "@/components/ui/Button";

const TOPICS = ["AI", "ML", "MLOps", "Cybersecurity", "Robotics", "Blockchain", "Cloud", "AR/VR", "IoT", "Optics"];

const MISSION =
  "To advance every frontier of technology by giving students real opportunities to learn, research and collaborate. We build a community where innovation thrives and members explore cutting-edge technologies together.";

const VISION =
  "To establish BVP Optica as the coolest tech chapter on campus, empowering the next generation of technologists and engineers, and to see our members contribute to advances across every frontier of tech, globally.";

const ACTIVITIES = [
  { title: "Workshops & seminars", text: "Interactive sessions with industry experts covering AI, ML, MLOps, cybersecurity, robotics, blockchain, cloud, AR/VR, IoT, optics, and everything in between." },
  { title: "Research opportunities", text: "Access to cutting-edge research projects and global collaborations." },
  { title: "Networking events", text: "Connect with professionals, alumni, and peers through our global network." },
  { title: "Competitions", text: "Participate in ideathons, quizzes, and technical competitions." },
  { title: "Publications", text: "Exclusive access to journals, magazines, and research papers." },
  { title: "Community", text: "Join a close-knit community driving innovation together." },
];

const FACTS = ["Ph.D. in Optical Communication", "Dean of R&D", "Associate Professor", "Founded BVP Optica in 2019"];

export default function AboutClient({ years }: { years: number }) {
  const root = useRef<HTMLDivElement>(null);
  const mission = useRef<HTMLParagraphElement>(null);
  const missionSection = useRef<HTMLElement>(null);

  // The one scrubbed moment on this page: the mission lights up word by word.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let split: SplitText | undefined;
        document.fonts.ready.then(() => {
          if (!mission.current) return;
          split = SplitText.create(mission.current, { type: "words", autoSplit: true });
          gsap.set(mission.current, { visibility: "visible" });
          gsap.fromTo(
            split.words,
            { opacity: 0.14 },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.12,
              scrollTrigger: { trigger: missionSection.current, start: "top 60%", end: "bottom 60%", scrub: 0.6 },
            },
          );
        });
        return () => split?.revert();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      {/* Hero */}
      <section className="surface-ink relative flex min-h-[100svh] flex-col justify-end overflow-hidden pb-16 pt-36 md:pb-24">
        <div aria-hidden className="glow-top pointer-events-none absolute inset-0" />
        <div className="wrap relative">
          <p className="eyebrow mb-8">About</p>
          <SplitHeading as="h1" trigger={false} delay={0.2} className="h-hero max-w-[10ch]">
            About BVP <span className="text-spectrum">Optica</span>
          </SplitHeading>
          <Reveal className="mt-10 md:mt-14">
            <p className="lede max-w-[54ch]">
              Igniting passion for all things tech, from AI and cybersecurity to robotics and optics, through education, innovation, and global collaboration.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Topics */}
      <section aria-label="Topics we cover" className="overflow-hidden border-y border-white/10 bg-ink-deep py-8 md:py-12">
        <Marquee speed={36}>
          {TOPICS.map((t) => (
            <span key={t} className="flex items-center gap-12 font-display text-[clamp(2.25rem,1rem+4vw,5.5rem)] font-bold leading-none tracking-[-0.03em] text-paper">
              {t}
              <span aria-hidden className="size-2 rounded-full bg-violet" />
            </span>
          ))}
        </Marquee>
      </section>

      {/* 01 Mission */}
      <section ref={missionSection} aria-labelledby="mission" className="relative overflow-hidden bg-void py-24 md:min-h-[120svh] md:py-40">
        <div aria-hidden className="glow-corner pointer-events-none absolute inset-0" />
        <div className="wrap relative grid gap-8 md:grid-cols-12">
          <div className="md:col-span-3">
            <p className="eyebrow md:sticky md:top-28">01</p>
            <h2 id="mission" className="h-title mt-3 md:sticky md:top-36">Our mission</h2>
          </div>
          <p ref={mission} data-split className="font-display text-[clamp(1.75rem,1rem+2.8vw,3.6rem)] font-medium leading-[1.12] tracking-[-0.025em] md:col-span-9">
            {MISSION}
          </p>
        </div>
      </section>

      {/* 02 Vision */}
      <section aria-labelledby="vision" className="border-t border-white/10 bg-ink py-24 md:py-40">
        <div className="wrap grid gap-8 md:grid-cols-12">
          <div className="md:col-span-3">
            <p className="eyebrow">02</p>
            <h2 id="vision" className="h-title mt-3">Our vision</h2>
          </div>
          <Reveal className="md:col-span-9">
            <p className="font-display text-[clamp(1.75rem,1rem+2.8vw,3.6rem)] font-medium leading-[1.12] tracking-[-0.025em] text-mist">{VISION}</p>
          </Reveal>
        </div>
      </section>

      {/* What we do */}
      <section aria-labelledby="what" className="bg-void py-24 md:py-40">
        <div className="wrap">
          <p className="eyebrow mb-6">03</p>
          <SplitHeading as="h2" className="h-display mb-14 md:mb-24" >
            <span id="what">What we do</span>
          </SplitHeading>
          <Reveal as="ul" stagger={0.08} y={30}>
            {ACTIVITIES.map((a, i) => (
              <li key={a.title} className="group grid gap-3 border-t border-white/10 py-8 transition-colors duration-300 hover:border-violet/60 md:grid-cols-12 md:gap-8 md:py-12">
                <span className="font-mono text-xs tracking-[0.14em] text-violet tnum md:col-span-1 md:pt-3">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="font-display text-[clamp(1.75rem,1rem+2.4vw,3.5rem)] font-semibold leading-none tracking-[-0.03em] transition-transform duration-500 ease-(--ease-out-expo) group-hover:translate-x-3 md:col-span-6">
                  {a.title}
                </h3>
                <p className="max-w-[46ch] text-mist md:col-span-5 md:col-start-8 md:pt-2">{a.text}</p>
              </li>
            ))}
            <li aria-hidden className="border-t border-white/10" />
          </Reveal>
        </div>
      </section>

      {/* History */}
      <section aria-labelledby="history" className="border-t border-white/10 bg-ink-deep py-24 md:py-40">
        <div className="wrap grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="eyebrow mb-6">04</p>
            <h2 id="history" className="h-title mb-8">Since 2019</h2>
            <p aria-hidden className="font-display text-[clamp(7rem,3rem+18vw,18rem)] font-bold leading-[0.8] tracking-[-0.05em] text-spectrum">2019</p>
          </div>
          <Reveal as="ol" stagger={0.12} className="flex flex-col gap-10 md:col-span-6 md:col-start-7 md:pt-4">
            <li className="border-l border-violet pl-6">
              <p className="eyebrow mb-3 tnum">2019</p>
              <p className="font-display text-2xl font-medium leading-snug tracking-tight md:text-3xl">Dr. Yugnanda Puri founded the club at Bharati Vidyapeeth&apos;s College of Engineering, Delhi.</p>
            </li>
            <li className="border-l border-white/15 pl-6">
              <p className="eyebrow mb-3">Same chapter, new name</p>
              <p className="font-display text-2xl font-medium leading-snug tracking-tight md:text-3xl">BVP OSA became BVP Optica when the Optical Society of America became Optica.</p>
            </li>
            <li className="border-l border-white/15 pl-6">
              <p className="eyebrow mb-3 tnum">Today</p>
              <p className="font-display text-2xl font-medium leading-snug tracking-tight md:text-3xl">{years} years on, the chapter spans every frontier of tech, not only optics.</p>
            </li>
          </Reveal>
        </div>
      </section>

      {/* Affiliation */}
      <section aria-labelledby="affiliation" className="bg-void py-24 md:py-40">
        <div className="wrap grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="eyebrow mb-6">05</p>
            <h2 id="affiliation" className="h-title">Optica, formerly OSA</h2>
          </div>
          <Reveal className="md:col-span-6 md:col-start-7">
            <p className="lede mb-8">
              BVP Optica is Optica&apos;s chapter on campus. Optica was formerly OSA, the Optical Society of America. Membership connects every one of us to a global network of researchers, journals and events.
            </p>
            <ButtonLink href="https://www.optica.org/" variant="line">Visit Optica</ButtonLink>
          </Reveal>
        </div>
      </section>

      {/* Faculty advisor */}
      <section aria-labelledby="advisor" className="border-t border-white/10 bg-ink py-24 md:py-40">
        <div className="wrap grid items-center gap-12 md:grid-cols-12 md:gap-16">
          <Reveal className="md:col-span-4">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] border border-white/10">
              <Image src="/yugnanda_mam.jpg" alt="Dr. Yugnanda Puri, faculty advisor of BVP Optica" fill sizes="(min-width:768px) 30vw, 100vw" className="object-cover" />
            </div>
          </Reveal>
          <Reveal className="md:col-span-7 md:col-start-6">
            <p className="eyebrow mb-6">Faculty advisor</p>
            <h2 id="advisor" className="h-display mb-6">Dr. Yugnanda Puri</h2>
            <p className="mb-8 font-mono text-xs uppercase leading-relaxed tracking-[0.12em] text-fog">
              President, Institute Innovation Cell
              <br />
              IIC (AICTE, Ministry of Education)
            </p>
            <p className="lede mb-8 max-w-[52ch]">
              Having founded this club in 2019, Dr. Puri has been key in establishing and nurturing it ever since. With a Ph.D. in Optical Communication and extensive experience in academia, Dr. Puri has been a driving force behind BVP Optica&apos;s growth and success.
            </p>
            <blockquote className="mb-8 border-l border-violet pl-6 font-display text-2xl font-medium leading-snug tracking-tight md:text-3xl">
              &ldquo;Empowering students to explore the fascinating world of optics and photonics through innovation and collaboration.&rdquo;
            </blockquote>
            <ul className="flex flex-wrap gap-2">
              {FACTS.map((f) => (
                <li key={f} className="rounded-full border border-white/12 px-4 py-2 font-mono text-xs uppercase tracking-wider text-mist">{f}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Join */}
      <section aria-labelledby="join" className="surface-ink relative flex min-h-[100svh] items-center overflow-hidden py-28">
        <div aria-hidden className="glow-mid pointer-events-none absolute inset-0" />
        <div className="wrap relative">
          <p className="eyebrow mb-8">Join the chapter</p>
          <SplitHeading as="h2" className="h-display mb-12 max-w-[14ch]">
            <span id="join">Light is the language. Come learn to <span className="text-spectrum">speak it.</span></span>
          </SplitHeading>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="https://www.optica.org/get_involved/students/">Become a member</ButtonLink>
            <ButtonLink href="/events" variant="ghost">See events</ButtonLink>
            <ButtonLink href="/team" variant="ghost">Meet the team</ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
