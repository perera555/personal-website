import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { isAdmin, makeAccessLink } from "@/lib/auth";
import { getSiteUrl } from "@/lib/site-url";
import { getContent, getMessages, type Message } from "@/lib/content";
import { platformLabel, SocialEmbed } from "@/components/social-embed";
import { TiltCard } from "@/components/tilt-card";
import { getSocialPostsForAdmin, type SocialPost } from "@/lib/social";
import {
  decideRequest,
  deleteAppUpdate,
  deleteCv,
  deleteMessage,
  deleteSocialLink,
  logout,
  markMessageRead,
  toggleAppUpdate,
} from "../actions";
import { formatUpdateDate, getUpdatesForAdmin, type AppUpdate } from "@/lib/updates";
import { AddUpdateForm } from "./update-form";
import { cvReaderConfigured, getCvDraft, type CvDraft } from "@/lib/cv-reader";
import type { SiteContent } from "@/lib/default-content";
import { applyCvDraft, discardCvDraft } from "../actions";
import { RereadCvButton } from "./cv-form";
import { AddSocialForm } from "./social-form";
import { formatDate, getAllPostsForAdmin, type Post } from "@/lib/posts";
import { ContentEditor } from "./content-editor";
import { LoginForm } from "./login-form";
import { PostEditor } from "./post-editor";
import { ProjectEditor } from "./project-editor";
import { CvUploadForm } from "./cv-form";
import { getCvInfo, type CvInfo } from "@/lib/cv";
import { getAllProjectsForAdmin, priceLabel, type Project } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <div className="relative flex-1 overflow-hidden bg-background">
      {/* Glowing 3D background */}
      <div aria-hidden className="glow -top-40 -left-40 size-[34rem] opacity-60" />
      <div aria-hidden className="glow top-1/3 -right-48 size-[30rem] opacity-40" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40 [background-image:linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:linear-gradient(to_bottom,black,transparent_60%)]"
      />
      <Suspense fallback={<p className="relative p-10 text-center text-sm text-muted">Loading…</p>}>
        <AdminGate searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function AdminGate({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  if (!(await isAdmin())) return <LoginForm />;

  const { tab, post: postId, project: projectId, created } = await searchParams;
  const [content, messages, posts, social, projects, cv, updates, cvDraft] = await Promise.all([
    getContent(),
    getMessages(),
    getAllPostsForAdmin(),
    getSocialPostsForAdmin(),
    getAllProjectsForAdmin(),
    getCvInfo(),
    getUpdatesForAdmin(),
    getCvDraft(),
  ]);
  const unread = messages.filter((m) => !m.read).length;
  const active =
    tab === "messages"
      ? "messages"
      : tab === "blog"
        ? "blog"
        : tab === "social"
          ? "social"
          : tab === "projects"
            ? "projects"
            : tab === "cv"
              ? "cv"
              : tab === "updates"
                ? "updates"
                : "content";

  let body: React.ReactNode;
  if (active === "content") body = <ContentEditor initial={content} />;
  else if (active === "updates") body = <UpdatesAdmin updates={updates} today={new Date().toISOString().slice(0, 10)} />;
  else if (active === "messages") body = <Messages messages={messages} />;
  else if (active === "cv") body = <CvAdmin cv={cv} draft={cvDraft} content={content} canRead={cvReaderConfigured()} />;
  else if (active === "social") body = <SocialAdmin posts={social} hasYouTube={!!content.profile.youtubeChannelId} />;
  else if (active === "projects") {
    if (typeof projectId === "string") {
      const project = projectId === "new" ? null : (projects.find((p) => p.id === projectId) ?? null);
      body =
        projectId !== "new" && !project ? (
          <p className="text-muted">That item no longer exists.</p>
        ) : (
          <ProjectEditor
            key={projectId}
            project={project}
            today={new Date().toISOString().slice(0, 10)}
            justCreated={created === "1"}
          />
        );
    } else body = <ProjectList projects={projects} />;
  } else if (typeof postId === "string") {
    const post = postId === "new" ? null : (posts.find((p) => p.id === postId) ?? null);
    body =
      postId !== "new" && !post ? (
        <p className="text-muted">That post no longer exists.</p>
      ) : (
        <PostEditor
          key={postId}
          post={post}
          today={new Date().toISOString().slice(0, 10)}
          justCreated={created === "1"}
        />
      );
  } else body = <PostList posts={posts} />;

  const tabClass = (on: boolean) =>
    `whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
      on
        ? "bg-linear-to-br from-accent to-accent/75 text-background shadow-md shadow-accent/30"
        : "text-muted hover:bg-surface hover:text-foreground"
    }`;

  const published = posts.filter((p) => p.published).length;
  const tiles = [
    { label: "Published posts", value: published, href: "/admin?tab=blog", icon: "✎" },
    { label: "Apps & projects", value: projects.length, href: "/admin?tab=projects", icon: "◆" },
    { label: "Unread messages", value: unread, href: "/admin?tab=messages", icon: "✉" },
    { label: "Social posts", value: social.length, href: "/admin?tab=social", icon: "◎" },
  ];

  return (
    <div className="relative">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-linear-to-br from-accent to-accent/60 text-sm font-semibold text-background shadow-lg shadow-accent/30">
              {content.profile.initials}
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold">Admin</span>
              <span className="block text-[11px] text-muted">{content.profile.shortName}</span>
            </span>
          </Link>
          <nav className="order-last flex w-full items-center gap-1 overflow-x-auto rounded-full border border-border bg-surface/70 p-1 shadow-sm sm:order-none sm:w-auto">
            <Link href="/admin" className={tabClass(active === "content")}>
              Content
            </Link>
            <Link href="/admin?tab=blog" className={tabClass(active === "blog")}>
              Blog
            </Link>
            <Link href="/admin?tab=projects" className={tabClass(active === "projects")}>
              Apps &amp; Projects
            </Link>
            <Link href="/admin?tab=cv" className={tabClass(active === "cv")}>
              CV
            </Link>
            <Link href="/admin?tab=updates" className={tabClass(active === "updates")}>
              Updates
            </Link>
            <Link href="/admin?tab=social" className={tabClass(active === "social")}>
              Social
            </Link>
            <Link href="/admin?tab=messages" className={tabClass(active === "messages")}>
              Messages
              {unread > 0 && (
                <span className="ml-1.5 rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] text-white">{unread}</span>
              )}
            </Link>
          </nav>
          <div className="flex items-center gap-2 text-sm">
            <a
              href="/"
              target="_blank"
              className="rounded-full border border-border bg-surface px-3 py-1.5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              View site ↗
            </a>
            <form action={logout}>
              <button className="rounded-full px-3 py-1.5 text-muted transition hover:bg-surface hover:text-foreground">
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* 3D dashboard tiles */}
        <div className="rise mb-10 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {tiles.map((t) => (
            <TiltCard key={t.label} max={12} className="rounded-2xl border border-border bg-surface/90 backdrop-blur depth">
              <Link href={t.href} className="block p-4 sm:p-5">
                <span className="pop flex items-center justify-between">
                  <span className="font-display text-3xl font-semibold tracking-tight text-accent sm:text-4xl">
                    {t.value}
                  </span>
                  <span className="grid size-9 place-items-center rounded-xl bg-accent-soft text-lg text-accent shadow-inner">
                    {t.icon}
                  </span>
                </span>
                <span className="mt-1 block text-xs text-muted">{t.label}</span>
              </Link>
            </TiltCard>
          ))}
        </div>
        <div className="mx-auto max-w-4xl">{body}</div>
      </main>
    </div>
  );
}

