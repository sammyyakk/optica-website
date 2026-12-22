import { connection } from "next/server";
import { getVisibleLinks } from "./db";
import { toLinkItem } from "./links";
import type { LinkItem } from "./types";

/**
 * Non-hidden links, in /links page order (featured first), for pages that are
 * prerendered. A database that cannot be reached must not fail the deploy: after
 * a second try the build leaves the page to be rendered on request instead.
 */
export async function getLinks(): Promise<LinkItem[]> {
  try {
    return (await getVisibleLinks().catch(getVisibleLinks)).map(toLinkItem);
  } catch (error) {
    if (process.env.NEXT_PHASE === "phase-production-build") {
      console.warn("Links could not be read during the build, rendering on request instead.", error);
      await connection();
    }
    throw error;
  }
}
