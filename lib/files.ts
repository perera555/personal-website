import { deleteStore, readStore, writeStore } from "./store";

/**
 * Small files you upload in /admin (for example certificates).
 * Saved in the database, served at /files/<id>.<ext>
 */

export const FILE_MAX_BYTES = 3 * 1024 * 1024; // 3 MB

const TYPES = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
} as const;
export type FileExt = keyof typeof TYPES;

type Stored = { name: string; data: string };

/** Works out the real file type from its first bytes (not from the name, which can lie). */
function detect(b: Buffer): FileExt | null {
  if (b.subarray(0, 4).toString("latin1") === "%PDF") return "pdf";
  if (b[0] === 0x89 && b.subarray(1, 4).toString("latin1") === "PNG") return "png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "webp";
  return null;
}

/** Saves a file and returns its web address, or null if the type isn't allowed. */
export async function saveUpload(name: string, bytes: Buffer): Promise<string | null> {
  const ext = detect(bytes);
  if (!ext) return null;
  const id = crypto.randomUUID();
  await writeStore(`file-${id}`, { name: name.replace(/[^\w.\- ]+/g, "").slice(0, 100), data: bytes.toString("base64") } satisfies Stored);
  return `/files/${id}.${ext}`;
}

/** Splits "abc….pdf" into id and type. Returns null for anything that isn't one of our file names. */
export function parseFileName(fileName: string): { id: string; ext: FileExt } | null {
  const m = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.(pdf|png|jpg|webp)$/.exec(fileName);
  return m ? { id: m[1], ext: m[2] as FileExt } : null;
}

export async function getUpload(fileName: string) {
  const parsed = parseFileName(fileName);
  if (!parsed) return null;
  const stored = await readStore<Stored>(`file-${parsed.id}`);
  if (!stored || typeof stored.data !== "string") return null;
  return { name: stored.name, type: TYPES[parsed.ext], ext: parsed.ext, bytes: Buffer.from(stored.data, "base64") };
}

/** Deletes an uploaded file by its web address. Ignores links that aren't uploads. */
export async function removeUpload(url: string) {
  const parsed = url.startsWith("/files/") ? parseFileName(url.slice("/files/".length)) : null;
  if (parsed) await deleteStore(`file-${parsed.id}`);
}

export const isImage = (url: string) => /\.(png|jpe?g|webp|gif)(\?|$)/i.test(url);
