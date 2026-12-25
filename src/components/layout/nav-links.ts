export const LINKS = [
  { name: "About", href: "/about" },
  { name: "Events", href: "/events" },
  { name: "Team", href: "/team" },
  { name: "Blog", href: "/blog" },
  { name: "Sponsor", href: "/sponsor" },
];
export const JOIN_URL = "https://www.optica.org/get_involved/students/";
export const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(href + "/");
