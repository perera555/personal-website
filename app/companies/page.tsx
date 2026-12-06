import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/page-header";
import { RelatedPages, Section } from "@/components/sections";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { TiltCard } from "@/components/tilt-card";
import { getContent } from "@/lib/content";
import { displayName, pageMetadata } from "@/lib/identity";
import { relatedTo } from "@/lib/navigation";
import { companies, companyLogos, monogram, type Company } from "@/lib/profile-views";

export async function generateMetadata(): Promise<Metadata> {
  const { profile, experience } = await getContent();
  const names = [...new Set(experience.map((j) => j.company))].slice(0, 3).join(", ");
  return pageMetadata({
    profile,
    path: "/companies",
    title: "Companies & Business Activities",
    description: `Companies and business activities of ${displayName(profile)}, including ${names}.`,
  });
}

function CompanyCard({ co, featured = false }: { co: Company; featured?: boolean }) {
  const logo = companyLogos[co.name];
  return (
    <TiltCard max={3} as="article" className={`h-full rounded-2xl border border-border bg-surface p-6 depth ${featured ? "sm:p-8" : ""}`}>
      <div className="flex items-start gap-4">
        <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-accent-soft font-display text-lg font-semibold text-accent">
          {logo ? <Image src={logo} alt={`${co.name} logo`} width={56} height={56} className="size-full object-contain p-1.5" /> : monogram(co.name)}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`font-display font-semibold tracking-tight ${featured ? "text-2xl" : "text-xl"}`}>{co.name}</h3>
            {co.current && (
              <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">Current</span>
            )}
          </div>
          {co.locations.length > 0 && <p className="mt-1 text-sm text-muted">{co.locations.join(" · ")}</p>}
        </div>
      </div>
      <ul className="mt-6 space-y-5">
        {co.roles.map((r, i) => (
          <li key={i}>
            <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="font-medium text-accent">{r.title}</span>
              <span className="font-mono text-[11px] text-muted">{r.period}</span>
            </p>
            {r.points.length > 0 && (
              <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-muted">
                {r.points.map((pt, j) => (
                  <li key={j} className="flex gap-3">
                    <span aria-hidden className="mt-2.5 h-px w-3 shrink-0 bg-accent/60" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </TiltCard>
  );
}

export default async function CompaniesPage() {
  const c = await getContent();
  const all = companies(c);
  const primary = all.find((x) => x.name === c.profile.company) ?? all.find((x) => x.current);
  const rest = all.filter((x) => x !== primary);
  return (
    <>
      <SiteHeader c={c} />
      <main id="main" className="flex-1">
        <PageHeader
          crumbs={[{ name: "Companies & Business", href: "/companies" }]}
          eyebrow="Companies & business activities"
          title="Organisations I lead and have worked with"
          intro={
            <p>
              From banking at the Central Bank of Sri Lanka to directing IT and business operations at{" "}
              {c.profile.company || "Gazelle Key International"}, across Sri Lanka and Australia.
            </p>
          }
        />

        {primary && (
          <Section id="current" eyebrow="Current company" title={primary.name}>
            <CompanyCard co={primary} featured />
          </Section>
        )}

        {rest.length > 0 && (
          <Section id="organisations" eyebrow={`${rest.length} organisations`} title="Business activities and career history">
            <div className="grid gap-5 md:grid-cols-2">
              {rest.map((co) => (
                <CompanyCard key={co.name} co={co} />
              ))}
            </div>
          </Section>
        )}

        <RelatedPages items={relatedTo("/companies")} />
      </main>
      <SiteFooter c={c} />
    </>
  );
}
