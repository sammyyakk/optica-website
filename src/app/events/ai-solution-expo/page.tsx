import { Trophy, Mail, Phone, MapPin } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import Countdown from "@/components/events/static/Countdown";
import TrackExplorer, { type Track } from "@/components/events/static/TrackExplorer";
import { BackLink, Chapter, Facts, Faq, Hero, Timeline } from "@/components/events/static/Kit";

const REGISTER = "https://unstop.com/hackathons/ai-solution-expo-bvcoe-1662938";
const DEADLINE = "2026-04-04T08:21:00+05:30";

const tracks: Track[] = [
  {
    title: "Environment",
    problems: [
      {
        title: "AI-Based Visibility Estimator in Fog, Dust, or Smog",
        shortDescription:
          "Estimate visibility in fog, dust, or smog conditions",
        problemStatement:
          "Reduced visibility due to atmospheric conditions poses risks to transportation and public safety.",
        objective:
          "Develop an AI system that estimates visibility quality using limited inputs such as light source type, approximate particle density, and distance.",
        expectedOutcome:
          "Classification of visibility conditions as Safe, Risky, or Unreliable.",
      },
      {
        title: "Hyper-Local Pollution Forecaster",
        shortDescription: "Predict pollution hotspots at hyper-local level",
        problemStatement:
          "City-level AQI data lacks sufficient granularity for localized decision-making.",
        objective:
          "Build a predictive model to forecast pollution hotspots at a hyper-local level using historical climate data and satellite imagery.",
        approachLevels: {
          beginner: "Time-series forecasting of AQI using open datasets.",
          advanced:
            "Correlating traffic density with pollution spikes and suggesting emission-reducing traffic strategies.",
        },
      },
      {
        title: "The “Zero-Waste” Vision (Computer Vision)",
        shortDescription: "AI-powered waste classification system",
        problemStatement:
          "Inefficient waste segregation remains a major barrier to effective recycling.",
        objective:
          "Design an AI-powered computer vision system to classify waste items (E-waste, Organic, Plastic, Metal, Glass) and suggest correct disposal or reuse methods.",
        approachLevels: {
          beginner: "Static image classification using pre-trained models.",
          advanced:
            "Real-time waste detection with carbon footprint estimation.",
        },
      },
    ],
  },
  {
    title: "Healthcare",
    problems: [
      {
        title: "CareQueue",
        shortDescription: "AI-Assisted Hospital Queue Optimization",
        problemStatement:
          "Inefficient scheduling and resource allocation increase patient waiting times.",
        objective:
          "Optimize outpatient scheduling and hospital resource usage to reduce average wait times.",
        deliverables: [
          "Simulation or dashboard demonstrating scheduling improvements and predicted wait-time reduction.",
        ],
      },
      {
        title: "MedAssist",
        shortDescription: "Voice-Driven Medication Adherence Helper",
        problemStatement:
          "Elderly patients frequently miss medication doses due to complex regimens.",
        objective:
          "Develop a privacy-first voice-based assistant for medication reminders, adherence logging, basic queries, and caregiver notifications.",
      },
      {
        title: "Post-Operative Remote Monitoring",
        shortDescription: "Track recovery trends and flag health risks",
        problemStatement:
          "Post-surgical patients lack continuous monitoring after discharge.",
        objective:
          "Design an analytics system using wearable-device data to track recovery trends and flag potential health risks.",
        approachLevels: {
          beginner: "Dashboard-based visualization and alerts.",
          advanced: "Predictive modeling to forecast deterioration trends.",
        },
      },
    ],
  },
  {
    title: "Fintech",
    problems: [
      {
        title: "MicroCreditScore",
        shortDescription: "Inclusive Credit Scoring",
        problemStatement:
          "Individuals without formal credit histories are excluded from financial systems.",
        objective:
          "Build an explainable credit scoring model using non-traditional, anonymized data sources while ensuring fairness and privacy.",
      },
      {
        title: "InvoiceVerify",
        shortDescription: "AI-Based Invoice Reconciliation",
        problemStatement:
          "Small businesses struggle to reconcile physical invoices with digital records.",
        objective:
          "Develop a computer-vision-based system to extract invoice data, reconcile records, and flag discrepancies.",
      },
      {
        title: "The “Invisible” Fraud Detector",
        shortDescription: "Real-time behavioral fraud detection",
        problemStatement:
          "Traditional fraud detection systems generate high false-positive rates.",
        objective:
          "Create a real-time fraud detection engine using behavioral and contextual data.",
        approachLevels: {
          beginner: "Transaction classification using traditional ML models.",
          advanced: "Graph-based fraud detection with explainable outputs.",
        },
      },
    ],
  },
];

