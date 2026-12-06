"use client";

import { useActionState } from "react";
import { uploadCv, type FormState } from "../actions";

export function CvUploadForm({ hasCv }: { hasCv: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(uploadCv, {});
  return (
    <form action={action} className="rounded-2xl border border-border bg-surface/90 p-5 backdrop-blur depth sm:p-6">
      <label className="block">
        <span className="text-sm font-medium">{hasCv ? "Replace with a new CV" : "Choose your CV"} (PDF, under 3 MB)</span>
        <input
          type="file"
          name="cv"
          accept="application/pdf,.pdf"
          required
          className="mt-3 block w-full text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-accent-soft file:px-4 file:py-2 file:text-sm file:font-medium file:text-accent"
        />
      </label>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button
          disabled={pending}
          className="rounded-xl bg-linear-to-br from-accent to-accent/75 px-5 py-2 text-sm font-medium text-background shadow-lg shadow-accent/25 transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-40"
        >
          {pending ? "Uploading…" : "Upload CV"}
        </button>
        <p role="status" className="text-sm">
          {state.error && <span className="text-red-600">{state.error}</span>}
          {state.ok && <span className="text-emerald-600">{state.message}</span>}
        </p>
      </div>
      <p className="mt-3 text-xs text-muted">
        Tip: in Word, use File → Save As → PDF. Or open your CV page and press “Print / Save as PDF”.
      </p>
    </form>
  );
}
