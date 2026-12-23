import AboutClient from "@/components/about/AboutClient";

export default function AboutPage() {
  return <AboutClient years={new Date().getFullYear() - 2019} />;
}
