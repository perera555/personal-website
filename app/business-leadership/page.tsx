import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { CertificationList, ExperienceTimeline, pillLink, RelatedPages, Section, SideHeading, SkillsGrid } from "@/components/sections";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getContent } from "@/lib/content";
import { displayName, pageMetadata } from "@/lib/identity";
import { relatedTo } from "@/lib/navigation";
import { businessQualifications, businessSkillGroups, leadershipRoles } from "@/lib/profile-views";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  return pageMetadata({
    profile,
    path: "/business-leadership",
    title: "Business Leadership",
    description: `Business leadership by ${displayName(profile)}: directing operations, strategy, administration and compliance at ${profile.company}.`,
  });
}

const focus = [
  { title: "Strategy into operations", text: "Turning business strategy into operational plans, supported by the right IT tools." },
  { title: "Administration & compliance", text: "Overseeing administration, documentation and compliance on reliable digital systems." },
  { title: "Stakeholders", text: "Coordinating with clients, suppliers and regulatory authorities." },
  { title: "People", text: "Training and guiding staff, and making fast, effective decisions." },
];

export default async function BusinessLeadershipPage() {
  const c = await getContent();
  const roles = leadershipRoles(c);
  const groups = businessSkillGroups(c);
  const quals = businessQualifications(c);
  return (
    <>
      <SiteHeader c={c} />
      <main id="main" className="flex-1">
        <PageHeader
          crumbs={[{ name: "Business Leadership", href: "/business-leadership" }]}
          eyebrow="Business leadership"
          title="Leading operations with technology"
          intro={
            <p>
              As a director at {c.profile.company || "Gazelle Key International"}, I combine business management with IT, running
              operations, administration and compliance on digital systems.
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

        {roles.length > 0 && (
          <Section
            id="roles"
            eyebrow="Leadership roles"
            title="Director and management roles"
            action={
              <Link href="/companies" className={pillLink}>
                Companies →
              </Link>
            }
          >
            <ExperienceTimeline jobs={roles} />
          </Section>
        )}

        {groups.length > 0 && (
          <Section id="skills" eyebrow="Business skills" title="Business, operations and people skills">
            <SkillsGrid groups={groups} />
            {quals.certifications.length > 0 && (
              <div className="mt-12">
                <SideHeading>Business qualifications</SideHeading>
                <CertificationList items={quals.certifications} />
              </div>
            )}
          </Section>
        )}

        <RelatedPages items={relatedTo("/business-leadership")} />
      </main>
      <SiteFooter c={c} />
    </>
  );
}
