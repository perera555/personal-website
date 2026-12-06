import Link from "next/link";
import { Container } from "@/components/site-chrome";
import { getSiteUrl, jsonLd } from "@/lib/site-url";

export type Crumb = { name: string; href: string };

/** Visible breadcrumb trail plus BreadcrumbList structured data for Google. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const base = getSiteUrl();
  const all: Crumb[] = [{ name: "Home", href: "/" }, ...items];
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${base}${c.href === "/" ? "" : c.href}`,
    })),
  };
  return (
    <nav aria-label="Breadcrumb" className="print:hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
        {all.map((c, i) => {
          const last = i === all.length - 1;
          return (
            <li key={c.href} className="flex items-center gap-1.5">
              {last ? (
                <span aria-current="page" className="text-foreground">
                  {c.name}
                </span>
              ) : (
                <>
                  <Link href={c.href} className="hover:text-accent">
                    {c.name}
                  </Link>
                  <span aria-hidden className="opacity-50">
                    /
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** The top of a dedicated page: breadcrumbs, eyebrow, the page's single H1 and an intro. */
export function PageHeader({
  crumbs,
  eyebrow,
  title,
  intro,
  children,
}: {
  crumbs: Crumb[];
  eyebrow: string;
  title: string;
  intro?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div aria-hidden className="glow -top-48 left-1/3 size-[30rem] opacity-50" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_70%)]"
      />
      <Container className="relative pt-10 pb-14 sm:pt-12 sm:pb-20">
        <Breadcrumbs items={crumbs} />
        <div className="rise mt-10 max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
          <h1 className="mt-3 font-display text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl">
            {title}
          </h1>
          {intro && <div className="mt-5 text-lg leading-relaxed text-muted">{intro}</div>}
        </div>
        {children}
      </Container>
    </section>
  );
}
