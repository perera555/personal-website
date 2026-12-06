"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { Markdown } from "@/lib/markdown";
import type { Project } from "@/lib/projects";
import { deleteProject, saveProject, type FormState } from "../actions";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent";
const card = "rounded-2xl border border-border bg-surface/90 backdrop-blur depth p-5";

type Draft = Omit<Project, "id" | "updatedAt">;

const toDraft = (p: Project | null, today: string): Draft => ({
  slug: p?.slug ?? "",
  kind: p?.kind ?? "app",
  title: p?.title ?? "",
  summary: p?.summary ?? "",
  body: p?.body ?? "",
  cover: p?.cover ?? "",
  tags: p?.tags ?? [],
  pricing: p?.pricing ?? "free",
  price: p?.price ?? "",
  getUrl: p?.getUrl ?? "",
  payInfo: p?.payInfo ?? "",
  privateUrl: p?.privateUrl ?? "",
  demoUrl: p?.demoUrl ?? "",
  codeUrl: p?.codeUrl ?? "",
  published: p?.published ?? false,
  publishedAt: p?.publishedAt ?? today,
});

function Choice<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string; hint: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`rounded-xl border p-3 text-left text-sm transition ${
            value === o.value ? "border-accent bg-accent-soft" : "border-border bg-background hover:border-foreground/30"
          }`}
        >
          <span className="block font-medium">{o.label}</span>
          <span className="block text-xs text-muted">{o.hint}</span>
        </button>
      ))}
    </div>
  );
}

