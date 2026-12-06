import type { Metadata } from "next";
import Link from "next/link";
import { BankDetails } from "@/components/bank-details";
import { ProjectCard } from "@/components/project-card";
import { Container, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getContent } from "@/lib/content";
import { getPublishedProjects, type Project } from "@/lib/projects";
import { Breadcrumbs } from "@/components/page-header";
import { displayName, pageMetadata, professionalTitle } from "@/lib/identity";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  return pageMetadata({
    profile,
    path: "/projects",
    title: "Projects & Portfolio",
    description: `Projects, apps and portfolio work by ${displayName(profile)} (${profile.name}), ${professionalTitle(profile)}.`,
  });
}

export default async function ProjectsPage() {
  const [c, all] = await Promise.all([getContent(), getPublishedProjects()]);
  const apps = all.filter((p) => p.kind === "app");
  const freeApps = apps.filter((p) => p.pricing === "free");
  const paidApps = apps.filter((p) => p.pricing === "paid");
  const projects = all.filter((p) => p.kind === "project");
  return (
    <>
      <SiteHeader c={c} />
      <main id="main" className="relative flex-1 overflow-hidden">
        <div aria-hidden className="glow -top-48 left-1/3 size-[30rem] opacity-50" />
        <Container className="relative pt-10 pb-16 sm:pb-24">
          <Breadcrumbs items={[{ name: "Projects & Portfolio", href: "/projects" }]} />
          <div className="rise mt-10 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
              {apps.length} {apps.length === 1 ? "app" : "apps"} · {projects.length}{" "}
              {projects.length === 1 ? "project" : "projects"}
            </p>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-6xl">Apps &amp; Projects</h1>
            <p className="mt-4 text-lg text-muted">
              Download my free apps, buy my paid apps, and see the projects I&apos;ve built.
            </p>
          </div>

          {all.length === 0 && (
            <p className="mt-16 rounded-2xl border border-dashed border-border p-10 text-center text-muted">
              Nothing here yet — check back soon.
            </p>
          )}
          {(freeApps.length > 0 || paidApps.length > 0) && (
            <nav className="mt-8 flex flex-wrap gap-2 text-sm">
              {freeApps.length > 0 && <Jump href="#free">Free apps ({freeApps.length})</Jump>}
              {paidApps.length > 0 && <Jump href="#buy">Apps to buy ({paidApps.length})</Jump>}
              {projects.length > 0 && <Jump href="#projects">Projects ({projects.length})</Jump>}
            </nav>
          )}
          {freeApps.length > 0 && (
            <Group id="free" title="Free apps" hint="Download and use them for free." items={freeApps} />
          )}
          {paidApps.length > 0 && (
            <Group
              id="buy"
              title="Apps to buy"
              hint="Pay safely online, then download. Questions before buying? Send me a message."
              items={paidApps}
            >
              <div className="mt-8 rounded-2xl border-2 border-accent/40 bg-surface p-6 depth sm:p-8">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">How to pay</p>
                <h3 className="mt-2 font-display text-xl font-semibold tracking-tight">Bank transfer</h3>
                <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-muted">
                  <li>Choose an app above and send its price to this account.</li>
                  <li>Send me your payment receipt on WhatsApp (button below), and fill in the “I have paid” form on the app&apos;s page.</li>
                  <li>I check your payment and email you the download link.</li>
                </ol>
                <BankDetails bank={c.bank} />
              </div>
            </Group>
          )}
          {projects.length > 0 && (
            <Group id="projects" title="Projects" hint="Things I've built and want to share." items={projects} />
          )}

          <div className="mt-20 rounded-2xl border border-border bg-surface p-6 depth sm:p-8">
            <p className="font-display text-xl font-semibold">Need an app or website made for you?</p>
            <p className="mt-1 text-sm text-muted">
              Tell me what you need, or ask any question about my apps.{" "}
              <Link href="/contact" className="text-accent hover:underline">
                Send me a message
              </Link>
              .
            </p>
          </div>
        </Container>
      </main>
      <SiteFooter c={c} />
    </>
  );
}

function Jump({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="rounded-full border border-border bg-surface px-4 py-2 font-medium text-accent shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      {children}
    </a>
  );
}

function Group({
  id,
  title,
  hint,
  items,
  children,
}: {
  id: string;
  title: string;
  hint: string;
  items: Project[];
  children?: React.ReactNode;
}) {
  return (
    <section id={id} className="mt-14 scroll-mt-24">
      <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
      <p className="mt-1 text-sm text-muted">{hint}</p>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
      {children}
    </section>
  );
}
