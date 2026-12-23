export const LINKS = [
  { name: "About", href: "/about" },
  { name: "Events", href: "/events" },
  { name: "Team", href: "/team" },
  { name: "Blog", href: "/blog" },
  { name: "OptiArchitects", href: "/optiarchitects" },
];
export const JOIN_URL = "https://www.optica.org/get_involved/students/";
export const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(href + "/");
