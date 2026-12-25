export type Sponsor = {
  name: string;
  /** a file in public/sponsors, e.g. "/sponsors/red-bull.svg"; the name is shown until there is one */
  logo?: string;
  /** their website, opened from the tile */
  href?: string;
};

/** Past sponsors, in the order shown. Each also joins the projector's reel. */
export const SPONSORS: Sponsor[] = [
  { name: "Red Bull", logo: "/sponsors/red-bull.svg" },
  { name: "WMARS", logo: "/sponsors/wmars.png", href: "https://wmarsindia.com" },
  { name: "Newton Power & Infra", logo: "/sponsors/newton-power.png", href: "https://www.newtonpower.in" },
  { name: "Lazer Crazer", logo: "/sponsors/lazer-crazer.svg", href: "https://lazercrazer.in" },
];

/** Empty tiles after them, inviting the next sponsor. */
export const OPEN_SLOTS = 0;
