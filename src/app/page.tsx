import HomeClient from "@/components/home/HomeClient";
import { getAllEvents, getUpcomingEvents } from "@/lib/events/events";
import { getAllPosts } from "@/lib/blog/posts";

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
  const [all, upcoming] = await Promise.all([getAllEvents(), getUpcomingEvents()]);
  const posts = getAllPosts();
  const past = all.filter((e) => !upcoming.some((u) => u.slug === e.slug));
  const rail = [...upcoming, ...past].slice(0, 5).map((e) => ({
    slug: e.slug,
    title: e.title,
    date: e.date,
    category: e.category,
    location: e.location,
    cover: e.coverImage || "",
    upcoming: upcoming.some((u) => u.slug === e.slug),
  }));

  return (
    <HomeClient
      stats={[
        { value: new Date().getFullYear() - 2019, label: "Years running", suffix: "" },
        { value: all.length, label: "Events hosted", suffix: "+" },
        { value: posts.length, label: "Articles published", suffix: "" },
      ]}
      events={rail}
      photos={GALLERY}
      eventCount={all.length}
    />
  );
}
