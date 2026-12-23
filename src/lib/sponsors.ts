export type Sponsor = {
  name: string;
  /** a file in public/sponsors, e.g. "/sponsors/red-bull.svg"; the name is shown until there is one */
  logo?: string;
};

/** Past sponsors, in the order shown. Each also joins the projector's reel. */
export const SPONSORS: Sponsor[] = [{ name: "Red Bull", logo: "/sponsors/red-bull.svg" }];

/** Empty tiles after them, inviting the next sponsor. */
export const OPEN_SLOTS = 3;
