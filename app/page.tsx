import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container, SiteFooter, SiteHeader, socialLinks } from "@/components/site-chrome";
import { FeaturedPost, PostCard } from "@/components/post-card";
import {
  AboutBody,
  ContactPanel,
  DegreeCards,
  ExperienceTimeline,
  NowNextBody,
  pillLink,
  Section,
  Stats,
} from "@/components/sections";
import { getContent } from "@/lib/content";
import type { SiteContent } from "@/lib/default-content";
import { getPublishedPosts, type Post } from "@/lib/posts";
import { displayName, EXPERIENCE_YEARS, homeDescription, homeTitle, pageMetadata, professionalTitle } from "@/lib/identity";
import { expertisePages, profilePages } from "@/lib/navigation";
import { getSiteUrl, jsonLd, nameVariants } from "@/lib/site-url";
import { platformLabel, SocialEmbed } from "@/components/social-embed";
import { getLatestVideos, getSocialPosts, type SocialPost } from "@/lib/social";
import { ProjectCard } from "@/components/project-card";
import { getPublishedProjects, type Project } from "@/lib/projects";
import { TiltCard } from "@/components/tilt-card";

type C = { c: SiteContent };

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getContent();
  return pageMetadata({ profile, path: "/", absoluteTitle: true, title: homeTitle(profile), description: homeDescription(profile) });
}

export default async function Home() {
  const [c, posts, socialPosts, projects] = await Promise.all([
    getContent(),
    getPublishedPosts(),
    getSocialPosts(),
    getPublishedProjects(),
  ]);
  const videos = await getLatestVideos(c.profile.youtubeChannelId);
  // Newest YouTube videos (automatic) first, then posts added in /admin → Social
  const social: Pick<SocialPost, "platform" | "embedUrl" | "url">[] = [
    ...videos.map((v) => ({
      platform: "youtube" as const,
      embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`,
      url: `https://www.youtube.com/watch?v=${v.id}`,
    })),
    ...socialPosts,
  ].filter((p, i, all) => all.findIndex((x) => x.embedUrl === p.embedUrl) === i);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(personSchema(c))} />
      <SiteHeader c={c} />
      <main id="main" className="flex-1">
        <Hero c={c} />
        <About c={c} />
        <Explore />
        {c.experience.length > 0 && <Experience c={c} />}
        {c.plans.length > 0 && (
          <Section id="now" eyebrow="Now & Next" title="Current and future work & courses">
            <NowNextBody c={c} />
          </Section>
        )}
        {posts.length > 0 && <LatestPosts posts={posts} />}
        <ProjectSections items={projects} />
        {social.length > 0 && <Social c={c} items={social.slice(0, 6)} />}
        {c.degrees.length > 0 && <Education c={c} />}
        <section id="contact" className="py-16 sm:py-24">
          <Container>
            <ContactPanel c={c} />
          </Container>
        </section>
      </main>
      <SiteFooter c={c} />
    </>
  );
}

/* ---------- Google structured data: who this website is about ---------- */

function personSchema(c: SiteContent) {
  const url = getSiteUrl();
  const p = c.profile;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${url}/#person`,
        name: p.name,
        alternateName: nameVariants(p.name, p.shortName).slice(1),
        givenName: p.name.split(/\s+/)[0],
        familyName: p.name.split(/\s+/).slice(-1)[0],
        url,
        image: p.photo ? new URL(p.photo, url).toString() : `${url}/opengraph-image`,
        jobTitle: professionalTitle(p),
        worksFor: p.company ? { "@type": "Organization", name: p.company } : undefined,
        description: p.tagline,
        email: p.email ? `mailto:${p.email}` : undefined,
        // Links Google uses to connect your social profiles to your name
        sameAs: socialLinks(p).map((l) => l.href),
        homeLocation: p.locations.map((l) => ({ "@type": "Place", name: l })),
        alumniOf: [...new Set(c.degrees.map((d) => d.school))].map((name) => ({ "@type": "EducationalOrganization", name })),
        knowsLanguage: c.languages.map((l) => l.name),
        knowsAbout: [
          "IT Administration",
          "Banking Operations",
          "Data Management",
          "Technology and Digital Operations",
          "Business Management",
          "Business Leadership",
          ...c.skillGroups.flatMap((g) => g.skills),
        ].slice(0, 25),
      },
      {
        "@type": "WebSite",
        "@id": `${url}/#website`,
        url,
        name: `${displayName(p)} — ${professionalTitle(p)}`,
        alternateName: nameVariants(p.name, p.shortName),
        inLanguage: "en",
        publisher: { "@id": `${url}/#person` },
        author: { "@id": `${url}/#person` },
      },
      {
        "@type": "Blog",
        "@id": `${url}/blog#blog`,
        url: `${url}/blog`,
        name: `${displayName(p)} Blog`,
        author: { "@id": `${url}/#person` },
      },
    ],
  };
}

