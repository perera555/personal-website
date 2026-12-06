import type { Metadata } from "next";
import { Container, SiteFooter, SiteHeader, socialLinks } from "@/components/site-chrome";
import { getContent } from "@/lib/content";
import { getCvInfo } from "@/lib/cv";
import { RequestCopy } from "@/components/request-copy";
import { PrintButton } from "./print-button";
import { Breadcrumbs } from "@/components/page-header";
import { pageMetadata, professionalTitle } from "@/lib/identity";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  return pageMetadata({
    profile,
    path: "/cv",
    title: "Curriculum Vitae (CV)",
    description: `Curriculum vitae of ${profile.name}, ${professionalTitle(profile)}: career history, education, certificates and skills.`,
  });
}

const btn =
  "rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-medium shadow-sm transition hover:-translate-y-0.5 hover:shadow-md";
const primary =
  "rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-background shadow-lg shadow-accent/25 transition hover:-translate-y-0.5 hover:shadow-xl";

function H({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-10 border-b border-border pb-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent print:mt-6">
      {children}
    </h2>
  );
}

export default async function CvPage() {
  const [c, cv] = await Promise.all([getContent(), getCvInfo()]);
  const p = c.profile;
  const links = socialLinks(p);

  return (
    <>
      <div className="print:hidden">
        <SiteHeader c={c} />
      </div>
      <main id="main" className="relative flex-1 overflow-hidden">
        <div aria-hidden className="glow -top-48 left-1/3 size-[30rem] opacity-40 print:hidden" />
        <Container className="relative max-w-4xl pt-10 pb-12 sm:pb-16 print:max-w-none print:p-0">
          <Breadcrumbs items={[{ name: "CV", href: "/cv" }]} />
          {/* Buttons — hidden when printing */}
          <div className="rise mt-8 flex flex-wrap items-center justify-between gap-4 print:hidden">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Curriculum vitae</p>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">My CV</h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {cv && (
                <>
                  <a href="/cv/file?download=1" className={primary}>
                    Download CV (PDF)
                  </a>
                  <a href="/cv/file" target="_blank" rel="noopener" className={btn}>
                    Open PDF ↗
                  </a>
                </>
              )}
              <PrintButton className={cv ? btn : primary} />
            </div>
          </div>

          {/* The CV itself, made from the details on this website */}
          <article className="mt-8 rounded-3xl border border-border bg-surface p-6 depth sm:p-12 print:mt-0 print:rounded-none print:border-0 print:p-0 print:shadow-none">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{p.name}</h2>
                <p className="mt-1 text-lg font-medium text-accent">{[professionalTitle(p), p.company].filter(Boolean).join(" · ")}</p>
              </div>
              <ul className="space-y-0.5 text-sm text-muted sm:text-right">
                {p.email && (
                  <li>
                    <a href={`mailto:${p.email}`} className="hover:text-accent">
                      {p.email}
                    </a>
                  </li>
                )}
                {p.locations.length > 0 && <li>{p.locations.join(" · ")}</li>}
                {links.map((l) => (
                  <li key={l.name}>
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                      {l.name}
                    </a>
                  </li>
                ))}
              </ul>
            </header>

            {p.tagline && <p className="mt-6 leading-relaxed">{p.tagline}</p>}

            {c.plans.length > 0 && (
              <>
                <H>Now &amp; next</H>
                <ul className="mt-4 space-y-3">
                  {c.plans.map((x, i) => (
                    <li key={i} className="break-inside-avoid">
                      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                        <span>
                          <span className="mr-2 rounded bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase text-accent">
                            {x.status === "now" ? "Current" : "Planned"} {x.kind === "course" ? "course" : "work"}
                          </span>
                          <span className="font-semibold">{x.title}</span>
                          {x.org && <span className="text-sm text-muted"> — {x.org}</span>}
                        </span>
                        {x.when && <span className="shrink-0 font-mono text-xs text-muted">{x.when}</span>}
                      </div>
                      {x.detail && <p className="mt-1 text-sm text-muted">{x.detail}</p>}
                    </li>
                  ))}
                </ul>
              </>
            )}

            {c.experience.length > 0 && (
              <>
                <H>Experience</H>
                <ol className="mt-4 space-y-6">
                  {c.experience.map((j, i) => (
                    <li key={i} className="break-inside-avoid">
                      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                        <h3 className="font-semibold">{j.title}</h3>
                        <p className="shrink-0 font-mono text-xs text-muted">{j.period}</p>
                      </div>
                      <p className="text-sm text-accent">
                        {j.company}
                        {j.location && <span className="text-muted"> · {j.location}</span>}
                      </p>
                      {j.points.length > 0 && (
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
                          {j.points.map((pt, k) => (
                            <li key={k}>{pt}</li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ol>
              </>
            )}

            {c.degrees.length > 0 && (
              <>
                <H>Education</H>
                <ul className="mt-4 space-y-3">
                  {c.degrees.map((d, i) => (
                    <li key={i} className="flex flex-col break-inside-avoid sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                      <span>
                        <span className="font-semibold">{d.title}</span>
                        <span className="block text-sm text-muted">{d.school}</span>
                      </span>
                      <span className="shrink-0 font-mono text-xs text-muted">{d.period}</span>
                    </li>
                  ))}
                </ul>
                {c.educationNote && <p className="mt-3 text-sm text-muted">{c.educationNote}</p>}
              </>
            )}

            {c.certifications.length > 0 && (
              <>
                <H>Diplomas &amp; certificates</H>
                <ul className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
                  {c.certifications.map((x, i) => (
                    <li key={i} className="flex justify-between gap-3 break-inside-avoid">
                      <span>
                        {x.title}
                        {x.org && <span className="text-muted"> — {x.org}</span>}
                        {x.file && <RequestCopy title={x.title} />}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-muted">{x.year}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {c.skillGroups.length > 0 && (
              <>
                <H>Skills</H>
                <dl className="mt-4 space-y-2 text-sm">
                  {c.skillGroups.map((g, i) => (
                    <div key={i} className="grid gap-1 sm:grid-cols-[11rem_1fr]">
                      <dt className="font-semibold">{g.name}</dt>
                      <dd className="text-muted">{g.skills.join(" · ")}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}

            {c.languages.length > 0 && (
              <>
                <H>Languages</H>
                <p className="mt-4 text-sm">
                  {c.languages.map((l) => `${l.name} (${l.level})`).join(" · ")}
                </p>
              </>
            )}
          </article>
        </Container>
      </main>
      <div className="print:hidden">
        <SiteFooter c={c} />
      </div>
    </>
  );
}
