import Link from "next/link";
import { getPublishedUpdates } from "@/lib/updates";

/** "App updates" button for the site header. Hidden until an update is published in /admin → Updates. */
export async function AppUpdatesButton() {
  const updates = await getPublishedUpdates();
  if (updates.length === 0) return null;
  return (
    <Link
      href="/updates"
      aria-label={`App updates (${updates.length})`}
      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-accent/30 bg-accent-soft px-3 py-1.5 text-sm font-medium text-accent shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:px-4 sm:py-2"
    >
      <span aria-hidden className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
        <span className="relative inline-flex size-2 rounded-full bg-accent" />
      </span>
      App updates
      <span aria-hidden className="rounded-full bg-accent px-1.5 text-[11px] leading-4 text-background">
        {updates.length}
      </span>
    </Link>
  );
}
