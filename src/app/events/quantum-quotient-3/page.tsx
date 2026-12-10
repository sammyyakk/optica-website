import { Check, User, Timer, ListChecks, Trophy, Mail, Phone } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import Countdown from "@/components/events/static/Countdown";
import { BackLink, Chapter, Faq, Hero, Timeline } from "@/components/events/static/Kit";

const INSTAGRAM = "https://www.instagram.com/bvpoptica/";
const DEADLINE = "2026-03-25T00:30:00+05:30";

const faqs = [
  { q: "Who can participate in Quantum Quotient 3.0?", a: "The quiz is open to all engineering students (undergraduate and postgraduate), management students, and students from arts, commerce, and sciences backgrounds. Individual participation only." },
  { q: "What topics will be covered in the quiz?", a: "The quiz will cover various aspects of optics and photonics including light behavior, refraction, diffraction, interference, polarization, fiber optics, laser principles, and other fundamental and advanced concepts in the field." },
  { q: "Can I use external resources during the quiz?", a: "No, external resources, calculators, or internet searches are strictly prohibited during the quiz. The competition tests your knowledge under fair conditions." },
  { q: "How will winners be determined?", a: "Winners will be determined based on the highest scores in the quiz round. In case of a tie, the participant who completed the quiz faster will be ranked higher. Top scorers will be recognized and rewarded." },
  { q: "What is the Warm-Up Round?", a: "The Warm-Up Round on March 22, 2026 (10:00-10:30 AM IST) will be hosted exclusively on our Instagram page @bvpoptica. It's a practice session to help you get familiar with the quiz format and topics." },
];

const FACT_ICONS = [User, ListChecks, Timer, Trophy];

const quickFacts = [
  { k: "Individual", v: "Solo participation only" },
  { k: "30 Questions", v: "Multiple choice format" },
  { k: "30 Minutes", v: "Timed challenge" },
  { k: "Top Scorers Win", v: "Recognition & rewards" },
];

const rules = [
  { t: "Individual Participation Only", d: "This is a solo challenge. Team participation is not allowed." },
  { t: "No External Resources", d: "Calculators, internet searches, or reference materials are prohibited." },
  { t: "Strict Deadline", d: "Registration closes on March 25, 2026 at 12:30 AM IST. No extensions." },
  { t: "Accuracy & Speed", d: "Both correct answers and completion time matter for rankings." },
];

const steps = [
  { date: "Mar 21", time: "March 21, 2026 | 12:00 AM IST", label: "Registration Opens", description: "Register on Unstop to secure your spot in the competition." },
  { date: "Mar 22", time: "March 22, 2026 | 10:00 AM - 10:30 AM IST", label: "Warm-Up Round", description: "Practice session exclusively on our Instagram page to get familiar with the quiz format." },
  { date: "Mar 25", time: "March 25, 2026 | 12:30 AM IST", label: "Registration Deadline", description: "Last chance to register! Don't miss out on this electrifying quiz competition." },
  { date: "Mar 27", time: "March 27, 2026 | 7:00 PM - 7:30 PM IST", label: "Final Quiz Round", description: "The main event! 30 MCQs in 30 minutes covering optics and photonics concepts from basics to advanced topics.", tags: ["Online Quiz", "30 Questions", "30 Minutes"] },
];

const contacts = [
  { name: "Akshat Arora", links: [{ href: "mailto:akshat.ayaan5@gmail.com", label: "akshat.ayaan5@gmail.com" }, { href: "tel:+918470084661", label: "+91 84700 84661" }] },
  { name: "Anand Ambastha", links: [{ href: "mailto:anand.kumar-coend@bvp.edu.in", label: "anand.kumar-coend@bvp.edu.in" }] },
];

