import teamData from "../../data/team.json";
import architectsData from "../../data/optiarchitects.json";

export interface Person {
  name: string;
  role: string;
  /** extra descriptor, used by OptiArchitects (e.g. "Creator") */
  title?: string;
  image?: string;
  linkedin?: string;
  instagram?: string;
  github?: string;
  twitter?: string;
  website?: string;
  email?: string;
}

export interface PersonGroup {
  id: string;
  label: string;
  members: Person[];
}

export interface TeamData {
  intro: string;
  groups: PersonGroup[];
}

export interface ArchitectsData {
  tagline: string;
  groups: PersonGroup[];
}

export function getTeam(): TeamData {
  return teamData as TeamData;
}

export function getArchitects(): ArchitectsData {
  return architectsData as ArchitectsData;
}

export function countMembers(groups: PersonGroup[]): number {
  return groups.reduce((n, g) => n + g.members.length, 0);
}
