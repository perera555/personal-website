import Image from "next/image";
import Link from "next/link";
import { DesktopNav, MobileMenu } from "@/components/main-nav";
import type { SiteContent } from "@/lib/default-content";
import { displayName, professionalTitle } from "@/lib/identity";
import { contactPage, expertisePages, profilePages, resourcePages } from "@/lib/navigation";

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-5xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

/** The social profiles that have been filled in (in /admin → Contact & links). */
export function socialLinks(p: SiteContent["profile"]) {
  return [
    { name: "LinkedIn", href: p.linkedin },
    { name: "Facebook", href: p.facebook },
    { name: "Instagram", href: p.instagram },
    { name: "YouTube", href: p.youtube },
  ].filter((l) => l.href);
}

export function SocialLinks({ c, className = "" }: { c: SiteContent; className?: string }) {
  return (
    <>
      {socialLinks(c.profile).map((l) => (
        <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer me" className={className}>
          {l.name} ↗
        </a>
      ))}
    </>
  );
}

/** The round "DP" mark, or the profile photo once one is added in /admin. */
export function Monogram({ c, className = "size-8 text-sm" }: { c: SiteContent; className?: string }) {
  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden rounded-lg bg-linear-to-br from-accent to-accent/70 font-semibold text-background shadow-md ${className}`}
    >
      {c.profile.photo ? (
        <Image src={c.profile.photo} alt="" width={64} height={64} className="size-full object-cover" />
      ) : (
        c.profile.initials
      )}
    </span>
  );
}

export function SiteHeader({ c }: { c: SiteContent }) {
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/75 backdrop-blur-xl print:hidden">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-foreground focus:px-3 focus:py-2 focus:text-sm focus:text-background"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="group flex min-w-0 items-center gap-2.5 font-semibold tracking-tight" aria-label={`${displayName(c.profile)} — home`}>
          <Monogram c={c} className="size-8 text-sm transition-transform group-hover:-rotate-6" />
          <span className="leading-tight max-[380px]:hidden">
            <span className="block whitespace-nowrap">{displayName(c.profile)}</span>
            <span className="hidden text-[11px] font-normal whitespace-nowrap text-muted sm:block lg:hidden xl:block">
              {professionalTitle(c.profile)}
            </span>
          </span>
        </Link>

        <DesktopNav />

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/projects"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-accent/30 bg-accent-soft px-3 py-1.5 text-sm font-medium text-accent shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:px-4 sm:py-2"
          >
            <span aria-hidden className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            App updates
          </Link>
          <Link
            href="/contact"
            className="hidden shrink-0 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background shadow-sm transition hover:-translate-y-0.5 hover:shadow-md lg:inline-block"
          >
            Get in touch
          </Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

function FooterColumn({ title, items }: { title: string; items: { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-sm">
        {items.map((x) => (
          <li key={x.href}>
            <Link href={x.href} className="text-muted transition-colors hover:text-foreground">
              {x.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter({ c }: { c: SiteContent }) {
  const p = c.profile;
  return (
    <footer className="relative mt-auto overflow-hidden border-t border-border bg-surface/60 print:hidden">
      <div aria-hidden className="glow -bottom-40 left-1/4 size-[26rem] opacity-25" />
      <Container className="relative grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="flex items-center gap-3 font-semibold tracking-tight">
            <Monogram c={c} className="size-10 text-base" />
            <span>
              <span className="block font-display text-lg">{displayName(p)}</span>
              <span className="block text-xs font-normal text-muted">{professionalTitle(p)}</span>
            </span>
          </Link>
          {p.tagline && <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">{p.tagline}</p>}
          <ul className="mt-5 flex flex-wrap gap-2 text-sm">
            {socialLinks(p).map((l) => (
              <li key={l.name}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer me"
                  className="inline-block rounded-full border border-border bg-surface px-3 py-1 text-muted transition hover:text-accent"
                >
                  {l.name} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
        <FooterColumn title="Profile" items={[...profilePages, contactPage]} />
        <FooterColumn title="Expertise" items={expertisePages} />
        <FooterColumn title="Work & writing" items={resourcePages} />
      </Container>
      <div className="relative border-t border-border">
        <Container className="flex flex-col gap-2 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {p.name}
            {p.company && <> · {p.company}</>}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {p.locations.length > 0 && <span>{p.locations.join(" · ")}</span>}
            {/* Login for you (the owner). Visitors can't do anything there without the password. */}
            <Link href="/admin" rel="nofollow" className="opacity-60 hover:text-foreground hover:opacity-100">
              🔒 Admin login
            </Link>
          </div>
        </Container>
      </div>
    </footer>
  );
}