export default function QuantumQuotient3Page() {
  return (
    <div>
      <Hero
        eyebrow="BVP OPTICA PRESENTS"
        title={<>Quantum <span className="text-spectrum">Quotient 3.0</span></>}
        tagline={["Test Your Knowledge", "Optics & Photonics", "30 Minutes"]}
      >
        <Countdown target={DEADLINE} label="Registration closed" closedLabel="Registration closed" />
        <div className="flex flex-wrap items-center gap-4">
          <button disabled className="inline-flex h-12 cursor-not-allowed items-center rounded-full border border-white/10 bg-white/[0.04] px-6 text-[0.95rem] font-medium text-fog">
            Registration Closed
          </button>
          <ButtonLink href={INSTAGRAM} variant="ghost">Follow for Warm-Up</ButtonLink>
        </div>
      </Hero>

      <Chapter eyebrow="About the quiz" title={<>The Ultimate <span className="text-spectrum">Optics Challenge</span></>}>
        <Reveal className="mb-14">
          <p className="lede max-w-[62ch]">
            Get ready for the next edition of Quantum Quotient, a thrilling quizzing competition designed to test your expertise in optics and photonics. This time, we are pushing the boundaries even further—challenging not just your knowledge, but your ability to apply it under pressure.
          </p>
        </Reveal>
        <Reveal as="dl" stagger={0.1} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickFacts.map((f, i) => {
            const Icon = FACT_ICONS[i];
            return (
              <div key={f.k} className="card card-lift p-6">
                <span className="icon-tile mb-5"><Icon aria-hidden size={22} strokeWidth={1.6} /></span>
                <dt className="font-display text-2xl font-semibold tracking-tight">{f.k}</dt>
                <dd className="mt-2 text-fog">{f.v}</dd>
              </div>
            );
          })}
        </Reveal>
      </Chapter>

      <Chapter eyebrow="Rules" title={<>Rules &amp; <span className="text-spectrum">guidelines</span></>} tone="ink">
        <Reveal as="ol" stagger={0.1} className="grid gap-4 md:grid-cols-2">
          {rules.map((r, i) => (
            <li key={r.t} className="card card-lift relative flex gap-4 overflow-hidden p-6 md:p-8">
              <span aria-hidden className="num-ghost pointer-events-none absolute -right-2 -top-2 text-[7rem]">{String(i + 1).padStart(2, "0")}</span>
              <span className="icon-tile relative shrink-0"><Check aria-hidden size={22} strokeWidth={1.6} /></span>
              <div className="relative">
                <h3 className="font-display text-xl font-semibold">{r.t}</h3>
                <p className="mt-2 text-mist">{r.d}</p>
              </div>
            </li>
          ))}
        </Reveal>
      </Chapter>

      <Chapter eyebrow="Schedule" title={<>Event <span className="text-spectrum">timeline</span></>}>
        <Timeline steps={steps} />
      </Chapter>

      <Chapter eyebrow="FAQ" title={<>Frequently asked <span className="text-spectrum">questions</span></>} tone="ink">
        <Faq items={faqs} />
      </Chapter>

      <Chapter eyebrow="Contact" title={<>Get in <span className="text-spectrum">touch</span></>}>
        <p className="lede mb-10">Have questions? Reach out to our organizers</p>
        <Reveal as="ul" stagger={0.1} className="grid gap-5 md:grid-cols-2">
          {contacts.map((c) => (
            <li key={c.name} className="card card-lift flex items-start gap-4 p-6 md:p-8">
              <span className="icon-tile shrink-0"><Mail aria-hidden size={22} strokeWidth={1.6} /></span>
              <div className="min-w-0">
                <h3 className="font-display text-2xl font-semibold">{c.name}</h3>
                {c.links.map((l) => (
                  <a key={l.href} href={l.href} className="link-draw flex min-h-11 w-fit items-center gap-2 break-all text-sm">{l.href.startsWith("tel") ? <Phone aria-hidden size={14} strokeWidth={1.6} /> : null}{l.label}</a>
                ))}
              </div>
            </li>
          ))}
        </Reveal>
      </Chapter>

      <section className="relative flex min-h-[60svh] items-center overflow-hidden py-24">
        <div aria-hidden className="glow-top pointer-events-none absolute inset-0" />
        <div aria-hidden className="glow-corner pointer-events-none absolute inset-0" />
        <Reveal className="wrap relative">
          <h2 className="h-display">Registration <span className="text-spectrum">Closed</span></h2>
          <p className="lede mt-6">Registration has closed. Stay tuned for the results!</p>
        </Reveal>
      </section>
      <BackLink />
    </div>
  );
}
