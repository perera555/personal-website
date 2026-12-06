import type { Job, SiteContent } from "./default-content";

// Views of the admin-managed content for the topic pages. They only select and
// group what is already in /admin, so the pages never state anything new and
// stay up to date when the content is edited there.

const IT_ROLE = /\bIT\b|system|software|information|data|technolog|digital|network/i;
const LEAD_ROLE = /director|manager|head|lead|chief|founder|owner|officer/i;
const IT_GROUP = /\bIT\b|system|tech|data|digital|report/i;
const BUSINESS_GROUP = /business|operation|people|leader|manage/i;
const IT_CERT = /web|software|\bICT\b|network|hardware|information technology|comput|\bIT\b|data|cyber|cloud/i;
const BUSINESS_CERT = /business|management|leader|finance|account/i;

export const itRoles = (c: SiteContent) => c.experience.filter((j) => IT_ROLE.test(j.title));
export const leadershipRoles = (c: SiteContent) => c.experience.filter((j) => LEAD_ROLE.test(j.title));
export const itSkillGroups = (c: SiteContent) => c.skillGroups.filter((g) => IT_GROUP.test(g.name));
export const businessSkillGroups = (c: SiteContent) => c.skillGroups.filter((g) => BUSINESS_GROUP.test(g.name));
export const itQualifications = (c: SiteContent) => ({
  degrees: c.degrees.filter((d) => IT_CERT.test(d.title)),
  certifications: c.certifications.filter((x) => IT_CERT.test(x.title)),
});
export const businessQualifications = (c: SiteContent) => ({
  degrees: c.degrees.filter((d) => BUSINESS_CERT.test(d.title)),
  certifications: c.certifications.filter((x) => BUSINESS_CERT.test(x.title)),
});

export const isCurrent = (j: Job) => /present|current|now/i.test(j.period);

export type Company = { name: string; locations: string[]; roles: Job[]; current: boolean };

/** Experience grouped by organisation, in the order it appears in the CV. */
export function companies(c: SiteContent): Company[] {
  const map = new Map<string, Company>();
  for (const job of c.experience) {
    const key = job.company.trim();
    if (!key) continue;
    const entry = map.get(key) ?? { name: key, locations: [], roles: [], current: false };
    entry.roles.push(job);
    if (job.location && !entry.locations.includes(job.location)) entry.locations.push(job.location);
    entry.current ||= isCurrent(job);
    map.set(key, entry);
  }
  return [...map.values()];
}

/**
 * Company logos. To add one: put the image in /public/logos/ and add a line here,
 * e.g. "Gazelle Key International (Pvt) Ltd": "/logos/gazelle-key.png".
 * Until then, a monogram is shown.
 */
export const companyLogos: Record<string, string> = {};

export const monogram = (name: string) =>
  name
    .replace(/\(.*?\)/g, "")
    .split(/[\s&]+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
