import "server-only";

import { unstable_cache } from "next/cache";
import type { RetreatState } from "./retreat";
import { SEED } from "./seed";
import { ConflictError, readJson, readVersion, writeJson } from "./storage";

export const STATE_TAG = "retreat-state";

/** Part of the cache key, so a new deployment never starts from an older cached copy. */
export const DEPLOYMENT = process.env.VERCEL_DEPLOYMENT_ID ?? "local";

const STATE_FILE = "retreat/state.json";

/** The latest saved state, straight from storage. For the admin panel. */
export async function readState(): Promise<RetreatState> {
  return (await readJson<RetreatState>(STATE_FILE)) ?? SEED;
}

/**
 * The saved state for public pages. It is cached until an admin saves something,
 * so many people can watch the leaderboard without using up storage reads.
 */
export const readPublicState = unstable_cache(readState, ["retreat-state", DEPLOYMENT], {
  tags: [STATE_TAG],
  revalidate: 300,
});

/**
 * Applies one change to the latest saved state. If another admin saved in between,
 * it reads again and reapplies the change, so neither edit is lost.
 */
export async function changeState(change: (state: RetreatState) => void) {
  for (let attempt = 1; ; attempt++) {
    const saved = await readVersion<RetreatState>(STATE_FILE);
    const next = structuredClone(saved?.value ?? SEED);
    change(next);
    try {
      await writeJson(STATE_FILE, next, saved?.etag ?? null);
      return;
    } catch (error) {
      if (!(error instanceof ConflictError) || attempt === 4) throw error;
    }
  }
}
