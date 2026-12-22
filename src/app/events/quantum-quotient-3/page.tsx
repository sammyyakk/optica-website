import { Mail, Phone } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Enter } from "@/components/kit/Enter";
import { Type } from "@/components/kit/Type";
import Countdown from "@/components/events/static/Countdown";
import QuizDial from "@/components/events/static/QuizDial";
import { GemBackdrop } from "@/components/events/static/HeroArt";
import { BackLink, Chapter, Faq, Hero, Pin, Timeline } from "@/components/events/static/Kit";

const INSTAGRAM = "https://www.instagram.com/bvpoptica/";
const DEADLINE = "2026-03-25T00:30:00+05:30";

const faqs = [
  { q: "Who can participate in Quantum Quotient 3.0?", a: "The quiz is open to all engineering students (undergraduate and postgraduate), management students, and students from arts, commerce, and sciences backgrounds. Individual participation only." },
  { q: "What topics will be covered in the quiz?", a: "The quiz will cover various aspects of optics and photonics including light behavior, refraction, diffraction, interference, polarization, fiber optics, laser principles, and other fundamental and advanced concepts in the field." },
  { q: "Can I use external resources during the quiz?", a: "No, external resources, calculators, or internet searches are strictly prohibited during the quiz. The competition tests your knowledge under fair conditions." },
  { q: "How will winners be determined?", a: "Winners will be determined based on the highest scores in the quiz round. In case of a tie, the participant who completed the quiz faster will be ranked higher. Top scorers will be recognized and rewarded." },
  { q: "What is the Warm-Up Round?", a: "The Warm-Up Round on March 22, 2026 (10:00-10:30 AM IST) will be hosted exclusively on our Instagram page @bvpoptica. It's a practice session to help you get familiar with the quiz format and topics." },
];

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
        lines={["Quantum", "Quotient 3.0"]}
        presenter="BVP Optica presents"
        tagline={["Test Your Knowledge", "Optics & Photonics", "30 Minutes"]}
        backdrop={<GemBackdrop cut="crystal" />}
      >
        <Countdown target={DEADLINE} label="Registration closes in" closedLabel="Registration closed" />
        <div className="flex flex-wrap items-center gap-4">
          <button disabled className="inline-flex min-h-13 cursor-not-allowed items-center rounded-full bg-ink-raised/50 px-7 font-display text-base font-semibold text-fog shadow-[inset_0_0_0_1px_rgb(201_188_250/0.16)]">
            Registration Closed
          </button>
          <ButtonLink href={INSTAGRAM} tone="line">Follow for Warm-Up</ButtonLink>
        </div>
      </Hero>

      <Chapter lines={["The Ultimate", "Optics Challenge"]} className="!pb-[6vh]">
        <Enter how="rise">
          <p className="lede max-w-[62ch]">
            Get ready for the next edition of Quantum Quotient, a thrilling quizzing competition designed to test your expertise in optics and photonics. This time, we are pushing the boundaries even further—challenging not just your knowledge, but your ability to apply it under pressure.
          </p>
        </Enter>
      </Chapter>

      <QuizDial facts={quickFacts} />

      <Chapter lines={["Rules &", "guidelines"]}>
        <Enter as="ol" how="rise" each={0.1} className="grid gap-3 md:grid-cols-2 md:gap-4">
          {rules.map((r) => (
            <li key={r.t} className="plate lit flex gap-5 p-6 md:p-9">
              <Pin className="mt-3" />
              <div>
                <h3 className="d3">{r.t}</h3>
                <p className="mt-3 text-mist">{r.d}</p>
              </div>
            </li>
          ))}
        </Enter>
      </Chapter>

      <Chapter lines={["Event", "timeline"]}>
        <Timeline steps={steps} />
      </Chapter>

      <Chapter lines={["Frequently asked", "questions"]}>
        <Faq items={faqs} />
      </Chapter>

      <Chapter lines={["Get in", "touch"]}>
        <p className="lede mb-10">Have questions? Reach out to our organizers</p>
        <Enter as="ul" how="rise" each={0.1} className="grid gap-3 md:grid-cols-2 md:gap-4">
          {contacts.map((c) => (
            <li key={c.name} className="plate lit flex items-start gap-4 p-6 md:p-9">
              <Mail aria-hidden size={22} strokeWidth={1.5} className="mt-1.5 shrink-0 text-violet-soft" />
              <div className="min-w-0">
                <h3 className="d3">{c.name}</h3>
                {c.links.map((l) => (
                  <a key={l.href} href={l.href} className="link-draw flex min-h-11 w-fit items-center gap-2 break-all">{l.href.startsWith("tel") ? <Phone aria-hidden size={14} strokeWidth={1.6} /> : null}{l.label}</a>
                ))}
              </div>
            </li>
          ))}
        </Enter>
      </Chapter>

      <section className="relative flex min-h-[70svh] items-center overflow-hidden py-24">
        <div className="wrap relative">
          <Type lines={["Registration", "Closed"]} className="d1" share={0.8} />
          <Enter how="rise">
            <p className="lede mt-8">Registration has closed. Stay tuned for the results!</p>
          </Enter>
        </div>
      </section>
      <BackLink />
    </div>
  );
}