const faqs = [
  {
    q: "Who can participate?",
    a: "Engineering Students, Postgraduate, Undergraduate, Arts, Commerce, Sciences & Others. Inter-college teams are allowed.",
  },
  {
    q: "What is the team size?",
    a: "Teams can have 1-4 members. Each team needs a designated Team Leader.",
  },
  {
    q: "What should we submit in Round 1?",
    a: "A presentation (max 10 slides) with problem definition, AI approach, and a working prototype or demo.",
  },
  {
    q: "Are there any restrictions on datasets?",
    a: "Public or synthetic datasets are encouraged. Sensitive data must be anonymized.",
  },
];

const steps = [
  { date: "Mar 21 - Apr 01, 2026", time: "12:00 AM - 12:00 AM IST", label: "Submission Round", description: "Submit your presentation (max 10 slides) covering problem definition, AI approach, and a working prototype/demo on Unstop.", venue: "Online - Unstop Platform" },
  { date: "Apr 04, 2026", time: "08:21 AM IST", label: "Registration Deadline", description: "Last date to register your team on Unstop. Make sure all team members are added.", venue: "Online - Unstop Platform" },
  { date: "Apr 10 - 11, 2026", time: "06:00 PM - 12:00 AM IST", label: "Online Round", description: "Present your ideas through your choice of medium on Discord. Judgement based on articulation and relevance.", venue: "Discord" },
  { date: "Apr 14, 2026", time: "12:00 PM - 08:00 PM IST", label: "Offline Finals", description: "Generic offline or on-campus round. Present your final solution to the jury panel.", venue: "BVCOE Campus" },
];

const prizes = [
  { place: "1st", amount: "\u20b95,000" },
  { place: "2nd", amount: "\u20b93,000" },
  { place: "3rd", amount: "\u20b92,000" },
];