/* ---------- Hero with 3D cube ---------- */

function Hero({ c }: C) {
  const p = c.profile;
  const secondary =
    "rounded-full border border-border bg-surface/80 px-5 py-3 text-sm font-medium backdrop-blur transition hover:-translate-y-0.5 hover:border-foreground/30 hover:shadow-md";
  return (
    <section id="top" className="relative overflow-hidden">
      <div aria-hidden className="glow -top-40 -left-32 size-[32rem]" />
      <div aria-hidden className="glow top-20 -right-40 size-[28rem] opacity-50" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-50 [background-image:linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"
      />
      <Container className="relative pt-16 pb-20 sm:pt-24 sm:pb-24">
        <div className="grid items-center gap-16 md:grid-cols-[1.4fr_1fr]">
          <div className="rise">
            {(p.availability || p.locations.length > 0) && (
              <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/80 px-3 py-1 text-xs text-muted shadow-sm backdrop-blur">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                {[p.availability, p.locations.join(" / ")].filter(Boolean).join(" · ")}
              </p>
            )}
            <h1 className="mt-6 font-display text-5xl leading-[1.02] font-semibold tracking-tight text-balance sm:text-7xl">
              {displayName(p)}
            </h1>
            <p className="mt-5 text-lg font-medium text-accent sm:text-xl">{professionalTitle(p)}</p>
            {p.company && <p className="mt-1 text-sm text-muted">{p.company}</p>}
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{p.tagline}</p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/experience"
                className="rounded-full bg-accent px-6 py-3 text-sm font-medium text-background shadow-lg shadow-accent/25 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-accent/30"
              >
                View my experience →
              </Link>
              <Link href="/contact" className={secondary}>
                Contact me
              </Link>
              {p.linkedin && (
                <a href={p.linkedin} target="_blank" rel="noopener noreferrer me" className={secondary}>
                  LinkedIn ↗
                </a>
              )}
              <Link href="/cv" className={secondary}>
                My CV
              </Link>
            </div>
          </div>

          <Cube c={c} />
        </div>

        <Stats c={c} className="rise mt-20 [animation-delay:150ms]" />
      </Container>
    </section>
  );
}

function Cube({ c }: C) {
  const p = c.profile;
  const words = [...c.skillGroups.map((g) => g.name), "IT", "Data", "Ops", "Web"].slice(0, 4);
  return (
    <div aria-hidden className="scene float relative mx-auto grid size-72 place-items-center sm:size-80">
      <div className="orbit" />
      <div className="cube">
        <div className="cube-face">
          {p.photo ? (
            <Image src={p.photo} alt="" width={288} height={288} priority className="size-full object-cover" />
          ) : (
            <span className="font-display text-6xl font-semibold text-accent">{p.initials}</span>
          )}
        </div>
        {words.map((w, i) => (
          <div key={i} className="cube-face">
            <span className="px-3 text-center font-display text-lg leading-tight font-semibold text-accent">{w}</span>
          </div>
        ))}
        <div className="cube-face">
          <span className="px-3 text-center font-mono text-xs text-muted">{professionalTitle(p)}</span>
        </div>
      </div>
      <div className="absolute -bottom-6 h-6 w-40 rounded-[100%] bg-foreground/15 blur-xl" />
    </div>
  );
}

/* ---------- Summary sections (each links to its full page) ---------- */

function About({ c }: C) {
  return (
    <Section
      id="about"
      index="01"
      eyebrow="About"
      title={c.about.heading}
      action={
        <Link href="/about" className={pillLink}>
          More about me →
        </Link>
      }
    >
      <AboutBody c={c} limit={2} />
    </Section>
  );
}

function Explore() {
  const pages = [...profilePages, ...expertisePages].filter((p) => p.href !== "/about");
  return (
    <Section id="skills" index="02" eyebrow="Profile & expertise" title={`${EXPERIENCE_YEARS} years in IT, banking and business`}>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pages.map((x, i) => (
          <li key={x.href}>
            <Link href={x.href} className="group block h-full">
              <TiltCard max={6} className="h-full rounded-2xl border border-border bg-surface p-6 depth">
                <span className="pop grid size-9 place-items-center rounded-lg bg-accent font-mono text-xs text-background shadow-md">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold tracking-tight group-hover:text-accent">
                  {x.label} <span aria-hidden>→</span>
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{x.text}</p>
              </TiltCard>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Experience({ c }: C) {
  return (
    <Section
      id="experience"
      index="03"
      eyebrow="Experience"
      title="Where I've worked"
      action={
        <Link href="/experience" className={pillLink}>
          Full career ({c.experience.length}) →
        </Link>
      }
    >
      <ExperienceTimeline jobs={c.experience.slice(0, 3)} />
    </Section>
  );
}

function Education({ c }: C) {
  return (
    <Section
      id="education"
      index="04"
      eyebrow="Education"
      title="Qualifications"
      action={
        <Link href="/education" className={pillLink}>
          All qualifications ({c.degrees.length + c.certifications.length}) →
        </Link>
      }
    >
      <DegreeCards degrees={c.degrees} />
    </Section>
  );
}

function LatestPosts({ posts }: { posts: Post[] }) {
  const [featured, ...rest] = posts;
  return (
    <Section
      id="blog"
      eyebrow="Latest articles"
      title="From the blog"
      action={
        <Link href="/blog" className={pillLink}>
          All posts ({posts.length}) →
        </Link>
      }
    >
      <FeaturedPost post={featured} />
      {rest.length > 0 && (
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {rest.slice(0, 3).map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      )}
    </Section>
  );
}

function ProjectSections({ items }: { items: Project[] }) {
  const free = items.filter((p) => p.kind === "app" && p.pricing === "free");
  const paid = items.filter((p) => p.kind === "app" && p.pricing === "paid");
  const projects = items.filter((p) => p.kind === "project");
  return (
    <>
      {free.length > 0 && <Projects id="free-apps" eyebrow="Free apps" title="Free apps — download and use" items={free} anchor="#free" />}
      {paid.length > 0 && <Projects id="buy-apps" eyebrow="Apps to buy" title="Apps you can buy" items={paid} anchor="#buy" />}
      {projects.length > 0 && <Projects id="projects" eyebrow="Projects" title="Projects I've built" items={projects} anchor="#projects" />}
    </>
  );
}

function Projects({ id, eyebrow, title, items, anchor }: { id: string; eyebrow: string; title: string; items: Project[]; anchor: string }) {
  return (
    <Section
      id={id}
      eyebrow={eyebrow}
      title={title}
      action={
        <Link href={`/projects${anchor}`} className={pillLink}>
          See all ({items.length}) →
        </Link>
      }
    >
      <div className="grid gap-5 md:grid-cols-3">
        {items.slice(0, 3).map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
    </Section>
  );
}

function Social({ c, items }: C & { items: Pick<SocialPost, "platform" | "embedUrl" | "url">[] }) {
  const links = socialLinks(c.profile).filter((l) => l.name !== "LinkedIn" || items.some((i) => i.platform === "linkedin"));
  return (
    <Section
      id="social"
      eyebrow="Social"
      title="Latest on social media"
      action={
        links.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {links.map((l) => (
              <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer me" className={pillLink}>
                Follow on {l.name} ↗
              </a>
            ))}
          </div>
        )
      }
    >
      <div className="columns-1 gap-5 md:columns-2 lg:columns-3">
        {items.map((p) => (
          <div key={p.embedUrl} className="mb-5 break-inside-avoid rounded-2xl border border-border bg-surface p-2 depth">
            <SocialEmbed post={p} />
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block px-2 pt-2 pb-1 text-xs font-medium text-muted hover:text-accent"
            >
              View on {platformLabel[p.platform]} ↗
            </a>
          </div>
        ))}
      </div>
    </Section>
  );
}
