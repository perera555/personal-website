import Link from "next/link";
import { mainAction, priceLabel, type Project } from "@/lib/projects";
import { TiltCard } from "./tilt-card";

/** The coloured badge: "Free", the price, or "Project". */
export function PriceBadge({ p, className = "" }: { p: Project; className?: string }) {
  const style =
    p.kind !== "app"
      ? "bg-background/90 text-accent"
      : p.pricing === "paid"
        ? "bg-amber-400 text-black"
        : "bg-emerald-500 text-white";
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${style} ${className}`}>{priceLabel(p)}</span>
  );
}

export function ProjectCard({ project: p }: { project: Project }) {
  const action = mainAction(p);
  return (
    <TiltCard as="article" max={6} className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface depth">
      <div className="relative">
        {p.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.cover} alt="" loading="lazy" className="aspect-video w-full object-cover" />
        ) : (
          <div className="relative aspect-video w-full overflow-hidden bg-linear-to-br from-accent via-accent/80 to-accent/50">
            <span className="absolute -right-4 -bottom-12 font-display text-[9rem] leading-none font-semibold text-background/15 select-none">
              {p.title.charAt(0)}
            </span>
          </div>
        )}
        <PriceBadge p={p} className="absolute top-4 left-4" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="font-mono text-xs text-muted">{p.kind === "app" ? "App" : "Project"}</p>
        {/* The title link stretches over the whole card, so clicking anywhere opens it */}
        <h3 className="mt-2 font-display text-xl leading-snug font-semibold tracking-tight">
          <Link href={`/projects/${p.slug}`} className="after:absolute after:inset-0 after:z-10 group-hover:text-accent">
            {p.title}
          </Link>
        </h3>
        {p.summary && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{p.summary}</p>}
        {p.tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {p.tags.map((t) => (
              <li key={t} className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent">
                {t}
              </li>
            ))}
          </ul>
        )}
        <div className="relative z-20 mt-auto flex flex-wrap items-center gap-3 pt-5">
          {action && (
            <a
              href={action.href}
              {...(action.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-background shadow-md transition hover:shadow-lg"
            >
              {action.label}
            </a>
          )}
          <Link href={`/projects/${p.slug}`} className="text-sm font-medium text-accent hover:underline">
            Details →
          </Link>
        </div>
      </div>
    </TiltCard>
  );
}
