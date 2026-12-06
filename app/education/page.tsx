import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { CertificationList, DegreeCards, RelatedPages, Section } from "@/components/sections";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getContent } from "@/lib/content";
import { displayName, pageMetadata } from "@/lib/identity";
import { relatedTo } from "@/lib/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const { profile, degrees, certifications } = await getContent();
  return pageMetadata({
    profile,
    path: "/education",
    title: "Education & Qualifications",
    description: `Education of ${displayName(profile)}: ${degrees.length} degrees and higher qualifications, and ${certifications.length} diplomas and certificates in computing, IT and business.`,
  });
}

export default async function EducationPage() {
  const c = await getContent();
  return (
    <>
      <SiteHeader c={c} />
      <main id="main" className="flex-1">
        <PageHeader
          crumbs={[{ name: "Education & Qualifications", href: "/education" }]}
          eyebrow="Education & qualifications"
          title="Lifelong learning"
          intro={
            <p>
              {c.degrees.length} {c.degrees.length === 1 ? "degree" : "degrees and higher qualifications"} and{" "}
              {c.certifications.length} diplomas and certificates in computing, IT, business and communication.
            </p>
          }
        />

        {c.degrees.length > 0 && (
          <Section id="degrees" eyebrow="Higher education" title="Degrees">
            <DegreeCards degrees={c.degrees} />
            {c.educationNote && <p className="mt-6 text-sm text-muted">{c.educationNote}</p>}
          </Section>
        )}

        {c.certifications.length > 0 && (
          <Section id="certificates" eyebrow="Professional development" title="Diplomas & certificates">
            <CertificationList items={c.certifications} />
            {c.certifications.some((x) => x.file) && (
              <p className="mt-4 text-xs text-muted">Certificates marked with a request link can be shared on request.</p>
            )}
          </Section>
        )}

        <RelatedPages items={relatedTo("/education")} />
      </main>
      <SiteFooter c={c} />
    </>
  );
}
