import Anthropic from "@anthropic-ai/sdk";
import type { SiteContent } from "./default-content";
import { deleteStore, readStore, writeStore } from "./store";

/**
 * Reads an uploaded CV (PDF) with Claude and turns it into the website's details:
 * summary, about text, experience, education, certificates, skills and languages.
 *
 * Nothing goes live automatically: the result is saved as a draft that the owner
 * reviews in /admin → CV and applies with one click. Name, email, links, photo,
 * bank details and contact settings are never changed from a CV.
 *
 * Needs ANTHROPIC_API_KEY (set it in .env.local and in Vercel).
 */

export type CvDetails = {
  tagline: string;
  aboutParagraphs: string[];
  experience: SiteContent["experience"];
  degrees: SiteContent["degrees"];
  certifications: { title: string; org: string; year: string }[];
  educationNote: string;
  skillGroups: SiteContent["skillGroups"];
  languages: SiteContent["languages"];
};

export type CvDraft = { fileName: string; createdAt: string; details: CvDetails };

const str = { type: "string" } as const;
const strList = { type: "array", items: str } as const;
const obj = (properties: Record<string, unknown>) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});

const SCHEMA = obj({
  tagline: str,
  aboutParagraphs: strList,
  experience: { type: "array", items: obj({ title: str, company: str, location: str, period: str, points: strList }) },
  degrees: { type: "array", items: obj({ title: str, school: str, period: str }) },
  certifications: { type: "array", items: obj({ title: str, org: str, year: str }) },
  educationNote: str,
  skillGroups: { type: "array", items: obj({ name: str, skills: strList }) },
  languages: { type: "array", items: obj({ name: str, level: str }) },
});

const INSTRUCTIONS = `You turn the attached CV into structured data for its owner's personal website. Visitors and employers will read the result as fact, so it must match the CV exactly.

Rules:
- Use only information written in the CV. Never add, guess or embellish qualifications, employers, dates, achievements or skills.
- Keep job titles, company names, school names, qualification titles and dates exactly as written (you may fix obvious spacing or capitalisation).
- experience: every job, newest first. "period" like "May 2024 – Present". "points" are the CV's own bullet points, shortened only if very long.
- degrees: university degrees and higher diplomas (HND and above), newest first. Other diplomas, courses and certificates go in certifications, newest first, with "year" as a 4-digit year or "".
- educationNote: school-level qualifications (e.g. A/L, O/L) as one short sentence, or "".
- skillGroups: group the CV's skills into 3–5 named groups (e.g. "IT & Systems", "Business & Operations", "Data & Reporting", "People"), using the CV's own skill wording.
- languages: name and level as stated (e.g. "Fluent", "Native").
- tagline: one sentence (under 220 characters) summarising the professional profile, built only from CV facts.
- aboutParagraphs: 2–3 short first-person paragraphs ("I …") summarising the career, using only CV facts.
- If the CV does not contain a section, return "" or [] for it.`;

/** Sends the CV to Claude and returns the details it found. */
export async function readCvDetails(pdf: Buffer): Promise<CvDetails> {
  const client = new Anthropic(); // reads ANTHROPIC_API_KEY
  const response = await client.beta.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    // If the main model declines, the API retries on a suitable fallback model in the same call.
    fallbacks: "default",
    output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
    messages: [
      {
        role: "user",
        content: [
          { type: "document", source: { type: "base64", media_type: "application/pdf", data: pdf.toString("base64") } },
          { type: "text", text: INSTRUCTIONS },
        ],
      },
    ],
  });

  if (response.stop_reason === "refusal") throw new Error("The CV could not be read. Please try again or edit your details in the Content tab.");
  if (response.stop_reason === "max_tokens") throw new Error("The CV is too long to read in one go. Please upload a shorter version.");
  const text = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
  return JSON.parse(text) as CvDetails;
}

/* ---------------- Draft (waiting for the owner's approval) ---------------- */

export async function getCvDraft(): Promise<CvDraft | null> {
  const d = await readStore<CvDraft>("cv-draft");
  return d && d.details ? d : null;
}

export async function saveCvDraft(draft: CvDraft) {
  await writeStore("cv-draft", draft);
}

export async function clearCvDraft() {
  await deleteStore("cv-draft");
}

/**
 * The website content with the CV's details applied. Sections the CV didn't
 * contain keep their current content; certificate files already uploaded stay
 * attached to certificates with the same title.
 */
export function applyCvDetails(current: SiteContent, d: CvDetails): SiteContent {
  const keep = <T,>(next: T[], now: T[]) => (next.length > 0 ? next : now);
  const files = new Map(current.certifications.filter((c) => c.file).map((c) => [c.title.trim().toLowerCase(), c.file]));
  return {
    ...current,
    profile: { ...current.profile, tagline: d.tagline.trim() || current.profile.tagline },
    about: { ...current.about, paragraphs: keep(d.aboutParagraphs, current.about.paragraphs) },
    experience: keep(d.experience, current.experience),
    degrees: keep(d.degrees, current.degrees),
    certifications: keep(
      d.certifications.map((c) => {
        const file = files.get(c.title.trim().toLowerCase());
        return file ? { ...c, file } : c;
      }),
      current.certifications,
    ),
    educationNote: d.educationNote.trim() || current.educationNote,
    skillGroups: keep(d.skillGroups, current.skillGroups),
    languages: keep(d.languages, current.languages),
  };
}

export const cvReaderConfigured = () => !!(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
