import type { Metadata } from "next";
import { getBaseUrl } from "@/lib/utils";
import { getLinks } from "@/lib/links/visible";
import LinksPageClient from "@/components/links/LinksPageClient";

// Served from the cache, since this is the page people open most. The admin
// routes refresh it as soon as a link changes; the timer only covers rows
// edited straight in the database.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Links",
  description:
    "All BVP Optica links in one place — website, socials, and contact.",
  alternates: {
    canonical: "/links",
  },
};

export default async function LinksPage() {
  const pageUrl = `${getBaseUrl()}/links`;
  const links = await getLinks();

  return <LinksPageClient pageUrl={pageUrl} links={links} />;
}
