import type { Metadata } from "next";

const getBaseUrl = () => {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "https://www.bvpoptica.com";
};

const siteUrl = getBaseUrl();

export const metadata: Metadata = {
  title: "Website OptiArchitects",
  description:
    "Meet the dedicated team behind the BVP Optica website - developers, designers, and content creators crafting our digital presence.",
  keywords: [
    "BVP Optica website",
    "website optiarchitects",
    "web developers",
    "student developers",
    "BVCOE developers",
    "optica website team",
  ],
  openGraph: {
    title: "Website OptiArchitects | BVP Optica",
    description:
      "Meet the dedicated team behind the BVP Optica website - developers, designers, and content creators.",
    url: `${siteUrl}/optiarchitects`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Website OptiArchitects | BVP Optica",
    description:
      "Meet the dedicated team behind the BVP Optica website - developers, designers, and content creators.",
  },
  alternates: {
    canonical: `${siteUrl}/optiarchitects`,
  },
};