const socials = [
  { label: "Instagram", href: "https://instagram.com/bvpoptica" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/bvp-optica/" },
  { label: "Twitter", href: "https://twitter.com/bvpoptica" },
];

const contacts = [
  { name: "Gaurav Sharma", email: "gauravsharma6420@gmail.com", phone: "+91 76785 71234", tel: "+917678571234" },
  { name: "Anand Verma", email: "anandambastha72@gmail.com", phone: "+91 87508 76278", tel: "+918750876278" },
];

export default function AISolutionExpoPage() {
  return (
    <div>
      <Hero
        eyebrow="R&D CELL, BVCOE X BVP OPTICA"
        kicker="Presents"
        title={<>AI Solution <span className="text-spectrum">Expo</span></>}
        tagline={["Innovate", "Build", "Impact"]}
      >
        <Countdown target={DEADLINE} label="Registration closes in" closedLabel="Registration deadline passed" />
        <div className="flex flex-wrap items-center gap-4">
          <ButtonLink href={REGISTER}>Register now</ButtonLink>
          <ButtonLink href="#tracks" variant="ghost">Explore tracks</ButtonLink>
        </div>
        <ul className="flex flex-wrap gap-x-6">
          {socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-draw inline-flex h-11 items-center font-mono text-xs uppercase tracking-widest">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </Hero>

      <Chapter eyebrow="About the event" title={<>AI Solution Expo <span className="text-spectrum">2026</span></>} tone="void">
        <Reveal className="mb-14">
          <p className="lede max-w-[62ch]">
            The AI Hackathon is a multidisciplinary technical competition focused on applying Artificial Intelligence to solve real-world challenges across critical domains such as Environment, Healthcare, and Fintech. The event encourages participants to design innovative, ethical, and scalable AI-driven solutions that demonstrate both technical depth and societal impact.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {["AI/ML", "Hackathon", "\u20b910K+ Prizes"].map((t) => (
              <li key={t} className="rounded-full border border-violet/30 bg-violet/[0.08] px-3 py-1 font-mono text-[0.7rem] uppercase tracking-widest text-violet-soft shadow-[0_0_20px_-8px_rgb(164_143_245/0.8)]">{t}</li>
            ))}
          </ul>
        </Reveal>
        <Facts
          items={[
            { k: "Date", v: "Mar 21 - Apr 14, 2026", sub: "25 days of innovation" },
            { k: "Venue", v: "BVCOE & Unstop", sub: "Online & Offline Rounds" },
            { k: "Team size", v: "1-4 Members", sub: "Undergrad & Postgrad Students" },
          ]}
        />
      </Chapter>

      <Chapter eyebrow="Timeline" title={<>Four <span className="text-spectrum">stages.</span></>} tone="ink">
        <Timeline steps={steps} />
      </Chapter>

      <Chapter id="tracks" eyebrow="Tracks" title={<>Choose your <span className="text-spectrum">domain.</span></>}>
        <p className="lede mb-10">Choose your domain and tackle real-world challenges</p>
        <TrackExplorer tracks={tracks} registerHref={REGISTER} />
      </Chapter>

      <Chapter eyebrow="Prizes" title={<>Prizes</>} tone="ink">
        <Reveal as="ol" stagger={0.12} className="grid gap-4 md:grid-cols-3">
          {prizes.map((p, i) => (
            <li key={p.place} className="card card-lift relative overflow-hidden p-8 md:p-10">
              <span aria-hidden className="num-ghost pointer-events-none absolute -right-3 -top-3 text-[9rem]">{i + 1}</span>
              <span className="icon-tile relative mb-6"><Trophy aria-hidden size={22} strokeWidth={1.6} /></span>
              <p className="eyebrow relative mb-4">{p.place} place</p>
              <p className="h-display relative text-spectrum glow-text tnum">{p.amount}</p>
              <p className="relative mt-4 text-fog">+ Certificate</p>
            </li>
          ))}
        </Reveal>
      </Chapter>

      <Chapter eyebrow="FAQ" title={<>FAQ&apos;s</>}>
        <Faq items={faqs} />
      </Chapter>

      <Chapter eyebrow="Contact" title={<>Connect <span className="text-spectrum">to what counts</span></>} tone="ink">
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal className="card p-6 md:p-8">
            <h3 className="eyebrow mb-6">Contact</h3>
            <ul className="space-y-6">
              {contacts.map((c) => (
                <li key={c.name} className="flex items-start gap-4">
                  <span className="icon-tile shrink-0"><Mail aria-hidden size={22} strokeWidth={1.6} /></span>
                  <div className="min-w-0">
                    <p className="font-display text-xl font-semibold">{c.name}</p>
                    <a href={`mailto:${c.email}`} className="link-draw inline-flex min-h-11 items-center break-all text-sm">{c.email}</a>
                    <br />
                    <a href={`tel:${c.tel}`} className="link-draw inline-flex min-h-11 items-center gap-2 text-sm"><Phone aria-hidden size={14} strokeWidth={1.6} />{c.phone}</a>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="card p-6 md:p-8">
            <h3 className="eyebrow mb-6">Venue</h3>
            <div className="flex items-start gap-4">
              <span className="icon-tile shrink-0"><MapPin aria-hidden size={22} strokeWidth={1.6} /></span>
              <div>
                <p className="font-display text-xl font-semibold">Bharati Vidyapeeth&apos;s College of Engineering</p>
                <p className="mt-1 text-fog">West Delhi, Delhi, India</p>
              </div>
            </div>
            <ButtonLink href={REGISTER} className="mt-8">Register now</ButtonLink>
          </Reveal>
        </div>
      </Chapter>
      <BackLink />
    </div>
  );
}
