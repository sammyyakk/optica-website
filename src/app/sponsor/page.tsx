import type { Metadata } from "next";
import SponsorClient from "@/components/sponsor/SponsorClient";

const description = "Sponsor a BVP Optica event at BVCOE Delhi. Tell us your brand and how you would like to help.";

export const metadata: Metadata = {
  title: "Sponsor Us",
  description,
  alternates: { canonical: "/sponsor" },
  openGraph: { title: "Sponsor BVP Optica", description, url: "/sponsor" },
  twitter: { card: "summary_large_image", title: "Sponsor BVP Optica", description },
};

export default function SponsorPage() {
  return <SponsorClient />;
}
