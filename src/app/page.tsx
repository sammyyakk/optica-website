import { getAllEvents } from "@/lib/events/events";
import Hero from "@/components/home/Hero";
import Statement from "@/components/home/Statement";
import FocusPull from "@/components/home/FocusPull";
import Reasons from "@/components/home/Reasons";
import PhotoRush from "@/components/home/PhotoRush";
import SponsorTeaser from "@/components/home/SponsorTeaser";
import Advisor from "@/components/home/Advisor";

export const revalidate = 86400;

const G = "/events/galleries/";
const GALLERY = [
  "orientation-1.jpeg",
  "iiit-delhi-cai-lab-visit-1.jpg",
  "ai-amp-ml-seminar-bvp-optica-1.jpg",
  "case-o-craze-2.jpg",
  "from-data-to-decisions-ai-agents-in-action-gen-ai-1.jpeg",
  "orientation-2.jpeg",
  "iiit-delhi-cai-lab-visit-2.jpg",
  "industrial-visit-airtel-network-experience-centre-1.jpg",
  "ai-amp-ml-seminar-bvp-optica-2.jpg",
  "from-data-to-decisions-ai-agents-in-action-gen-ai-2.jpeg",
  "opticov-ideathon-1.jpg",
  "orientation-3.jpeg",
  "iiit-delhi-cai-lab-visit-3.jpg",
  "ai-amp-ml-seminar-bvp-optica-3.jpg",
  "inauguration-of-bvp-osa-student-chapter-1.jpg",
].map((f) => G + f);

export default async function HomePage() {
  const all = await getAllEvents();

  return (
    <>
      <Hero />
      <Statement />
      <FocusPull />
      <Reasons />
      <PhotoRush photos={GALLERY} count={all.length} />
      <Advisor />
      <SponsorTeaser />
    </>
  );
}
