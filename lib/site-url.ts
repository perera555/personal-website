import { MAIN_DOMAIN } from "./identity";

/**
 * The public address of the website, used for Google (sitemap, canonical links,
 * structured data) and for share previews. SITE_URL can override it; otherwise
 * it is always the main domain, so no page ever points search engines to a
 * *.vercel.app preview address.
 */
export function getSiteUrl() {
  const fromEnv = process.env.SITE_URL?.trim();
  const url = fromEnv && /^https?:\/\/[^\s/]+/i.test(fromEnv) ? fromEnv : MAIN_DOMAIN;
  return url.replace(/\/+$/, "");
}

/** Every way people might search for the name, e.g. "Dhanushka Perera", "Thamara Perera". */
export function nameVariants(full: string, short: string) {
  const parts = full.split(/\s+/).filter(Boolean);
  const firstLast = parts.length > 2 ? `${parts[0]} ${parts[parts.length - 1]}` : "";
  return [...new Set([full, short, firstLast].filter(Boolean))];
}

/** Safely embed structured data (JSON-LD) in a <script> tag. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
