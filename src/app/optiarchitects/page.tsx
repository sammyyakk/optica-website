import ArchitectsClient from "@/components/optiarchitects/ArchitectsClient";
import { getArchitects } from "@/lib/team";

export default function OptiArchitectsPage() {
  const { tagline, groups } = getArchitects();
  return <ArchitectsClient tagline={tagline} groups={groups} />;
}
