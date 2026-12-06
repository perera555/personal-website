import Link from "next/link";
import { Container, socialLinks } from "@/components/site-chrome";
import { RequestCopy } from "@/components/request-copy";
import { TiltCard } from "@/components/tilt-card";
import { ContactForm } from "@/app/contact-form";
import type { Job, SiteContent } from "@/lib/default-content";

// Building blocks shared by the home page and the dedicated pages (/about, /experience…).
// They all read the same content edited in /admin, so nothing is managed twice.

type C = { c: SiteContent };

export const pillLink =
  "rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium text-accent shadow-sm transition hover:-translate-y-0.5 hover:shadow-md";

export function Section({
  id,
  index,
  eyebrow,
  title,
  action,
  children,
  className = "",
}: {
  id?: string;
  index?: string;
  eyebrow: string;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`relative py-16 sm:py-24 ${className}`}>
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              {index && <span className="text-muted">{index} —</span>} {eyebrow}
            </p>
            <h2 className="mt-3 max-w-2xl font-display text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
              {title}
            </h2>
          </div>
          {action}
        </div>
        <div className="mt-12">{children}</div>
      </Container>
    </section>
  );
}

export function SideHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-muted">{children}</h3>;
}

/* ---------- About ---------- */

export function AboutBody({ c, limit }: C & { limit?: number }) {
  const paragraphs = limit ? c.about.paragraphs.slice(0, limit) : c.about.paragraphs;
  return (
    <div className="grid gap-12 md:grid-cols-[1fr_17rem]">
      <div className="space-y-5 text-base leading-relaxed text-muted sm:text-lg">
        {paragraphs.map((p, i) => (
          <p
            key={i}
            className={
              i === 0
                ? "text-foreground first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-6xl first-letter:leading-none first-letter:font-semibold first-letter:text-accent"
                : ""
            }
          >
            {p}
          </p>
        ))}
      </div>
      <TiltCard max={5} className="h-fit space-y-8 rounded-2xl border border-border bg-surface p-6 text-sm depth">
        {c.languages.length > 0 && (
          <div>
            <SideHeading>Languages</SideHeading>
            <ul className="mt-3 space-y-1.5">
              {c.languages.map((l, i) => (
                <li key={i} className="flex justify-between">
                  <span>{l.name}</span>
                  <span className="text-muted">{l.level}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {c.profile.locations.length > 0 && (
          <div>
            <SideHeading>Based in</SideHeading>
            <ul className="mt-3 space-y-1.5">
              {c.profile.locations.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
          </div>
        )}
        {c.countriesVisited.length > 0 && (
          <div>
            <SideHeading>Countries visited · {c.countriesVisited.length}</SideHeading>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {c.countriesVisited.map((x, i) => (
                <li key={i} className="rounded-md border border-border px-2 py-0.5 text-xs text-muted">
                  {x}
                </li>
              ))}
            </ul>
          </div>
        )}
      </TiltCard>
    </div>
  );
}

/* ---------- Stats ---------- */

export function Stats({ c, className = "" }: C & { className?: string }) {
  if (c.stats.length === 0) return null;
  return (
    <dl className={`grid grid-cols-2 gap-4 sm:grid-cols-4 ${className}`}>
      {c.stats.map((s, i) => (
        <TiltCard key={i} max={10} className="flex flex-col-reverse rounded-2xl border border-border bg-surface p-5 depth sm:p-6">
          <dt className="mt-1 text-xs text-muted">{s.label}</dt>
          <dd className="pop font-display text-3xl font-semibold tracking-tight text-accent sm:text-4xl">{s.value}</dd>
        </TiltCard>
      ))}
    </dl>
  );
}

/* ---------- Now & next ---------- */

export function NowNextBody({ c }: C) {
  const groups = [
    { key: "now", label: "Now", hint: "What I'm doing at the moment", items: c.plans.filter((x) => x.status === "now") },
    { key: "next", label: "Next", hint: "What I'm planning for the future", items: c.plans.filter((x) => x.status === "next") },
  ].filter((g) => g.items.length > 0);
  return (
    <div className={`grid gap-8 ${groups.length > 1 ? "md:grid-cols-2" : ""}`}>
      {groups.map((g) => (
        <div key={g.key}>
          <div className="flex items-center gap-3">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                g.key === "now" ? "bg-emerald-600 text-white" : "bg-accent-soft text-accent"
              }`}
            >
              {g.label}
            </span>
            <span className="text-sm text-muted">{g.hint}</span>
          </div>
          <ul className="mt-5 space-y-4">
            {g.items.map((x, i) => (
              <li key={i}>
                <TiltCard max={4} className="rounded-2xl border border-border bg-surface p-5 depth">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-accent">
                      {x.kind === "course" ? "Course" : "Work"}
                    </p>
                    {x.when && <p className="shrink-0 font-mono text-[11px] text-muted">{x.when}</p>}
                  </div>
                  <h3 className="mt-2 font-display text-lg leading-snug font-semibold tracking-tight">{x.title}</h3>
                  {x.org && <p className="text-sm text-accent">{x.org}</p>}
                  {x.detail && <p className="mt-2 text-sm leading-relaxed text-muted">{x.detail}</p>}
                </TiltCard>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/* ---------- Experience timeline ---------- */

export function ExperienceTimeline({ jobs }: { jobs: Job[] }) {
  return (
    <ol className="relative space-y-6 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-linear-to-b before:from-accent before:via-border before:to-transparent">
      {jobs.map((job, i) => (
        <li key={i} className="relative pl-10">
          <span className="absolute top-7 left-0 size-[15px] rounded-full border-[3px] border-background bg-accent shadow-[0_0_0_4px_var(--accent-soft)]" />
          <TiltCard max={3} className="rounded-2xl border border-border bg-surface p-6 depth">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
              <h3 className="font-display text-xl font-semibold tracking-tight">{job.title}</h3>
              <p className="shrink-0 self-start rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] text-accent">
                {job.period}
              </p>
            </div>
            <p className="mt-1 text-sm font-medium text-accent">
              {job.company}
              {job.location && <span className="font-normal text-muted"> · {job.location}</span>}
            </p>
            {job.points.length > 0 && (
              <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted sm:text-[15px]">
                {job.points.map((pt, j) => (
                  <li key={j} className="flex gap-3">
                    <span aria-hidden className="mt-2.5 h-px w-3 shrink-0 bg-accent/60" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            )}
          </TiltCard>
        </li>
      ))}
    </ol>
  );
}

/* ---------- Education ---------- */

export function DegreeCards({ degrees }: { degrees: SiteContent["degrees"] }) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {degrees.map((d, i) => (
        <TiltCard key={i} as="article" className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface p-6 depth">
          <span aria-hidden className="absolute -top-px left-6 h-1 w-12 rounded-b bg-accent" />
          <p className="font-mono text-xs text-muted">{d.period}</p>
          <h3 className="pop mt-3 font-display text-lg leading-snug font-semibold tracking-tight">{d.title}</h3>
          <p className="mt-auto pt-5 text-sm text-accent">{d.school}</p>
        </TiltCard>
      ))}
    </div>
  );
}

export function CertificationList({ items }: { items: SiteContent["certifications"] }) {
  return (
    <ul className="mt-4 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
      {items.map((cert, i) => (
        <li key={i} className="flex items-baseline justify-between gap-4 bg-surface px-5 py-4 text-sm">
          <span>
            <span className="font-medium">{cert.title}</span>
            {cert.org && <span className="block text-xs text-muted">{cert.org}</span>}
            {cert.file && <RequestCopy title={cert.title} />}
          </span>
          <span className="shrink-0 font-mono text-xs text-muted">{cert.year}</span>
        </li>
      ))}
    </ul>
  );
}

export function EducationBody({ c }: C) {
  return (
    <>
      {c.degrees.length > 0 && (
        <div className="mb-14">
          <DegreeCards degrees={c.degrees} />
        </div>
      )}
      {c.certifications.length > 0 && (
        <>
          <SideHeading>Diplomas &amp; certificates</SideHeading>
          <CertificationList items={c.certifications} />
        </>
      )}
      {c.educationNote && <p className="mt-4 text-sm text-muted">{c.educationNote}</p>}
    </>
  );
}

/* ---------- Skills ---------- */

export function SkillsGrid({ groups }: { groups: SiteContent["skillGroups"] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {groups.map((g, i) => (
        <TiltCard key={i} className="rounded-2xl border border-border bg-surface p-6 depth">
          <div className="pop flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-lg bg-accent font-mono text-xs text-background shadow-md">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="font-display text-lg font-semibold tracking-tight">{g.name}</h3>
          </div>
          <ul className="mt-5 flex flex-wrap gap-2">
            {g.skills.map((s, j) => (
              <li key={j} className="rounded-full border border-accent/20 bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
                {s}
              </li>
            ))}
          </ul>
        </TiltCard>
      ))}
    </div>
  );
}

/* ---------- Contact ---------- */

export function ContactPanel({ c, index, headingLevel = 2 }: C & { index?: string; headingLevel?: 1 | 2 }) {
  const p = c.profile;
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <div className="relative grid gap-10 overflow-hidden rounded-3xl bg-foreground px-6 py-12 text-background shadow-2xl sm:px-12 sm:py-16 lg:grid-cols-[1fr_1.2fr]">
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-accent opacity-30 blur-3xl" />
      <div className="relative">
        <p className="font-mono text-xs uppercase tracking-[0.2em] opacity-60">{index ? `${index} — ` : ""}Contact</p>
        <Heading className="mt-3 font-display text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
          {c.contact.heading}
        </Heading>
        <p className="mt-4 opacity-70">{c.contact.text}</p>
        <ul className="mt-8 space-y-2 text-sm">
          {p.email && (
            <li>
              <a href={`mailto:${p.email}`} className="break-all underline-offset-4 hover:underline">
                {p.email}
              </a>
            </li>
          )}
          {socialLinks(p).map((l) => (
            <li key={l.name}>
              <a href={l.href} target="_blank" rel="noopener noreferrer me" className="underline-offset-4 hover:underline">
                {l.name} ↗
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative">
        <ContactForm />
      </div>
    </div>
  );
}

/* ---------- Links to related pages (internal linking) ---------- */

export function RelatedPages({ items }: { items: { href: string; label: string; text: string }[] }) {
  return (
    <section aria-labelledby="related-heading" className="border-t border-border py-16">
      <Container>
        <h2 id="related-heading" className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
          Continue exploring
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((x) => (
            <li key={x.href}>
              <Link
                href={x.href}
                className="group block h-full rounded-2xl border border-border bg-surface p-5 depth transition hover:-translate-y-0.5"
              >
                <span className="font-display text-lg font-semibold tracking-tight group-hover:text-accent">
                  {x.label} <span aria-hidden>→</span>
                </span>
                <span className="mt-1 block text-sm text-muted">{x.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
