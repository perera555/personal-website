import type { Metadata } from "next";
import Link from "next/link";
import { Container, SiteFooter, SiteHeader } from "@/components/site-chrome";
import { getContent } from "@/lib/content";
import { allPages } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default async function NotFound() {
  const c = await getContent();
  return (
    <>
      <SiteHeader c={c} />
      <main id="main" className="relative flex-1 overflow-hidden">
        <div aria-hidden className="glow -top-40 left-1/4 size-[30rem] opacity-50" />
        <Container className="relative py-20 sm:py-28">
          <div className="rise max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Error 404</p>
            <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-7xl">Page not found</h1>
            <p className="mt-5 text-lg text-muted">
              The page you were looking for doesn&apos;t exist or has moved. Try one of these instead.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/"
                className="rounded-full bg-accent px-6 py-3 text-sm font-medium text-background shadow-lg shadow-accent/25 transition hover:-translate-y-0.5"
              >
                Back to home
              </Link>
              <Link
                href="/contact"
                className="rounded-full border border-border bg-surface px-6 py-3 text-sm font-medium transition hover:-translate-y-0.5"
              >
                Contact me
              </Link>
            </div>
          </div>
          <nav aria-label="Site pages" className="mt-16">
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {allPages.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="block rounded-2xl border border-border bg-surface p-4 depth transition hover:-translate-y-0.5">
                    <span className="font-medium">{p.label}</span>
                    <span className="block text-xs text-muted">{p.text}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </main>
      <SiteFooter c={c} />
    </>
  );
}
