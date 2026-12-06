import { cacheLife, cacheTag } from "next/cache";
import { deleteStore, readStore, writeStore } from "./store";

/**
 * The CV PDF you upload in /admin → CV.
 * It is saved in the database (not the public folder), so uploading works online too.
 * The small "info" part is kept separately so pages can check for a CV without loading the whole file.
 */

export const CV_TAG = "cv";
export const CV_MAX_BYTES = 3 * 1024 * 1024; // 3 MB

export type CvInfo = { fileName: string; size: number; uploadedAt: string };

/** Info about the uploaded CV, or null. Cached until a new CV is uploaded. */
export async function getCvInfo(): Promise<CvInfo | null> {
  "use cache";
  cacheLife("max");
  cacheTag(CV_TAG);
  const info = await readStore<CvInfo>("cv-info");
  return info && typeof info.fileName === "string" ? info : null;
}

/** The PDF itself, as bytes. */
export async function getCvFile(): Promise<{ info: CvInfo; bytes: Buffer } | null> {
  const [info, data] = await Promise.all([readStore<CvInfo>("cv-info"), readStore<string>("cv-file")]);
  if (!info || typeof data !== "string") return null;
  return { info, bytes: Buffer.from(data, "base64") };
}

export async function saveCv(fileName: string, bytes: Buffer, nowIso: string) {
  await writeStore("cv-file", bytes.toString("base64"));
  await writeStore("cv-info", { fileName, size: bytes.length, uploadedAt: nowIso } satisfies CvInfo);
}

export async function removeCv() {
  await deleteStore("cv-info");
  await deleteStore("cv-file");
}
