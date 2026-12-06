"use client";

import { useActionState } from "react";
import { requestPurchase, type FormState } from "@/app/actions";

const input =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent";

/** Step 2 of buying a paid app: tell the owner you paid. They approve and email the download link. */
export function BuyForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(requestPurchase, {});
  if (state.ok) {
    return (
      <p role="status" className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-4 text-sm text-emerald-700">
        ✓ {state.message}
      </p>
    );
  }
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={id} />
      <input name="name" required maxLength={120} placeholder="Your name" aria-label="Your name" className={input} />
      <input
        name="email"
        type="email"
        required
        maxLength={200}
        placeholder="Your email (the link is sent here)"
        aria-label="Your email"
        className={input}
      />
      <input
        name="reference"
        required
        maxLength={300}
        placeholder="Payment reference / transaction ID"
        aria-label="Payment reference"
        className={`${input} sm:col-span-2`}
      />
      <textarea
        name="note"
        rows={2}
        maxLength={1000}
        placeholder="Anything else? (optional)"
        aria-label="Note"
        className={`${input} sm:col-span-2`}
      />
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button
          disabled={pending}
          className="rounded-full bg-accent px-6 py-3 text-sm font-medium text-background shadow-lg shadow-accent/25 transition hover:-translate-y-0.5 disabled:opacity-50"
        >
          {pending ? "Sending…" : "I have paid — send me the app"}
        </button>
        {state.error && <span className="text-sm text-red-600">{state.error}</span>}
      </div>
    </form>
  );
}
