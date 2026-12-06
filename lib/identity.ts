import type { Metadata } from "next";
import type { SiteContent } from "./default-content";

/**
 * The fixed professional identity used across the website, search results and
 * share previews. Everything else (CV details, about text, skills…) is edited in /admin.
 */
export const MAIN_DOMAIN = "https://www.dhanushkaperera.com";
export const PROFESSIONAL_TITLE = "IT Director & Technology Professional";
export const EXPERIENCE_YEARS = "15+";

type Profile = SiteContent["profile"];

/** "Dhanushka Perera" — the name people know. */
export const displayName = (p: Profile) => p.shortName || p.name;

// Older saved content used "Director – IT" as the headline; that is a job title,
// so the headline falls back to the professional title until it is changed in /admin.
const LEGACY_ROLES = new Set(["", "director – it", "director - it", "director it"]);

/** The headline shown under the name, e.g. "IT Director & Technology Professional". */
export function professionalTitle(p: Profile) {
  return LEGACY_ROLES.has(p.role.trim().toLowerCase()) ? PROFESSIONAL_TITLE : p.role;
}

/** The site-wide (home page) title and description used for Google and share previews. */
export const homeTitle = (p: Profile) => `${displayName(p)} | ${professionalTitle(p)}`;
export const homeDescription = (p: Profile) =>
  `${p.name}, ${professionalTitle(p)}: ${EXPERIENCE_YEARS} years in IT administration, banking operations, data management and business leadership.`;

/** The site's default share image (app/opengraph-image.tsx), for pages that set their own Open Graph data. */
export const defaultShareImage = (p: Profile) => ({
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${displayName(p)} — ${professionalTitle(p)}`,
});

/** Standard metadata for a page: title, description, canonical URL, Open Graph and Twitter. */
export function pageMetadata({
  profile,
  path,
  title,
  description,
  absoluteTitle,
}: {
  profile: Profile;
  path: string;
  title: string; // "Career Experience" → "Career Experience | Dhanushka Perera"
  description: string;
  absoluteTitle?: boolean;
}): Metadata {
  const full = absoluteTitle ? title : `${title} | ${displayName(profile)}`;
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: full,
      description,
      url: path,
      type: "website",
      locale: "en_AU",
      siteName: `${displayName(profile)} — ${professionalTitle(profile)}`,
      images: [defaultShareImage(profile)],
    },
    twitter: { card: "summary_large_image", title: full, description, images: [defaultShareImage(profile)] },
  };
}
