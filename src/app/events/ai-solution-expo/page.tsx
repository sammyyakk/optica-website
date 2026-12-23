import { Mail, Phone } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Enter } from "@/components/kit/Enter";
import Countdown, { RegisterLink } from "@/components/events/static/Countdown";
import TrackExplorer, { type Track } from "@/components/events/static/TrackExplorer";
import StageFiber from "@/components/events/static/StageFiber";
import Podium from "@/components/events/static/Podium";
import { LightBackdrop } from "@/components/events/static/HeroArt";
import { BackLink, Chapter, Facts, Faq, Hero, Pin, Tags } from "@/components/events/static/Kit";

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
        lines={["AI Solution", "Expo"]}
        presenter="R&D Cell, BVCOE x BVP Optica presents"
        tagline={["Innovate", "Build", "Impact"]}
        backdrop={<LightBackdrop mode={3} />}
      >
        <Countdown target={DEADLINE} label="Registration closes in" closedLabel="Registration deadline passed" />
        <div className="flex flex-wrap items-center gap-4">
          <RegisterLink href={REGISTER} target={DEADLINE} />
          <ButtonLink href="#tracks" tone="line">Explore tracks</ButtonLink>
        </div>
        <ul className="flex flex-wrap gap-x-6">
          {socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-draw inline-flex min-h-11 items-center">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </Hero>

      <Chapter lines={["AI Solution", "Expo 2026"]}>
        <Enter how="rise" className="mb-14">
          <p className="lede max-w-[62ch]">
            The AI Hackathon is a multidisciplinary technical competition focused on applying Artificial Intelligence to solve real-world challenges across critical domains such as Environment, Healthcare, and Fintech. The event encourages participants to design innovative, ethical, and scalable AI-driven solutions that demonstrate both technical depth and societal impact.
          </p>
          <Tags items={["AI/ML", "Hackathon", "\u20b910K+ Prizes"]} />
        </Enter>
        <Facts
          items={[
            { k: "Date", v: "Mar 21 - Apr 14, 2026", sub: "25 days of innovation" },
            { k: "Venue", v: "BVCOE & Unstop", sub: "Online & Offline Rounds" },
            { k: "Team size", v: "1-4 Members", sub: "Undergrad & Postgrad Students" },
          ]}
        />
      </Chapter>

      <Chapter lines={["Four", "stages"]} className="!pb-0">{null}</Chapter>
      <StageFiber steps={steps} />

      <Chapter id="tracks" lines={["Choose your", "domain"]}>
        <p className="lede mb-10">Choose your domain and tackle real-world challenges</p>
        <TrackExplorer tracks={tracks} registerHref={REGISTER} deadline={DEADLINE} />
      </Chapter>

      <Chapter lines={["Prizes"]}>
        <Podium prizes={prizes} />
      </Chapter>

      <Chapter lines={["FAQ's"]}>
        <Faq items={faqs} />
      </Chapter>

      <Chapter lines={["Connect", "to what counts"]}>
        <div className="grid gap-3 md:grid-cols-2 md:gap-4">
          <Enter className="plate lit p-6 md:p-9">
            <h3 className="d3">Contact</h3>
            <ul className="mt-8 space-y-7">
              {contacts.map((c) => (
                <li key={c.name} className="flex items-start gap-4">
                  <Mail aria-hidden size={22} strokeWidth={1.5} className="mt-1 shrink-0 text-violet-soft" />
                  <div className="min-w-0">
                    <p className="d4">{c.name}</p>
                    <a href={`mailto:${c.email}`} className="link-draw inline-flex min-h-11 items-center break-all">{c.email}</a>
                    <br />
                    <a href={`tel:${c.tel}`} className="link-draw inline-flex min-h-11 items-center gap-2"><Phone aria-hidden size={14} strokeWidth={1.6} />{c.phone}</a>
                  </div>
                </li>
              ))}
            </ul>
          </Enter>
          <Enter className="plate lit p-6 md:p-9">
            <h3 className="d3">Venue</h3>
            <div className="mt-8 flex items-start gap-4">
              <Pin className="mt-2.5" />
              <div>
                <p className="d4">Bharati Vidyapeeth&apos;s College of Engineering</p>
                <p className="mt-1 text-mist">West Delhi, Delhi, India</p>
              </div>
            </div>
            <RegisterLink href={REGISTER} target={DEADLINE} className="mt-10" />
          </Enter>
        </div>
      </Chapter>
      <BackLink />
    </div>
  );
}
