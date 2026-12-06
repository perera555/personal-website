import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { ExperienceTimeline, NowNextBody, pillLink, RelatedPages, Section } from "@/components/sections";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getContent } from "@/lib/content";
import { displayName, EXPERIENCE_YEARS, pageMetadata } from "@/lib/identity";
import { relatedTo } from "@/lib/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const { profile, experience } = await getContent();
  return pageMetadata({
    profile,
    path: "/experience",
    title: "Career Experience",
    description: `Career history of ${displayName(profile)}: ${experience.length} roles over ${EXPERIENCE_YEARS} years in banking, IT administration and business operations in Sri Lanka and Australia.`,
  });
}

export default async function ExperiencePage() {
  const c = await getContent();
  return (
    <>
      <SiteHeader c={c} />
      <main id="main" className="flex-1">
        <PageHeader
          crumbs={[{ name: "Career Experience", href: "/experience" }]}
          eyebrow="Career experience"
          title="Where I've worked"
          intro={
            <p>
              {EXPERIENCE_YEARS} years of experience in IT administration, banking operations, data management and business
              leadership, across {c.profile.locations.length > 0 ? c.profile.locations.join(" and ") : "Sri Lanka and Australia"}.
            </p>
          }
        />

        {c.experience.length > 0 && (
          <Section
            id="timeline"
            eyebrow={`${c.experience.length} roles`}
            title="Career timeline"
            action={
              <Link href="/cv" className={pillLink}>
                Download CV →
              </Link>
            }
          >
            <ExperienceTimeline jobs={c.experience} />
          </Section>
        )}

        {c.plans.length > 0 && (
          <Section id="now" eyebrow="Now & next" title="Current and future work & courses">
            <NowNextBody c={c} />
          </Section>
        )}

        <RelatedPages items={relatedTo("/experience")} />
      </main>
      <SiteFooter c={c} />
    </>
  );
}
