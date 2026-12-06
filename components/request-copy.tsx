"use client";

import { useActionState } from "react";
import { requestCertificate, type FormState } from "@/app/actions";

const input =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent";

/** "🔒 Request a copy" — opens a small form. The owner approves it from /admin → Messages. */
export function RequestCopy({ title }: { title: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(requestCertificate, {});
  return (
    <details className="group mt-2 print:hidden">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-full border border-border px-2.5 py-0.5 text-xs font-medium text-accent hover:bg-accent-soft [&::-webkit-details-marker]:hidden">
        🔒 Request a copy
      </summary>
      {state.ok ? (
        <p role="status" className="mt-2 text-xs text-emerald-600">
          {state.message}
        </p>
      ) : (
        <form action={action} className="mt-2 grid gap-2 rounded-xl border border-border bg-background/60 p-3">
          <p className="text-xs text-muted">
            This certificate is private. Tell me who you are and I&apos;ll email you a link to see it.
          </p>
          <input type="hidden" name="title" value={title} />
          <input name="name" required maxLength={120} placeholder="Your name" aria-label="Your name" className={input} />
          <input
            name="email"
            type="email"
            required
            maxLength={200}
            placeholder="Your email"
            aria-label="Your email"
            className={input}
          />
          <input
            name="reason"
            maxLength={1000}
            placeholder="Why do you need it? (e.g. job application)"
            aria-label="Reason"
            className={input}
          />
          {/* Spam trap: hidden from people, bots fill it in */}
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
          <div className="flex items-center gap-3">
            <button
              disabled={pending}
              className="rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-background disabled:opacity-50"
            >
              {pending ? "Sending…" : "Send request"}
            </button>
            {state.error && <span className="text-xs text-red-600">{state.error}</span>}
          </div>
        </form>
      )}
    </details>
  );
}
