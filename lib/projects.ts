import { cacheLife, cacheTag } from "next/cache";
import { slugify } from "./posts";
import { readStore, writeStore } from "./store";

export const PROJECTS_TAG = "projects";

/**
 * An app you give away or sell, or a project you want to show people.
 * - kind "app": shows a Download (free) or Buy (paid) button.
 * - kind "project": something you built — shown with its live / code links.
 */
export type Project = {
  id: string;
  slug: string;
  kind: "app" | "project";
  title: string;
  summary: string; // one or two sentences, shown on cards
  body: string; // Markdown — full description
  cover: string; // image path in /public or https URL — optional
  tags: string[];
  pricing: "free" | "paid";
  price: string; // e.g. "$9.99" or "LKR 2,500" — shown when paid
  getUrl: string; // free: download link · paid: buy link (Gumroad, Payhip, PayPal…) — empty = "Ask to buy"
  payInfo: string; // paid, no buy link: how to pay (bank details, PayPal…) — shown on the app page
  privateUrl: string; // paid: the real download link — NEVER shown on the website, only sent after you approve
  demoUrl: string; // live website / demo / app store page — optional
  codeUrl: string; // GitHub link — optional
  published: boolean;
  publishedAt: string; // YYYY-MM-DD
  updatedAt: string; // ISO timestamp
};

// Shown until the first project is saved from /admin. Edit or delete it there.
const starterProjects: Project[] = [
  {
    id: "personal-website",
    slug: "my-personal-website",
    kind: "project",
    title: "My personal website",
    summary: "This website — a portfolio, blog, apps page and private admin area, built with Next.js and Tailwind CSS.",
    body: `This is the website you are looking at right now. I built it myself while studying web development.

## What it does

- **Portfolio** — my experience, education and skills
- **Blog** — I write posts from a private admin page
- **Apps & Projects** — share my projects and offer my apps, free or paid
- **Contact form** — messages arrive in my admin inbox

## Built with

Next.js, React, Tailwind CSS and Upstash Redis.`,
    cover: "",
    tags: ["Next.js", "Tailwind CSS", "Web"],
    pricing: "free",
    price: "",
    getUrl: "",
    payInfo: "",
    privateUrl: "",
    demoUrl: "",
    codeUrl: "",
    published: true,
    publishedAt: "2026-11-18",
    updatedAt: "2026-11-18T00:00:00.000Z",
  },
];

async function readAll(): Promise<Project[]> {
  const data = await readStore<Project[]>("projects");
  return Array.isArray(data) ? data : starterProjects;
}

const byDateDesc = (a: Project, b: Project) =>
  b.publishedAt.localeCompare(a.publishedAt) || b.updatedAt.localeCompare(a.updatedAt);

/** Everything including drafts — for the admin. Not cached. */
export async function getAllProjectsForAdmin() {
  return (await readAll()).sort(byDateDesc);
}

/** Published only — for the public site. Cached until something is saved. */
export async function getPublishedProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("max");
  cacheTag(PROJECTS_TAG);
  return (await readAll()).filter((p) => p.published).map(hidePrivate).sort(byDateDesc);
}

// The private download link must never reach a public page.
const hidePrivate = (p: Project): Project => ({ ...p, privateUrl: "" });

/** For the purchase form: the full item, including the private link. Server only. */
export async function getProjectForPurchase(id: string) {
  return (await readAll()).find((p) => p.id === id && p.published && p.kind === "app" && p.pricing === "paid") ?? null;
}

export async function getPublishedProject(slug: string): Promise<Project | null> {
  "use cache";
  cacheLife("max");
  cacheTag(PROJECTS_TAG);
  const p = (await readAll()).find((p) => p.published && p.slug === slug);
  return p ? hidePrivate(p) : null;
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
// Only allow http(s) links or site-relative paths, to block "javascript:" URLs.
const link = (v: unknown) => {
  const s = str(v, 500);
  return /^(https?:\/\/|\/(?!\/))/i.test(s) ? s : "";
};

/** Validates and saves a project. Returns the stored project. */
export async function upsertProject(input: Record<string, unknown>, id: string | null, nowIso: string): Promise<Project> {
  const all = await readAll();
  const existing = id ? all.find((p) => p.id === id) : undefined;

  const title = str(input.title, 200);
  let slug = slugify(str(input.slug, 100) || title) || "project";
  const taken = new Set(all.filter((p) => p.id !== existing?.id).map((p) => p.slug));
  for (let n = 2; taken.has(slug); n++) slug = `${slug.replace(/-\d+$/, "")}-${n}`;

  const date = str(input.publishedAt, 10);
  const cover = str(input.cover, 500);

  const project: Project = {
    id: existing?.id ?? crypto.randomUUID(),
    slug,
    kind: input.kind === "app" ? "app" : "project",
    title,
    summary: str(input.summary, 400),
    body: str(input.body, 100_000),
    cover: /^(https:\/\/|\/(?!\/))/i.test(cover) ? cover : "",
    tags: (Array.isArray(input.tags) ? input.tags : [])
      .map((t) => str(t, 40))
      .filter(Boolean)
      .slice(0, 8),
    pricing: input.pricing === "paid" ? "paid" : "free",
    price: str(input.price, 40),
    getUrl: link(input.getUrl),
    payInfo: str(input.payInfo, 2000),
    privateUrl: link(input.privateUrl),
    demoUrl: link(input.demoUrl),
    codeUrl: link(input.codeUrl),
    published: input.published === true,
    publishedAt: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : nowIso.slice(0, 10),
    updatedAt: nowIso,
  };

  await writeStore("projects", existing ? all.map((p) => (p.id === existing.id ? project : p)) : [project, ...all]);
  return project;
}

export async function removeProject(id: string) {
  await writeStore("projects", (await readAll()).filter((p) => p.id !== id));
}

/** The text on the main button, and where it goes. */
export function mainAction(p: Project): { label: string; href: string; external: boolean } | null {
  if (p.kind === "app" && p.pricing === "paid") {
    const price = p.price ? ` — ${p.price}` : "";
    return p.getUrl
      ? { label: `Buy now${price}`, href: p.getUrl, external: true }
      : { label: `Buy now${price}`, href: `/projects/${p.slug}#buy`, external: false };
  }
  if (p.getUrl) return { label: p.kind === "app" ? "Download free" : "Get it free", href: p.getUrl, external: true };
  // A web app or live project: nothing to download, it opens in the browser
  if (p.demoUrl) return { label: p.kind === "app" ? "Open app free ↗" : "View live ↗", href: p.demoUrl, external: true };
  return null;
}

export function priceLabel(p: Project) {
  if (p.kind !== "app") return "Project";
  return p.pricing === "paid" ? p.price || "Paid" : "Free";
}