function UpdatesAdmin({ updates, today }: { updates: AppUpdate[]; today: string }) {
  const live = updates.filter((u) => u.published).length;
  const small =
    "rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium shadow-sm transition hover:-translate-y-0.5 hover:shadow-md";
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">App updates</h1>
          <p className="mt-1 text-sm text-muted">
            News about your apps for visitors. Published updates appear on the{" "}
            <a href="/updates" target="_blank" className="text-accent hover:underline">
              Updates page ↗
            </a>
            , and the “App updates” button shows at the top of the website while at least one is published.
          </p>
        </div>
        <p className="text-sm text-muted">
          {live} published · {updates.length - live} hidden
        </p>
      </div>

      <AddUpdateForm today={today} />

      {updates.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted">
          No updates yet. The “App updates” button stays hidden until you publish one.
        </p>
      ) : (
        <ul className="space-y-3">
          {updates.map((u) => (
            <li key={u.id} className="rounded-2xl border border-border bg-surface/90 p-5 backdrop-blur depth">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        u.published ? "bg-emerald-600 text-white" : "bg-border text-muted"
                      }`}
                    >
                      {u.published ? "Published" : "Hidden"}
                    </span>
                    <span className="font-mono text-xs text-muted">
                      {formatUpdateDate(u.date)}
                      {u.version && ` · ${u.version}`}
                    </span>
                  </p>
                  <p className="mt-2 font-medium">{u.title}</p>
                  {u.message && <p className="mt-1 line-clamp-3 text-sm whitespace-pre-line text-muted">{u.message}</p>}
                  {u.link && <p className="mt-1 truncate text-xs text-accent">{u.link}</p>}
                </div>
                <div className="flex gap-2">
                  <form action={toggleAppUpdate}>
                    <input type="hidden" name="id" value={u.id} />
                    <input type="hidden" name="publish" value={u.published ? "0" : "1"} />
                    <button className={small}>{u.published ? "Hide" : "Publish"}</button>
                  </form>
                  <form action={deleteAppUpdate}>
                    <input type="hidden" name="id" value={u.id} />
                    <button className={`${small} text-red-600`}>Delete</button>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SocialAdmin({ posts, hasYouTube }: { posts: SocialPost[]; hasYouTube: boolean }) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Social media posts</h1>
        <p className="mt-1 text-sm text-muted">
          Paste the link of a Facebook, Instagram, LinkedIn or YouTube post. It appears in the “Social” section of your
          homepage.
        </p>
      </div>

      <AddSocialForm />

      <details className="rounded-2xl border border-border bg-surface/90 backdrop-blur depth p-5 text-sm">
        <summary className="cursor-pointer font-medium">How do I copy a post link?</summary>
        <ul className="mt-3 space-y-2 text-muted">
          <li>
            <b className="text-foreground">Facebook:</b> on your post, click <b>Share → Copy link</b>. The post must be set
            to <b>Public</b> (globe icon), or it won&apos;t show.
          </li>
          <li>
            <b className="text-foreground">Instagram:</b> on your post, tap <b>⋯</b> (or the paper plane) → <b>Copy link</b>.
            Your account must be public.
          </li>
          <li>
            <b className="text-foreground">LinkedIn:</b> on your post, click <b>⋯ → Copy link to post</b>. Or use{" "}
            <b>⋯ → Embed this post</b> and paste the code.
          </li>
          <li>
            <b className="text-foreground">YouTube:</b> click <b>Share → Copy</b> under a video.
          </li>
        </ul>
      </details>

      <div
        className={`rounded-2xl border p-5 text-sm ${hasYouTube ? "border-emerald-500/40 bg-emerald-500/5" : "border-border bg-surface"}`}
      >
        <p className="font-medium">
          {hasYouTube ? "✓ YouTube is automatic" : "Make YouTube automatic"}
        </p>
        <p className="mt-1 text-muted">
          {hasYouTube
            ? "Your 3 newest YouTube videos appear on your homepage by themselves (checked every hour)."
            : "Add your YouTube channel ID in the Content tab → Contact & links. Then your newest videos appear on your homepage by themselves."}
        </p>
      </div>

      <div>
        <h2 className="font-semibold">On your website ({posts.length})</h2>
        {posts.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted">
            Nothing added yet.
          </p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {posts.map((p) => (
              <li key={p.id} className="rounded-2xl border border-border bg-surface/90 backdrop-blur depth p-3">
                <div className="mb-3 flex items-center justify-between gap-2 px-1 text-xs">
                  <span className="font-medium">
                    {platformLabel[p.platform]}
                    {p.note && <span className="font-normal text-muted"> · {p.note}</span>}
                  </span>
                  <form action={deleteSocialLink}>
                    <input type="hidden" name="id" value={p.id} />
                    <button className="rounded-md border border-border px-2 py-1 text-red-600 hover:bg-background">
                      Remove
                    </button>
                  </form>
                </div>
                <SocialEmbed post={p} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function CvAdmin({
  cv,
  draft,
  content,
  canRead,
}: {
  cv: CvInfo | null;
  draft: CvDraft | null;
  content: SiteContent;
  canRead: boolean;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Your CV</h1>
        <p className="mt-1 text-sm text-muted">
          Your CV page at /cv is made automatically from the Content tab (including Now &amp; Next). Upload your own PDF
          too, and visitors get a “Download CV (PDF)” button.
        </p>
      </div>

      <div
        className={`rounded-2xl border p-5 text-sm ${cv ? "border-emerald-500/40 bg-emerald-500/5" : "border-border bg-surface"}`}
      >
        {cv ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p>
              <span className="font-medium">✓ {cv.fileName}</span>{" "}
              <span className="text-muted">
                · {(cv.size / 1024).toFixed(0)} KB · uploaded {new Date(cv.uploadedAt).toLocaleDateString("en-AU")}
              </span>
            </p>
            <div className="flex gap-2">
              <a href="/cv/file" target="_blank" className="rounded-md border border-border px-3 py-1.5 hover:bg-background">
                Open PDF ↗
              </a>
              <form action={deleteCv}>
                <button className="rounded-md border border-border px-3 py-1.5 text-red-600 hover:bg-background">
                  Remove
                </button>
              </form>
            </div>
          </div>
        ) : (
          <p className="text-muted">No PDF uploaded yet. Visitors can still see your CV page and print it.</p>
        )}
      </div>

      <CvUploadForm hasCv={!!cv} canRead={canRead} />

      {cv && canRead && !draft && <RereadCvButton />}
      {!canRead && (
        <p className="rounded-2xl border border-amber-500/40 bg-amber-500/5 p-4 text-sm">
          To update your website details automatically from your CV, add <code>ANTHROPIC_API_KEY</code> in Vercel → Settings →
          Environment Variables (and in <code>.env.local</code> on your computer), then redeploy.
        </p>
      )}

      {draft && <CvDraftReview draft={draft} current={content} />}

      <a href="/cv" target="_blank" className="inline-block text-sm font-medium text-accent hover:underline">
        View your CV page ↗
      </a>
    </div>
  );
}

function CvDraftReview({ draft, current }: { draft: CvDraft; current: SiteContent }) {
  const d = draft.details;
  const rows: { label: string; now: number | string; next: number | string; kept: boolean }[] = [
    { label: "Jobs (experience)", now: current.experience.length, next: d.experience.length, kept: d.experience.length === 0 },
    { label: "Degrees", now: current.degrees.length, next: d.degrees.length, kept: d.degrees.length === 0 },
    { label: "Diplomas & certificates", now: current.certifications.length, next: d.certifications.length, kept: d.certifications.length === 0 },
    { label: "Skill groups", now: current.skillGroups.length, next: d.skillGroups.length, kept: d.skillGroups.length === 0 },
    { label: "Languages", now: current.languages.length, next: d.languages.length, kept: d.languages.length === 0 },
    { label: "About paragraphs", now: current.about.paragraphs.length, next: d.aboutParagraphs.length, kept: d.aboutParagraphs.length === 0 },
  ];
  const btn = "rounded-xl px-5 py-2 text-sm font-medium transition hover:-translate-y-0.5";
  return (
    <section className="space-y-5 rounded-2xl border-2 border-accent/40 bg-surface/90 p-5 backdrop-blur depth sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight">Details read from your CV</h2>
          <p className="mt-1 text-sm text-muted">
            From {draft.fileName} · {new Date(draft.createdAt).toLocaleString("en-AU")}. Not on the website yet — check, then apply.
            Your name, email, links, photo and bank details are never changed.
          </p>
        </div>
        <div className="flex gap-2">
          <form action={applyCvDraft}>
            <button className={`${btn} bg-linear-to-br from-accent to-accent/75 text-background shadow-lg shadow-accent/25`}>
              Apply to website
            </button>
          </form>
          <form action={discardCvDraft}>
            <button className={`${btn} border border-border`}>Discard</button>
          </form>
        </div>
      </div>

      <table className="w-full text-left text-sm">
        <thead className="text-xs text-muted">
          <tr>
            <th className="py-1 font-medium">Section</th>
            <th className="py-1 font-medium">Now</th>
            <th className="py-1 font-medium">From CV</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className="border-t border-border">
              <td className="py-1.5">{r.label}</td>
              <td className="py-1.5 text-muted">{r.now}</td>
              <td className="py-1.5">{r.kept ? <span className="text-muted">not in CV — kept</span> : r.next}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {d.tagline && (
        <div>
          <SideTitle>Summary</SideTitle>
          <p className="mt-1 text-sm">{d.tagline}</p>
        </div>
      )}
      {d.aboutParagraphs.length > 0 && (
        <div>
          <SideTitle>About me</SideTitle>
          <div className="mt-1 space-y-2 text-sm text-muted">
            {d.aboutParagraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
      )}
      {d.experience.length > 0 && (
        <div>
          <SideTitle>Experience</SideTitle>
          <ul className="mt-2 space-y-3 text-sm">
            {d.experience.map((j, i) => (
              <li key={i}>
                <p className="font-medium">
                  {j.title} <span className="font-normal text-muted">· {j.company}{j.location && `, ${j.location}`} · {j.period}</span>
                </p>
                <ul className="mt-1 list-disc pl-5 text-muted">
                  {j.points.map((p, k) => (
                    <li key={k}>{p}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      )}
      {(d.degrees.length > 0 || d.certifications.length > 0) && (
        <div>
          <SideTitle>Education</SideTitle>
          <ul className="mt-2 space-y-1 text-sm">
            {d.degrees.map((x, i) => (
              <li key={`d${i}`}>
                <span className="font-medium">{x.title}</span> <span className="text-muted">· {x.school} · {x.period}</span>
              </li>
            ))}
            {d.certifications.map((x, i) => (
              <li key={`c${i}`} className="text-muted">
                {x.title}
                {x.org && ` — ${x.org}`}
                {x.year && ` (${x.year})`}
              </li>
            ))}
          </ul>
          {d.educationNote && <p className="mt-1 text-xs text-muted">{d.educationNote}</p>}
        </div>
      )}
      {d.skillGroups.length > 0 && (
        <div>
          <SideTitle>Skills</SideTitle>
          <ul className="mt-2 space-y-1 text-sm">
            {d.skillGroups.map((g, i) => (
              <li key={i}>
                <span className="font-medium">{g.name}:</span> <span className="text-muted">{g.skills.join(", ")}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {d.languages.length > 0 && (
        <p className="text-sm">
          <span className="font-medium">Languages:</span>{" "}
          <span className="text-muted">{d.languages.map((l) => `${l.name} (${l.level})`).join(", ")}</span>
        </p>
      )}
      <p className="text-xs text-muted">After applying you can still fine-tune anything in the Content tab.</p>
    </section>
  );
}

function SideTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="font-mono text-[11px] uppercase tracking-[0.15em] text-accent">{children}</h3>;
}

function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Apps &amp; projects</h1>
          <p className="mt-1 text-sm text-muted">
            Share free or paid apps and your projects. Published ones appear on your homepage and at /projects.
          </p>
        </div>
        <Link
          href="/admin?tab=projects&project=new"
          className="shrink-0 rounded-xl bg-linear-to-br from-accent to-accent/75 px-4 py-2 text-sm font-medium text-background shadow-lg shadow-accent/25 transition hover:-translate-y-0.5 hover:shadow-xl"
        >
          + Add new
        </Link>
      </div>
      <details className="mt-6 rounded-2xl border border-border bg-surface/90 p-5 text-sm backdrop-blur depth">
        <summary className="cursor-pointer font-medium">📖 How do I add an app I made?</summary>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-muted">
          <li>
            Click <b className="text-foreground">+ Add new</b> and choose <b className="text-foreground">An app</b>.
          </li>
          <li>Type the app name and a one-line summary.</li>
          <li>
            Choose <b className="text-foreground">Free</b> or <b className="text-foreground">Paid</b>.
          </li>
          <li>
            <b className="text-foreground">Web app</b> (opens in the browser, like a Vercel link): put its link in{" "}
            <b className="text-foreground">Store page / live demo</b>. Leave Download link empty.
            <br />
            <b className="text-foreground">App to download</b> (Windows/Android file): put the file on Google Drive (Share →
            Anyone with the link), then paste the link in <b className="text-foreground">Download link</b>.
            <br />
            <b className="text-foreground">Paid app</b>: type the price, leave Buy link empty, and paste the download link
            in <b className="text-foreground">🔒 Private download link</b>.
          </li>
          <li>Optional: GitHub link, a description, tags and a screenshot.</li>
          <li>
            Tick <b className="text-foreground">Published</b> and press <b className="text-foreground">Create</b>. It
            appears on your website right away.
          </li>
        </ol>
      </details>
      {projects.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted">
          Nothing yet. Click “Add new” to add your first app or project.
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface/90 backdrop-blur depth">
          {projects.map((p) => (
            <li key={p.id}>
              <Link
                href={`/admin?tab=projects&project=${p.id}`}
                className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-background"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{p.title || "(untitled)"}</span>
                  <span className="font-mono text-xs text-muted">
                    {p.kind === "app" ? "App" : "Project"} · {priceLabel(p)} · /projects/{p.slug}
                  </span>
                </span>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    p.published ? "bg-emerald-500/15 text-emerald-600" : "bg-border text-muted"
                  }`}
                >
                  {p.published ? "Published" : "Draft"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PostList({ posts }: { posts: Post[] }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Blog posts</h1>
          <p className="mt-1 text-sm text-muted">Published posts appear on your homepage and at /blog.</p>
        </div>
        <Link href="/admin?tab=blog&post=new" className="rounded-xl bg-linear-to-br from-accent to-accent/75 shadow-lg shadow-accent/25 transition hover:-translate-y-0.5 hover:shadow-xl px-4 py-2 text-sm font-medium text-background">
          + New post
        </Link>
      </div>
      {posts.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted">
          No posts yet. Click “New post” to write your first one.
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface/90 backdrop-blur depth">
          {posts.map((p) => (
            <li key={p.id}>
              <Link
                href={`/admin?tab=blog&post=${p.id}`}
                className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-background"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{p.title || "(untitled)"}</span>
                  <span className="font-mono text-xs text-muted">
                    {formatDate(p.publishedAt)} · /blog/{p.slug}
                  </span>
                </span>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    p.published ? "bg-emerald-500/15 text-emerald-600" : "bg-border text-muted"
                  }`}
                >
                  {p.published ? "Published" : "Draft"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** A visitor asked for a copy of a certificate: approve or decline it. */
function CertificateRequest({ m }: { m: Message }) {
  const r = m.request!;
  const status = r.status ?? "pending";
  const isApp = r.kind === "app";
  // Uploaded files get a private 7-day link; other links (e.g. Google Drive) are sent as they are.
  const uploaded = r.file.startsWith("/files/");
  const link = status !== "approved" || !r.file ? null : uploaded ? makeAccessLink(r.file, Date.now()) : r.file;
  const fullLink = link ? (uploaded ? `${getSiteUrl()}${link}` : link) : "";
  const subject = isApp ? `Your app: ${r.title}` : `Certificate: ${r.title}`;
  const text = isApp
    ? `Hello ${m.name},\n\nThank you for buying "${r.title}"! I have received your payment.\n\nDownload your app here:\n\n${fullLink}\n\nIf you need any help, just reply to this email.\n\nBest regards`
    : `Hello ${m.name},\n\nThank you for your request. You can view and download my certificate "${r.title}" here:\n\n${fullLink}\n\n${uploaded ? "This link works for 7 days.\n\n" : ""}Best regards`;
  const email = `mailto:${m.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  const badge =
    status === "approved"
      ? "bg-emerald-500/15 text-emerald-600"
      : status === "declined"
        ? "bg-red-500/10 text-red-600"
        : "bg-amber-400/20 text-amber-700";

  return (
    <div className="mt-4 rounded-xl border border-border bg-background/60 p-4 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{isApp ? "💳 App order — check your bank first" : "🔒 Certificate request"}</span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${badge}`}>{status}</span>
        {r.file && (
          <a href={r.file} target="_blank" className="text-xs text-accent hover:underline">
            {isApp ? "Download link ↗" : "See the certificate ↗"}
          </a>
        )}
      </div>

      {status === "pending" && (
        <div className="mt-3 flex flex-wrap gap-2">
          <form action={decideRequest}>
            <input type="hidden" name="id" value={m.id} />
            <input type="hidden" name="decision" value="approve" />
            <button className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white">✓ Approve</button>
          </form>
          <form action={decideRequest}>
            <input type="hidden" name="id" value={m.id} />
            <input type="hidden" name="decision" value="decline" />
            <button className="rounded-md border border-border px-3 py-1.5 text-xs text-red-600 hover:bg-background">
              ✕ Decline
            </button>
          </form>
        </div>
      )}

      {status === "approved" &&
        (fullLink ? (
          <div className="mt-3 space-y-2">
            <a href={email} className="inline-block rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-background">
              ✉ Email the {isApp ? "download" : "certificate"} link to {m.name}
            </a>
            <p className="text-xs text-muted">
              Or copy this link and send it any way you like{uploaded ? " (works for 7 days)" : ""}:
            </p>
            <input readOnly value={fullLink} className="w-full rounded-md border border-border bg-surface px-2 py-1 font-mono text-[11px]" />
          </div>
        ) : (
          <p className="mt-3 text-xs text-red-600">
            {r.file
              ? "Can't make a link: ADMIN_PASSWORD is not set."
              : "This app has no private download link. Add one in Apps & Projects, then email it to them."}
          </p>
        ))}

      {status === "declined" && (
        <form action={decideRequest} className="mt-3">
          <input type="hidden" name="id" value={m.id} />
          <input type="hidden" name="decision" value="approve" />
          <button className="text-xs text-accent hover:underline">Changed your mind? Approve instead</button>
        </form>
      )}
    </div>
  );
}

function Messages({ messages }: { messages: Message[] }) {
  if (messages.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-10 text-center">
        <h1 className="font-semibold">No messages yet</h1>
        <p className="mt-2 text-sm text-muted">When someone uses the contact form on your website, it shows up here.</p>
      </div>
    );
  }
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold tracking-tight">Messages</h1>
      <ul className="mt-6 space-y-3">
        {messages.map((m) => (
          <li
            key={m.id}
            className={`rounded-2xl border bg-surface/90 p-5 backdrop-blur depth ${m.read ? "border-border" : "border-accent/50 shadow-sm"}`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-medium">
                {!m.read && <span className="mr-2 inline-block size-2 rounded-full bg-accent" aria-label="Unread" />}
                {m.name}{" "}
                <a href={`mailto:${m.email}`} className="text-sm font-normal text-accent hover:underline">
                  {m.email}
                </a>
              </p>
              <time className="font-mono text-xs text-muted" dateTime={m.createdAt}>
                {new Date(m.createdAt).toLocaleString("en-AU", { dateStyle: "medium", timeStyle: "short" })}
              </time>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">{m.message}</p>
            {m.request && <CertificateRequest m={m} />}
            <div className="mt-4 flex gap-2 text-xs">
              <a
                href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message")}`}
                className="rounded-md bg-accent px-3 py-1.5 font-medium text-background"
              >
                Reply by email
              </a>
              <form action={markMessageRead}>
                <input type="hidden" name="id" value={m.id} />
                <input type="hidden" name="read" value={String(!m.read)} />
                <button className="rounded-md border border-border px-3 py-1.5 hover:bg-background">
                  Mark as {m.read ? "unread" : "read"}
                </button>
              </form>
              <form action={deleteMessage}>
                <input type="hidden" name="id" value={m.id} />
                <button className="rounded-md border border-border px-3 py-1.5 text-red-600 hover:bg-background">
                  Delete
                </button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
