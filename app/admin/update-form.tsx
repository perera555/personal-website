"use client";

import { useActionState, useEffect, useRef } from "react";
import { addAppUpdate, type FormState } from "../actions";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent";

export function AddUpdateForm({ today }: { today: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(addAppUpdate, {});

  // Clear the form after a successful add.
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className="space-y-3 rounded-2xl border border-border bg-surface/90 p-5 backdrop-blur depth">
      <label className="block">
        <span className="text-xs font-medium text-muted">Title *</span>
        <input name="title" required maxLength={150} placeholder="e.g. MyPDF now works offline" className={`${inputClass} mt-1`} />
      </label>
      <label className="block">
        <span className="text-xs font-medium text-muted">What&apos;s new</span>
        <textarea
          name="message"
          rows={4}
          maxLength={2000}
          placeholder="Describe the update for your visitors…"
          className={`${inputClass} mt-1`}
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-[1fr_8rem_10rem]">
        <label className="block">
          <span className="text-xs font-medium text-muted">Link (optional)</span>
          <input name="link" maxLength={500} placeholder="/projects/mypdf  or  https://…" className={`${inputClass} mt-1`} />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-muted">Version</span>
          <input name="version" maxLength={40} placeholder="v2.0" className={`${inputClass} mt-1`} />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-muted">Date</span>
          <input name="date" type="date" defaultValue={today} className={`${inputClass} mt-1`} />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" defaultChecked className="size-4 accent-[var(--accent)]" />
        Show on the website now (untick to save as a hidden draft)
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button
          disabled={pending}
          className="rounded-xl bg-linear-to-br from-accent to-accent/75 px-5 py-2 text-sm font-medium text-background shadow-lg shadow-accent/25 transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-50"
        >
          {pending ? "Saving…" : "Add update"}
        </button>
        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
        {state.ok && <p className="text-sm text-emerald-600">{state.message}</p>}
      </div>
    </form>
  );
}
