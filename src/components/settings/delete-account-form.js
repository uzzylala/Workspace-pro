"use client";

import InlineSpinner from "@/components/ui/inline-spinner";
import { useActionState, useEffect, useState } from "react";
import { deleteAccount } from "@/app/actions/account-actions";

export default function DeleteAccountForm() {
  const [state, formAction, isPending] = useActionState(deleteAccount, { message: "" });
  const [messageVisible, setMessageVisible] = useState(true);

  useEffect(() => {
    if (!state.message) return;

    const timeout = window.setTimeout(() => setMessageVisible(false), 4000);
    return () => window.clearTimeout(timeout);
  }, [state]);

  return (
    <section className="rounded-xl border border-red-200 bg-white p-6">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
          <span aria-hidden="true" className="text-lg font-semibold">!</span>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-red-700">Delete account</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Permanently delete your WorkSpace Pro account. You will lose access to all workspaces you belong to.
            Any workspaces you own must be deleted before you can delete your account.
          </p>
        </div>
      </div>

      <form
        action={formAction}
        onSubmit={() => setMessageVisible(true)}
        className="mt-6 space-y-4"
      >
        <div>
          <label htmlFor="delete-account-password" className="mb-2 block text-sm font-medium text-slate-700">
            Current password
          </label>
          <input
            id="delete-account-password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="Enter your password"
            disabled={isPending}
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 disabled:bg-slate-50"
          />
        </div>

        {state.message && messageVisible && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">
            {state.message}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending && <InlineSpinner />}
            {isPending ? "Deleting account" : "Permanently delete account"}
          </button>
        </div>
      </form>
    </section>
  );
}