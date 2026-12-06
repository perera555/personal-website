import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { pillLink, RelatedPages, Section } from "@/components/sections";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { TiltCard } from "@/components/tilt-card";
import { getContent } from "@/lib/content";
import { displayName, pageMetadata } from "@/lib/identity";
import { formatUpdateDate, getPublishedUpdates } from "@/lib/updates";

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  return pageMetadata({
    profile,
    path: "/updates",
    title: "App Updates",
    description: `The latest news and updates about apps built by ${displayName(profile)}.`,
  });
}

export default async function UpdatesPage() {
  const [c, updates] = await Promise.all([getContent(), getPublishedUpdates()]);
  return (
    <>
      <SiteHeader c={c} />
      <main id="main" className="flex-1">
        <PageHeader
          crumbs={[{ name: "App Updates", href: "/updates" }]}
          eyebrow={`App updates · ${updates.length}`}
          title="What's new in my apps"
          intro={<p>New features, fixes and releases, newest first.</p>}
        />

        <Section
          eyebrow="Latest"
          title="Updates"
          action={
            <Link href="/projects" className={pillLink}>
              See all apps →
            </Link>
          }
        >
          {updates.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
              No updates yet — check back soon.
            </p>
          ) : (
            <ol className="relative space-y-6 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-linear-to-b before:from-accent before:via-border before:to-transparent">
              {updates.map((u) => (
                <li key={u.id} className="relative pl-10">
                  <span className="absolute top-7 left-0 size-[15px] rounded-full border-[3px] border-background bg-accent shadow-[0_0_0_4px_var(--accent-soft)]" />
                  <TiltCard max={3} as="article" className="rounded-2xl border border-border bg-surface p-6 depth">
                    <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted">
                      <time dateTime={u.date}>{formatUpdateDate(u.date)}</time>
                      {u.version && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-accent">{u.version}</span>}
                    </p>
                    <h3 className="mt-2 font-display text-xl font-semibold tracking-tight">{u.title}</h3>
                    {u.message && <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-muted sm:text-[15px]">{u.message}</p>}
                    {u.link && (
                      <p className="mt-4">
                        {u.link.startsWith("/") ? (
                          <Link href={u.link} className="text-sm font-medium text-accent hover:underline">
                            Open →
                          </Link>
                        ) : (
                          <a href={u.link} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-accent hover:underline">
                            Open ↗
                          </a>
                        )}
                      </p>
                    )}
                  </TiltCard>
                </li>
              ))}
            </ol>
          )}
        </Section>

        <RelatedPages
          items={[
            { href: "/projects", label: "Projects & Portfolio", text: "Apps and projects I've built." },
            { href: "/blog", label: "Blog & Articles", text: "Stories and lessons from IT and business." },
            { href: "/contact", label: "Contact", text: "Questions about an app? Send me a message." },
          ]}
        />
      </main>
      <SiteFooter c={c} />
    </>
  );
}
