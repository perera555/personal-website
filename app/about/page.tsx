import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { AboutBody, pillLink, RelatedPages, Section, Stats } from "@/components/sections";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getContent } from "@/lib/content";
import { displayName, EXPERIENCE_YEARS, pageMetadata, professionalTitle } from "@/lib/identity";
import { relatedTo } from "@/lib/navigation";
import { getSiteUrl, jsonLd } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  return pageMetadata({
    profile,
    path: "/about",
    absoluteTitle: true,
    title: `About ${displayName(profile)} | ${professionalTitle(profile)}`,
    description: `About ${profile.name}, ${professionalTitle(profile)}: ${EXPERIENCE_YEARS} years in IT, banking operations and business leadership in Sri Lanka and Australia.`,
  });
}

export default async function AboutPage() {
  const c = await getContent();
  const p = c.profile;
  const url = getSiteUrl();
  // The full Person details live on the home page; this page points to them by @id.
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${url}/about#page`,
    url: `${url}/about`,
    name: `About ${displayName(p)}`,
    mainEntity: { "@id": `${url}/#person` },
    isPartOf: { "@id": `${url}/#website` },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <SiteHeader c={c} />
      <main id="main" className="flex-1">
        <PageHeader
          crumbs={[{ name: "About Me", href: "/about" }]}
          eyebrow="About me"
          title={`${displayName(p)} — ${professionalTitle(p)}`}
          intro={
            <>
              <p>{p.tagline}</p>
              {p.company && (
                <p className="mt-3 text-base">
                  Currently with <span className="font-medium text-foreground">{p.company}</span>
                  {p.locations.length > 0 && <> · {p.locations.join(" · ")}</>}
                </p>
              )}
            </>
          }
        >
          <Stats c={c} className="rise mt-12 [animation-delay:150ms]" />
        </PageHeader>

        <Section
          id="story"
          eyebrow="My story"
          title={c.about.heading}
          action={
            <Link href="/cv" className={pillLink}>
              View my CV →
            </Link>
          }
        >
          <AboutBody c={c} />
        </Section>

        <RelatedPages items={relatedTo("/about")} />
      </main>
      <SiteFooter c={c} />
    </>
  );
}
