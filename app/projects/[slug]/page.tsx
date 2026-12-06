import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/page-header";
import { PriceBadge, ProjectCard } from "@/components/project-card";
import { BankDetails } from "@/components/bank-details";
import { BuyForm } from "@/components/buy-form";
import { ShareButtons } from "@/components/share-buttons";
import { Container, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getContent } from "@/lib/content";
import type { SiteContent } from "@/lib/default-content";
import { Markdown } from "@/lib/markdown";
import { getPublishedProject, getPublishedProjects, mainAction } from "@/lib/projects";
import { getSiteUrl, jsonLd } from "@/lib/site-url";

// Prerender existing items at build time; new ones are generated on first visit.
export async function generateStaticParams() {
  const all = await getPublishedProjects();
  // Cache Components needs at least one entry, even when there is nothing yet.
  return all.length ? all.map((p) => ({ slug: p.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const p = await getPublishedProject((await params).slug);
  if (!p) return { title: "Not found" };
  return {
    title: p.title,
    description: p.summary,
    keywords: p.tags,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: {
      title: p.title,
      description: p.summary,
      type: "website",
      url: `/projects/${p.slug}`,
      images: [p.cover || "/opengraph-image"],
    },
    twitter: { card: "summary_large_image", title: p.title, description: p.summary, images: [p.cover || "/opengraph-image"] },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const c = await getContent();
  return (
    <>
      <SiteHeader c={c} />
      <main id="main" className="relative flex-1 overflow-hidden">
        <div aria-hidden className="glow -top-48 left-1/4 size-[30rem] opacity-40" />
        <Suspense fallback={<Container className="py-24 text-center text-muted">Loading…</Container>}>
          <Detail params={params} author={c.profile.name} bank={c.bank} />
        </Suspense>
      </main>
      <SiteFooter c={c} />
    </>
  );
}

const outline =
  "rounded-full border border-border bg-surface px-5 py-3 text-sm font-medium shadow-sm transition hover:-translate-y-0.5 hover:shadow-md";

async function Detail({
  params,
  author,
  bank,
}: Pick<PageProps<"/projects/[slug]">, "params"> & { author: string; bank: SiteContent["bank"] }) {
  const { slug } = await params;
  const p = await getPublishedProject(slug);
  if (!p) notFound();

  const url = getSiteUrl();
  const action = mainAction(p);
  const schema =
    p.kind === "app"
      ? {
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: p.title,
          description: p.summary,
          url: `${url}/projects/${p.slug}`,
          applicationCategory: "Application",
          author: { "@type": "Person", "@id": `${url}/#person`, name: author },
          ...(p.pricing === "free" ? { offers: { "@type": "Offer", price: "0" } } : {}),
        }
      : {
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: p.title,
          description: p.summary,
          url: `${url}/projects/${p.slug}`,
          author: { "@type": "Person", "@id": `${url}/#person`, name: author },
        };

  return (
    <article className="relative">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <Container className="max-w-3xl py-14 sm:py-20">
        <Breadcrumbs
          items={[
            { name: "Projects & Portfolio", href: "/projects" },
            { name: p.title, href: `/projects/${p.slug}` },
          ]}
        />

        <header className="rise mt-8">
          <div className="flex flex-wrap items-center gap-2">
            <PriceBadge p={p} className="border border-border" />
            {p.tags.map((t) => (
              <span key={t} className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">
                {t}
              </span>
            ))}
          </div>
          <h1 className="mt-4 font-display text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
            {p.title}
          </h1>
          {p.summary && <p className="mt-4 text-lg text-muted">{p.summary}</p>}

          <div className="mt-8 flex flex-wrap gap-3">
            {action && (
              <a
                href={action.href}
                {...(action.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="rounded-full bg-accent px-6 py-3 text-sm font-medium text-background shadow-lg shadow-accent/25 transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                {action.label}
              </a>
            )}
            {p.demoUrl && action?.href !== p.demoUrl && (
              <a href={p.demoUrl} target="_blank" rel="noopener noreferrer" className={outline}>
                {p.kind === "app" ? "Try it / Store page ↗" : "View live ↗"}
              </a>
            )}
            {p.codeUrl && (
              <a href={p.codeUrl} target="_blank" rel="noopener noreferrer" className={outline}>
                Source code ↗
              </a>
            )}
          </div>
          {p.kind === "app" && p.pricing === "paid" && (
            <p className="mt-3 text-xs text-muted">
              {p.getUrl
                ? "Payment is handled safely by a trusted payment website. You get the download after paying."
                : "Pay by bank transfer, then tell me — I'll check and email you the download link."}
            </p>
          )}
        </header>

        {p.kind === "app" && p.pricing === "paid" && !p.getUrl && (
          <section id="buy" className="mt-10 scroll-mt-24 rounded-2xl border-2 border-accent/40 bg-surface p-6 depth sm:p-8">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">How to buy</p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
              {p.title}
              {p.price && <span className="text-accent"> — {p.price}</span>}
            </h2>
            <ol className="mt-6 space-y-6">
              <li>
                <p className="font-semibold">1. Pay by bank transfer{p.price ? ` (${p.price})` : ""}</p>
                <BankDetails bank={bank} app={{ title: p.title, price: p.price }} />
                {p.payInfo && (
                  <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-muted">{p.payInfo}</p>
                )}
              </li>
              <li>
                <p className="font-semibold">2. Send your receipt on WhatsApp, and fill in this form</p>
                <div className="mt-3">
                  <BuyForm id={p.id} />
                </div>
              </li>
              <li>
                <p className="font-semibold">3. Get your app</p>
                <p className="mt-1 text-sm text-muted">
                  I check that your payment arrived and email you a private download link.
                </p>
              </li>
            </ol>
          </section>
        )}

        {p.cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.cover} alt="" className="mt-10 aspect-video w-full rounded-2xl border border-border object-cover depth" />
        )}

        {p.body && (
          <div className="prose mt-10">
            <Markdown source={p.body} />
          </div>
        )}

        <div className="mt-16 rounded-2xl border border-border bg-surface p-6 depth sm:p-8">
          <p className="font-display text-xl font-semibold">Share this {p.kind === "app" ? "app" : "project"}</p>
          <p className="mt-1 text-sm text-muted">
            Know someone who&apos;d like it? Send it their way — or{" "}
            <Link href="/contact" className="text-accent hover:underline">
              ask me a question
            </Link>
            .
          </p>
          <div className="mt-5">
            <ShareButtons title={p.title} />
          </div>
        </div>
      </Container>

      <More currentId={p.id} />
    </article>
  );
}

async function More({ currentId }: { currentId: string }) {
  const others = (await getPublishedProjects()).filter((p) => p.id !== currentId).slice(0, 3);
  if (others.length === 0) return null;
  return (
    <section className="border-t border-border py-16">
      <Container>
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">More apps &amp; projects</h2>
          <Link href="/projects" className="text-sm font-medium text-accent hover:underline">
            See all →
          </Link>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {others.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      </Container>
    </section>
  );
}