export function ProjectEditor({
  project,
  today,
  justCreated,
}: {
  project: Project | null;
  today: string;
  justCreated: boolean;
}) {
  const [d, setD] = useState<Draft>(() => toDraft(project, today));
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(toDraft(project, today)));
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [state, formAction, pending] = useActionState<FormState, FormData>(saveProject, {});

  // After a successful save, adopt the stored version (e.g. the final web address).
  const [handled, setHandled] = useState(state);
  if (state !== handled) {
    setHandled(state);
    if (state.saved) {
      const next = toDraft(JSON.parse(state.saved), today);
      setD(next);
      setSavedJson(JSON.stringify(next));
    }
  }

  const json = JSON.stringify(d);
  const dirty = json !== savedJson;
  const set = (patch: Partial<Draft>) => setD({ ...d, ...patch });
  const isApp = d.kind === "app";
  const paid = isApp && d.pricing === "paid";

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const status = state.error ? (
    <span className="text-red-600">{state.error}</span>
  ) : dirty ? (
    <span className="text-muted">Unsaved changes</span>
  ) : state.ok ? (
    <span className="text-emerald-600">{state.message}</span>
  ) : justCreated ? (
    <span className="text-emerald-600">Created.</span>
  ) : (
    <span className="text-muted">All changes saved</span>
  );

  return (
    <div className="pb-28">
      <Link href="/admin?tab=projects" className="text-sm text-muted hover:text-foreground">
        ← All apps &amp; projects
      </Link>

      <form action={formAction} className="mt-4 space-y-5">
        <input type="hidden" name="project" value={json} />
        <input type="hidden" name="id" value={project?.id ?? ""} />

        <div className={card}>
          <p className="mb-3 text-xs font-medium text-muted">What is it?</p>
          <Choice
            value={d.kind}
            onChange={(kind) => set({ kind })}
            options={[
              { value: "app", label: "An app", hint: "Something people can download or buy" },
              { value: "project", label: "A project", hint: "Something I built and want to show" },
            ]}
          />
        </div>

        <input
          value={d.title}
          onChange={(e) => set({ title: e.target.value })}
          placeholder={isApp ? "App name" : "Project name"}
          aria-label="Name"
          className="w-full bg-transparent font-display text-3xl font-semibold tracking-tight outline-none placeholder:text-muted/50 sm:text-4xl"
        />
        <textarea
          value={d.summary}
          onChange={(e) => set({ summary: e.target.value })}
          placeholder="A one or two sentence summary (shown on cards)"
          aria-label="Summary"
          rows={2}
          className={inputClass}
        />

        {isApp && (
          <div className={`${card} space-y-4`}>
            <p className="text-xs font-medium text-muted">Price</p>
            <Choice
              value={d.pricing}
              onChange={(pricing) => set({ pricing })}
              options={[
                { value: "free", label: "Free", hint: "Anyone can download it" },
                { value: "paid", label: "Paid", hint: "People pay before they get it" },
              ]}
            />
            {paid && (
              <label className="block">
                <span className="text-xs font-medium text-muted">Price shown on the website</span>
                <input
                  value={d.price}
                  onChange={(e) => set({ price: e.target.value })}
                  placeholder="$9.99  or  LKR 2,500"
                  className={`${inputClass} mt-1`}
                />
              </label>
            )}
            <label className="block">
              <span className="text-xs font-medium text-muted">
                {paid ? "Buy link (optional)" : "Download link"}
              </span>
              <input
                value={d.getUrl}
                onChange={(e) => set({ getUrl: e.target.value })}
                placeholder={paid ? "https://yourname.gumroad.com/l/my-app" : "https://drive.google.com/…  or  Play Store link"}
                className={`${inputClass} mt-1`}
              />
              <span className="mt-1 block text-xs text-muted">
                {paid
                  ? "Leave EMPTY to sell by bank transfer (free — fill in the boxes below). Or paste a Gumroad / Payhip link and they handle card payments for a small fee."
                  : "Where people get the app: Google Drive (share as “Anyone with the link”), GitHub Releases, Play Store, App Store…"}
              </span>
            </label>
            {paid && !d.getUrl && (
              <>
                <p className="rounded-lg bg-accent-soft p-3 text-xs">
                  🏦 Buyers see your bank details from the <b>Content</b> tab → <b>Bank transfer details</b>.
                </p>
                <label className="block">
                  <span className="text-xs font-medium text-muted">Extra payment note for this app (optional)</span>
                  <textarea
                    value={d.payInfo}
                    onChange={(e) => set({ payInfo: e.target.value })}
                    rows={2}
                    placeholder="e.g. Price includes one year of updates."
                    className={`${inputClass} mt-1`}
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-muted">🔒 Private download link — only sent after you approve</span>
                  <input
                    value={d.privateUrl}
                    onChange={(e) => set({ privateUrl: e.target.value })}
                    placeholder="https://drive.google.com/…"
                    className={`${inputClass} mt-1`}
                  />
                  <span className="mt-1 block text-xs text-muted">
                    Never shown on the website. When someone pays, their order appears in Messages. Check your bank,
                    press Approve, then email them this link.
                  </span>
                </label>
              </>
            )}
          </div>
        )}

        <div className={`${card} grid gap-4 sm:grid-cols-2`}>
          <label className="block">
            <span className="text-xs font-medium text-muted">{isApp ? "Store page / live demo (optional)" : "Live link (optional)"}</span>
            <input
              value={d.demoUrl}
              onChange={(e) => set({ demoUrl: e.target.value })}
              placeholder="https://…"
              className={`${inputClass} mt-1`}
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-muted">Source code — GitHub (optional)</span>
            <input
              value={d.codeUrl}
              onChange={(e) => set({ codeUrl: e.target.value })}
              placeholder="https://github.com/…"
              className={`${inputClass} mt-1`}
            />
          </label>
          {!isApp && (
            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-muted">Download link (optional)</span>
              <input
                value={d.getUrl}
                onChange={(e) => set({ getUrl: e.target.value })}
                placeholder="https://…"
                className={`${inputClass} mt-1`}
              />
            </label>
          )}
        </div>

        {/* Write / Preview */}
        <div className="overflow-hidden rounded-2xl border border-border bg-surface/90 backdrop-blur depth">
          <div className="flex items-center justify-between border-b border-border px-3 py-2">
            <div className="flex gap-1">
              {(["write", "preview"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`rounded-md px-3 py-1 text-sm capitalize ${tab === t ? "bg-accent-soft font-medium text-accent" : "text-muted"}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <span className="hidden text-xs text-muted sm:block">
              Full description · ## Heading · **bold** · - list · ![image](/pic.jpg)
            </span>
          </div>
          {tab === "write" ? (
            <textarea
              value={d.body}
              onChange={(e) => set({ body: e.target.value })}
              rows={12}
              aria-label="Description"
              placeholder="Describe it: what it does, features, how to install, screenshots…"
              className="block w-full resize-y bg-surface p-4 font-mono text-sm leading-relaxed outline-none"
            />
          ) : (
            <div className="prose min-h-[12rem] p-6">
              {d.body.trim() ? <Markdown source={d.body} /> : <p className="text-muted">Nothing to preview yet.</p>}
            </div>
          )}
        </div>

        <div className={`${card} grid gap-4 sm:grid-cols-2`}>
          <label className="block">
            <span className="text-xs font-medium text-muted">Web address</span>
            <div className="mt-1 flex items-center rounded-lg border border-border bg-background pl-3 text-sm focus-within:border-accent">
              <span className="text-muted">/projects/</span>
              <input
                value={d.slug}
                onChange={(e) => set({ slug: e.target.value })}
                placeholder="made-from-name"
                className="w-full bg-transparent py-2 pr-3 outline-none"
              />
            </div>
          </label>
          <label className="block">
            <span className="text-xs font-medium text-muted">Date</span>
            <input
              type="date"
              value={d.publishedAt}
              onChange={(e) => set({ publishedAt: e.target.value })}
              className={`${inputClass} mt-1`}
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-muted">Tags (comma separated)</span>
            <input
              value={d.tags.join(",")}
              onChange={(e) => set({ tags: e.target.value.split(",") })}
              placeholder="Android, Windows, Tool"
              className={`${inputClass} mt-1`}
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-muted">Picture / screenshot (optional)</span>
            <input
              value={d.cover}
              onChange={(e) => set({ cover: e.target.value })}
              placeholder="/apps/my-app.png or https://…"
              className={`${inputClass} mt-1`}
            />
          </label>
          <label className="flex items-center gap-3 sm:col-span-2">
            <input
              type="checkbox"
              checked={d.published}
              onChange={(e) => set({ published: e.target.checked })}
              className="size-4 accent-[var(--accent)]"
            />
            <span className="text-sm">
              <span className="font-medium">Published</span>{" "}
              <span className="text-muted">— untick to keep it hidden as a draft</span>
            </span>
          </label>
        </div>

        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <p className="text-sm" role="status">
              {status}
            </p>
            <div className="flex gap-2">
              {project && !dirty && project.published && (
                <a
                  href={`/projects/${d.slug}`}
                  target="_blank"
                  className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-background"
                >
                  View ↗
                </a>
              )}
              <button
                type="submit"
                disabled={pending || (!dirty && !!project)}
                className="rounded-xl bg-linear-to-br from-accent to-accent/75 px-5 py-2 text-sm font-medium text-background shadow-lg shadow-accent/25 transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-40"
              >
                {pending ? "Saving…" : project ? "Save" : "Create"}
              </button>
            </div>
          </div>
        </div>
      </form>

      {project && (
        <form
          action={deleteProject}
          onSubmit={(e) => {
            if (!confirm("Delete this permanently?")) e.preventDefault();
          }}
          className="mt-8"
        >
          <input type="hidden" name="id" value={project.id} />
          <button className="text-sm text-red-600 hover:underline">Delete this</button>
        </form>
      )}
    </div>
  );
}
