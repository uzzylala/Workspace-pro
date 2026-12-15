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

  // Automatically accept the invitation when the page loads.
  useEffect(() => {
    if (hasSubmitted.current) return;

    hasSubmitted.current = true;
    formAction(new FormData());
  }, [formAction]);

  // Redirect after successful acceptance.
  useEffect(() => {
    if (state.success) {
      router.replace("/dashboard");
      router.refresh();
    }
  }, [state.success, router]);

  return (
    <form action={formAction} className="space-y-4">
      {state.message && (
        <p
          className={`text-sm ${
            state.success ? "text-green-600" : "text-red-600"
          }`}
        >
          {state.message}
        </p>
      )}

      {isPending && (
        <p role="status" className="inline-flex items-center gap-2 text-sm text-slate-500">
          <InlineSpinner />
          Accepting invitation
        </p>
      )}

      {!state.success && !isPending && state.message && (
        <button
          type="submit"
          className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700"
        >
          Try again
        </button>
      )}
    </form>
  );
}
