"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { useToast } from "@/components/providers/toast-provider";
import { retryInvitationEmail } from "@/app/actions/invitation-actions";

const initialState = {
  success: false,
  message: "",
};

export default function RetryInvitationEmailButton({ invitationId }) {
  const [state, formAction, isPending] = useActionState(
    retryInvitationEmail,
    initialState
  );

  const { showToast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (!state.message) return;

    showToast(
      state.message,
      state.success ? "success" : "error"
    );

    router.refresh();
  }, [state, showToast, router]);

  return (
    <form action={formAction}>
      <input
        type="hidden"
        name="invitationId"
        value={invitationId}
      />

      <button
        type="submit"
        disabled={isPending}
        className="font-medium text-blue-600 transition hover:text-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Sending..." : "Retry email"}
      </button>
    </form>
  );
}
