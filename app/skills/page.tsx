import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { RelatedPages, Section, SideHeading, SkillsGrid } from "@/components/sections";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getContent } from "@/lib/content";
import { displayName, pageMetadata } from "@/lib/identity";
import { relatedTo } from "@/lib/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const { profile, skillGroups } = await getContent();
  return pageMetadata({
    profile,
    path: "/skills",
    title: "Skills & Expertise",
    description: `Skills and expertise of ${displayName(profile)}: ${skillGroups.map((g) => g.name).join(", ")}.`,
  });
}

export default async function SkillsPage() {
  const c = await getContent();
  const total = c.skillGroups.reduce((n, g) => n + g.skills.length, 0);
  return (
    <>
      <SiteHeader c={c} />
      <main id="main" className="flex-1">
        <PageHeader
          crumbs={[{ name: "Skills & Expertise", href: "/skills" }]}
          eyebrow="Skills & expertise"
          title="What I bring"
          intro={
            <p>
              Experience in IT administration, banking operations, data management, technology and digital operations, business
              management and leadership.
            </p>
          }
        />

        {c.skillGroups.length > 0 && (
          <Section id="skills" eyebrow={`${c.skillGroups.length} areas · ${total} skills`} title="Areas of expertise">
            <SkillsGrid groups={c.skillGroups} />
          </Section>
        )}

        {c.languages.length > 0 && (
          <section className="pb-16">
            <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
              <SideHeading>Languages</SideHeading>
              <ul className="mt-4 flex flex-wrap gap-3">
                {c.languages.map((l) => (
                  <li key={l.name} className="rounded-2xl border border-border bg-surface px-5 py-3 text-sm depth">
                    <span className="font-medium">{l.name}</span> <span className="text-muted">· {l.level}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <RelatedPages items={relatedTo("/skills")} />
      </main>
      <SiteFooter c={c} />
    </>
  );
}
