import "server-only";

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { BlobNotFoundError, BlobPreconditionFailedError, get, head, put } from "@vercel/blob";

/** Somebody else saved this file first. */
export class ConflictError extends Error {}

const localFile = (name: string) => path.join(process.cwd(), ".data", name);

function usesBlob() {
  if (process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN) return true;
  // On Vercel the disk is not kept, so saving there would lose changes without any error.
  if (process.env.VERCEL) throw new Error("No Blob store is connected to this project.");
  return false;
}

/** The latest saved copy of a JSON file, or null when it was never saved. */
export async function readJson<T>(name: string): Promise<T | null> {
  if (usesBlob()) {
    const result = await get(name, { access: "private", useCache: false });
    if (!result) return null;
    if (result.statusCode !== 200) throw new Error(`${name} could not be read.`);
    return new Response(result.stream).json();
  }
  try {
    return JSON.parse(await readFile(localFile(name), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

/** The same, with the version that writeJson needs to replace it. */
export async function readVersion<T>(name: string): Promise<{ value: T; etag: string } | null> {
  let etag = "local";
  if (usesBlob()) {
    // The ETag has to come from head(). The one on a download is marked as weak (W/), and
    // then every save is refused. Reading it first is safe: if someone saves before the
    // download, the write is refused and the caller tries again.
    try {
      etag = (await head(name)).etag;
    } catch (error) {
      if (error instanceof BlobNotFoundError) return null;
      throw error;
    }
  }
  const value = await readJson<T>(name);
  // Never treat this as "nothing saved": the caller would start again and wipe the real file.
  if (value === null && etag !== "local") throw new Error(`${name} could not be read.`);
  return value === null ? null : { value, etag };
}

/** Replaces the version read as `etag`, or creates the file when `etag` is null. */
export async function writeJson(name: string, value: unknown, etag: string | null) {
  const body = JSON.stringify(value, null, 2);
  if (!usesBlob()) {
    await mkdir(path.dirname(localFile(name)), { recursive: true });
    try {
      await writeFile(localFile(name), body, { flag: etag ? "w" : "wx" });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "EEXIST") throw new ConflictError();
      throw error;
    }
    return;
  }
  try {
    await put(name, body, {
      access: "private",
      contentType: "application/json",
      ...(etag ? { allowOverwrite: true, ifMatch: etag } : {}),
    });
  } catch (error) {
    if (error instanceof BlobPreconditionFailedError) throw new ConflictError();
    // Creating a file that exists has no error type of its own, so look for the file.
    if (!etag && (await readJson(name)) !== null) throw new ConflictError();
    throw error;
  }
}
