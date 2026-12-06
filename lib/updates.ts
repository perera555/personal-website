import { cacheLife, cacheTag } from "next/cache";
import { readStore, writeStore } from "./store";

/**
 * App updates: short news items added in /admin → Updates.
 * Published ones appear on the public /updates page, and the "App updates"
 * button in the site header only shows while at least one is published.
 */

export const UPDATES_TAG = "app-updates";

export type AppUpdate = {
  id: string;
  title: string; // e.g. "MyPDF 2.0 is out"
  message: string; // what changed
  version: string; // optional, e.g. "v2.0"
  link: string; // optional: the app page or download link
  date: string; // YYYY-MM-DD shown to visitors
  published: boolean; // false = hidden from visitors (draft)
  createdAt: string;
};

async function readAll(): Promise<AppUpdate[]> {
  const data = await readStore<AppUpdate[]>("updates");
  return Array.isArray(data) ? data : [];
}

const newestFirst = (a: AppUpdate, b: AppUpdate) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);

/** Updates visitors can see, newest first. Cached until an update is changed in /admin. */
export async function getPublishedUpdates(): Promise<AppUpdate[]> {
  "use cache";
  cacheLife("max");
  cacheTag(UPDATES_TAG);
  return (await readAll()).filter((u) => u.published).sort(newestFirst);
}

export async function getUpdatesForAdmin() {
  return (await readAll()).sort(newestFirst);
}

export async function addUpdate(u: AppUpdate) {
  await writeStore("updates", [u, ...(await readAll())].slice(0, 200));
}

export async function setUpdatePublished(id: string, published: boolean) {
  await writeStore("updates", (await readAll()).map((u) => (u.id === id ? { ...u, published } : u)));
}

export async function removeUpdate(id: string) {
  await writeStore("updates", (await readAll()).filter((u) => u.id !== id));
}

// Only http(s) links or site paths like /projects/mypdf, to block "javascript:" links.
export const safeLink = (v: string) => (/^(https?:\/\/|\/(?!\/))/i.test(v) ? v : "");

export function formatUpdateDate(d: string) {
  const [y, m, day] = d.split("-").map(Number);
  if (!y || !m || !day) return d;
  return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
