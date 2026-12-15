"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

import { useActionState } from "react";
import { deleteAccount } from "@/app/actions/account-actions";

export default function DeleteAccountForm() {
  const [state, formAction, isPending] = useActionState(deleteAccount, { message: "" });

  return (
    <section className="rounded-xl border border-red-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-red-700">Delete account</h2>
      <p className="mt-1 text-sm text-slate-500">
        This is permanent. If you own a workspace, delete it first.
      </p>
      <form action={formAction} className="mt-4 flex flex-wrap gap-3">
        <input name="password" type="password" required autoComplete="current-password" aria-label="Password" placeholder="Your password" className="rounded-lg border border-slate-300 px-4 py-2 text-sm" />
        <button type="submit" disabled={isPending} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
          <span className="inline-flex items-center justify-center gap-2">{isPending && <InlineSpinner />}{isPending ? "Deleting" : "Delete my account"}</span>
        </button>
      </form>
      {state.message && <p role="alert" className="mt-3 text-sm text-red-600">{state.message}</p>}
    </section>
  );
}
