import HomeClient from "@/components/home/HomeClient";
import { getAllEvents, getUpcomingEvents } from "@/lib/events/events";
import { getAllPosts } from "@/lib/blog/posts";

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
    />
  );
}
