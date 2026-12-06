import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import {
  CertificationList,
  DegreeCards,
  ExperienceTimeline,
  pillLink,
  RelatedPages,
  Section,
  SideHeading,
  SkillsGrid,
} from "@/components/sections";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getContent } from "@/lib/content";
import { displayName, EXPERIENCE_YEARS, pageMetadata, professionalTitle } from "@/lib/identity";
import { relatedTo } from "@/lib/navigation";
import { itQualifications, itRoles, itSkillGroups } from "@/lib/profile-views";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  return pageMetadata({
    profile,
    path: "/it-technology",
    title: "IT & Technology Expertise",
    description: `${displayName(profile)}, ${professionalTitle(profile)}: IT administration, systems and infrastructure, data security, data management and digital operations.`,
  });
}

// Areas of focus, taken from the professional expertise on this site.
const focus = [
  { title: "IT Administration", text: "Running day-to-day IT for organisations: users, email, access control and support." },
  { title: "Systems & Infrastructure", text: "Maintaining hardware, software and network components, with backups and security." },
  { title: "Data Management", text: "Accurate records, data entry and management reporting in regulated environments." },
  { title: "Technology & Digital Operations", text: "Using IT systems and digital tools to run business operations and compliance." },
];

export default async function ItTechnologyPage() {
  const c = await getContent();
  const roles = itRoles(c);
  const groups = itSkillGroups(c);
  const quals = itQualifications(c);
  return (
    <>
      <SiteHeader c={c} />
      <main id="main" className="flex-1">
        <PageHeader
          crumbs={[{ name: "IT & Technology", href: "/it-technology" }]}
          eyebrow="IT & technology"
          title="Technology in service of the business"
          intro={
            <p>
              {EXPERIENCE_YEARS} years working with IT systems, from banking systems at the Central Bank of Sri Lanka to leading IT
              as a director today.
            </p>
          }
        >
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {focus.map((f) => (
              <li key={f.title} className="rounded-2xl border border-border bg-surface p-5 depth">
                <h2 className="font-display text-lg font-semibold tracking-tight">{f.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.text}</p>
              </li>
            ))}
          </ul>
        </PageHeader>

        {groups.length > 0 && (
          <Section id="skills" eyebrow="Technical skills" title="IT, systems and data skills">
            <SkillsGrid groups={groups} />
          </Section>
        )}

        {roles.length > 0 && (
          <Section
            id="roles"
            eyebrow="IT roles"
            title="Technology roles I've held"
            action={
              <Link href="/experience" className={pillLink}>
                Full career →
              </Link>
            }
          >
            <ExperienceTimeline jobs={roles} />
          </Section>
        )}

        {(quals.degrees.length > 0 || quals.certifications.length > 0) && (
          <Section id="qualifications" eyebrow="Qualifications" title="Computing education">
            {quals.degrees.length > 0 && <DegreeCards degrees={quals.degrees} />}
            {quals.certifications.length > 0 && (
              <div className="mt-12">
                <SideHeading>IT diplomas &amp; certificates</SideHeading>
                <CertificationList items={quals.certifications} />
              </div>
            )}
          </Section>
        )}

        <RelatedPages items={relatedTo("/it-technology")} />
      </main>
      <SiteFooter c={c} />
    </>
  );
}
