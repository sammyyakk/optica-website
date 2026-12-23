import TeamClient from "@/components/team/TeamClient";
import { getTeam } from "@/lib/team";

export default function TeamPage() {
  const { intro, groups } = getTeam();
  return <TeamClient intro={intro} groups={groups} />;
}
