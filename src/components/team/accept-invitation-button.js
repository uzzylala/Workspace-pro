"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import InlineSpinner from "@/components/ui/inline-spinner";

import { acceptInvitation } from "@/app/actions/invitation-actions";

const initialState = {
  success: false,
  message: "",
};

export default function AcceptInvitationButton({ token }) {
  const router = useRouter();
  const hasSubmitted = useRef(false);

  const acceptInvitationWithToken = acceptInvitation.bind(null, token);

  const [state, formAction, isPending] = useActionState(
    acceptInvitationWithToken,
    initialState
  );

  useEffect(() => {
    if (hasSubmitted.current) return;

    hasSubmitted.current = true;
    formAction(new FormData());
  }, [formAction]);

  useEffect(() => {
    if (state.success) {
      router.replace("/dashboard");
      router.refresh();
    }
  }, [state.success, router]);

  if (!state.message || isPending || state.success) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
        <div
          role="status"
          aria-live="polite"
          className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-slate-200 bg-white px-8 py-10 text-center shadow-sm"
        >
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50">
            <span className="text-indigo-600">
              <InlineSpinner />
            </span>
          </div>
          <h1 className="text-lg font-semibold text-slate-900">
            Joining your workspace
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            We&apos;re setting up your access. You&apos;ll be redirected to your dashboard momentarily.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-lg font-semibold text-slate-900">
          We couldn&apos;t join your workspace
        </h1>
        <p role="alert" className="mt-3 text-sm leading-6 text-red-600">
          {state.message}
        </p>
        <form action={formAction} className="mt-6">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isPending && <InlineSpinner />}
            Try again
          </button>
        </form>
      </div>
    </main>
  );
}
