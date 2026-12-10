"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, SplitText, useGSAP } from "@/lib/motion/gsap";
import { Reveal, SplitHeading } from "@/components/ui/Reveal";
import { Marquee } from "@/components/ui/Marquee";
import { ButtonLink } from "@/components/ui/Button";
import { Cpu, Users, Trophy, Newspaper, Network, FlaskConical, type LucideIcon } from "lucide-react";

const ICONS: LucideIcon[] = [Cpu, FlaskConical, Network, Trophy, Newspaper, Users];
const CHIP = "border border-violet/30 bg-violet/[0.08] shadow-[0_0_20px_-8px_rgb(164_143_245/0.8)]";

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
          split = SplitText.create(mission.current, { type: "words", autoSplit: true, aria: "none" });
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
      <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden pb-16 pt-36 md:pb-24">
        <div aria-hidden className="glow-top pointer-events-none absolute inset-0" />
        <div aria-hidden className="glow-corner pointer-events-none absolute inset-0" />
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
      <section aria-label="Topics we cover" className="overflow-hidden border-y border-violet/20 bg-violet/[0.04] py-8 shadow-[0_0_80px_-30px_rgb(164_143_245/0.5)_inset] md:py-12">
        <Marquee speed={36}>
          {TOPICS.map((t) => (
            <span key={t} className="flex items-center gap-12 font-display text-[clamp(2.25rem,1rem+4vw,5.5rem)] font-bold leading-none tracking-[-0.03em] text-paper [text-shadow:0_0_40px_rgb(164_143_245/0.35)]">
              {t}
              <span aria-hidden className="size-2 rounded-full bg-violet" />
            </span>
          ))}
        </Marquee>
      </section>

      {/* 01 Mission */}
      <section ref={missionSection} aria-labelledby="mission" className="relative overflow-hidden py-24 md:min-h-[120svh] md:py-40">
        <div aria-hidden className="glow-corner pointer-events-none absolute inset-0" />
        <div aria-hidden className="glow-mid pointer-events-none absolute inset-0" />
        <div className="wrap relative grid gap-8 md:grid-cols-12">
          <div className="md:col-span-3">
            <p className="eyebrow md:sticky md:top-28">01</p>
            <h2 id="mission" className="h-title mt-3 md:sticky md:top-36">Our <span className="text-spectrum">mission</span></h2>
          </div>
          <div className="card overflow-hidden p-7 md:col-span-9 md:p-14">
            <span aria-hidden className="num-ghost pointer-events-none absolute -right-2 -top-4 text-[8rem] md:text-[12rem]">01</span>
            <p ref={mission} data-split className="relative font-display text-[clamp(1.75rem,1rem+2.8vw,3.6rem)] font-medium leading-[1.12] tracking-[-0.025em]">
              {MISSION}
            </p>
          </div>
        </div>
      </section>

      {/* 02 Vision */}
      <section aria-labelledby="vision" className="relative overflow-hidden py-24 md:py-40">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-[70%] -translate-y-1/2 bg-[linear-gradient(90deg,transparent,rgb(111_76_255/0.16)_30%,rgb(233_30_99/0.1)_70%,transparent)] blur-2xl" />
        <div className="wrap relative grid gap-8 md:grid-cols-12">
          <div className="md:col-span-3">
            <p className="eyebrow">02</p>
            <h2 id="vision" className="h-title mt-3">Our <span className="text-spectrum">vision</span></h2>
          </div>
          <Reveal className="md:col-span-9">
            <div className="card overflow-hidden p-7 md:p-14">
              <span aria-hidden className="num-ghost pointer-events-none absolute -right-2 -top-4 text-[8rem] md:text-[12rem]">02</span>
              <p className="relative font-display text-[clamp(1.75rem,1rem+2.8vw,3.6rem)] font-medium leading-[1.12] tracking-[-0.025em] text-paper">{VISION}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* What we do */}
      <section aria-labelledby="what" className="relative overflow-hidden py-24 md:py-40">
        <div aria-hidden className="glow-top pointer-events-none absolute inset-0 opacity-70" />
        <div className="wrap relative">
          <p className="eyebrow mb-6">03</p>
          <SplitHeading as="h2" className="h-display mb-14 md:mb-24" >
            <span id="what">What we <span className="text-spectrum">do</span></span>
          </SplitHeading>
          <Reveal as="ul" stagger={0.08} y={30} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ACTIVITIES.map((a, i) => {
              const Icon = ICONS[i];
              return (
                <li key={a.title} className="card card-lift group relative flex flex-col gap-6 overflow-hidden p-7 md:p-8">
                  <span aria-hidden className="num-ghost pointer-events-none absolute -right-2 -top-3 text-[7rem] transition-[-webkit-text-stroke-color] duration-500 group-hover:[-webkit-text-stroke-color:rgb(233_30_99/0.55)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="icon-tile relative transition-transform duration-500 ease-(--ease-out-expo) group-hover:-rotate-6 group-hover:scale-110">
                    <Icon aria-hidden className="size-6" strokeWidth={1.6} />
                  </span>
                  <div className="relative">
                    <h3 className="font-display text-2xl font-semibold leading-tight tracking-[-0.02em] md:text-[1.75rem]">{a.title}</h3>
                    <p className="mt-3 text-[0.95rem] leading-relaxed text-mist">{a.text}</p>
                  </div>
                </li>
              );
            })}
          </Reveal>
        </div>
      </section>

      {/* History */}
      <section aria-labelledby="history" className="relative overflow-hidden py-24 md:py-40">
        <div aria-hidden className="glow-corner pointer-events-none absolute inset-0" />
        <div className="wrap relative grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="eyebrow mb-6">04</p>
            <h2 id="history" className="h-title mb-8">Since 2019</h2>
            <p aria-hidden className="font-display text-[clamp(7rem,3rem+18vw,18rem)] font-bold leading-[0.8] tracking-[-0.05em] text-spectrum glow-text">2019</p>
          </div>
          <Reveal as="ol" stagger={0.12} className="flex flex-col gap-5 md:col-span-6 md:col-start-7 md:pt-4">
            <li className="card relative overflow-hidden p-6 md:p-8">
              <p className="eyebrow mb-3 tnum">2019</p>
              <p className="font-display text-2xl font-medium leading-snug tracking-tight md:text-3xl">Dr. Yugnanda Puri founded the club at Bharati Vidyapeeth&apos;s College of Engineering, Delhi.</p>
            </li>
            <li className="card relative overflow-hidden p-6 md:p-8">
              <p className="eyebrow mb-3">Same chapter, new name</p>
              <p className="font-display text-2xl font-medium leading-snug tracking-tight md:text-3xl">BVP OSA became BVP Optica when the Optical Society of America became Optica.</p>
            </li>
            <li className="card relative overflow-hidden p-6 md:p-8">
              <p className="eyebrow mb-3 tnum">Today</p>
              <p className="font-display text-2xl font-medium leading-snug tracking-tight md:text-3xl">{years} years on, the chapter spans every frontier of tech, not only optics.</p>
            </li>
          </Reveal>
        </div>
      </section>

      {/* Affiliation */}
      <section aria-labelledby="affiliation" className="relative overflow-hidden py-24 md:py-40">
        <div aria-hidden className="glow-mid pointer-events-none absolute inset-0" />
        <div className="wrap relative grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="eyebrow mb-6">05</p>
            <h2 id="affiliation" className="h-title"><span className="text-spectrum">Optica</span>, formerly OSA</h2>
          </div>
          <Reveal className="md:col-span-6 md:col-start-7">
            <div className="card overflow-hidden p-7 md:p-10">
            <p className="lede mb-8">
              BVP Optica is Optica&apos;s chapter on campus. Optica was formerly OSA, the Optical Society of America. Membership connects every one of us to a global network of researchers, journals and events.
            </p>
            <ButtonLink href="https://www.optica.org/" variant="line">Visit Optica</ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Faculty advisor */}
      <section aria-labelledby="advisor" className="relative overflow-hidden py-24 md:py-40">
        <div aria-hidden className="glow-corner pointer-events-none absolute inset-0" />
        <div className="wrap relative grid items-center gap-12 md:grid-cols-12 md:gap-16">
          <Reveal className="md:col-span-4">
            <div className="group relative">
              <div aria-hidden className="absolute -inset-6 -z-10 bg-[radial-gradient(closest-side,rgb(164_143_245/0.5),rgb(233_30_99/0.18)_60%,transparent)] blur-2xl" />
              <div className="card p-2">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[14px]">
                  <Image src="/yugnanda_mam.jpg" alt="Dr. Yugnanda Puri, faculty advisor of BVP Optica" fill sizes="(min-width:768px) 30vw, 100vw" className="object-cover transition-transform duration-700 ease-(--ease-out-expo) group-hover:scale-[1.04]" />
                </div>
              </div>
            </div>
          </Reveal>
          <Reveal className="md:col-span-7 md:col-start-6">
            <p className="eyebrow mb-6">Faculty advisor</p>
            <h2 id="advisor" className="h-display mb-6">Dr. Yugnanda <span className="text-spectrum">Puri</span></h2>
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
                <li key={f} className={`rounded-full ${CHIP} px-4 py-2 font-mono text-xs uppercase tracking-wider text-paper`}>{f}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Join */}
      <section aria-labelledby="join" className="relative flex min-h-[100svh] items-center overflow-hidden py-28">
        <div aria-hidden className="glow-mid pointer-events-none absolute inset-0" />
        <div aria-hidden className="glow-top pointer-events-none absolute inset-0" />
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
