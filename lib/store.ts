import "server-only";

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { BlobNotFoundError, BlobPreconditionFailedError, get, head, put } from "@vercel/blob";
import { unstable_cache } from "next/cache";
import type { RetreatState } from "./retreat";
import { SEED } from "./seed";

export const STATE_TAG = "retreat-state";

/** Part of the cache key, so a new deployment never starts from an older cached copy. */
const DEPLOYMENT = process.env.VERCEL_DEPLOYMENT_ID ?? "local";

const BLOB_PATH = "retreat/state.json";
const LOCAL_FILE = path.join(process.cwd(), ".data", "state.json");

type Snapshot = { state: RetreatState; etag: string | null };

function usesBlob() {
  if (process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN) return true;
  // On Vercel the disk is not kept, so saving there would lose changes without any error.
  if (process.env.VERCEL) throw new Error("No Blob store is connected to this project.");
  return false;
}

async function readSnapshot(): Promise<Snapshot> {
  if (usesBlob()) {
    // The ETag has to come from head(). The one on a download can differ from the stored
    // one, and then every save is refused. Reading it first is safe: if someone saves
    // before the download, the write is refused and changeState tries again.
    let etag: string;
    try {
      etag = (await head(BLOB_PATH)).etag;
    } catch (error) {
      if (error instanceof BlobNotFoundError) return { state: SEED, etag: null };
      throw error;
    }
    const result = await get(BLOB_PATH, { access: "private", useCache: false });
    // Never fall back to the starting teams here: saving them would wipe the real ones.
    if (!result || result.statusCode !== 200) throw new Error("The saved teams could not be read.");
    return { state: (await new Response(result.stream).json()) as RetreatState, etag };
  }

  try {
    return { state: JSON.parse(await readFile(LOCAL_FILE, "utf8")), etag: null };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return { state: SEED, etag: null };
  }
}

async function writeSnapshot(state: RetreatState, etag: string | null) {
  const body = JSON.stringify(state, null, 2);
  if (usesBlob()) {
    await put(BLOB_PATH, body, {
      access: "private",
      contentType: "application/json",
      ...(etag ? { allowOverwrite: true, ifMatch: etag } : {}),
    });
    return;
  }
  await mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await writeFile(LOCAL_FILE, body);
}

/** The latest saved state, straight from storage. For the admin panel. */
export async function readState(): Promise<RetreatState> {
  return (await readSnapshot()).state;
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
    const { state, etag } = await readSnapshot();
    const next = structuredClone(state);
    change(next);
    try {
      await writeSnapshot(next, etag);
      return;
    } catch (error) {
      if (!(error instanceof BlobPreconditionFailedError) || attempt === 4) throw error;
    }
  }
}
