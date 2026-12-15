"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { useToast } from "@/components/providers/toast-provider";
import { createInvitation } from "@/app/actions/invitation-actions";

const initialState = {
  success: false,
  created: false,
  message: "",
};

export default function InvitationForm() {
  const [state, formAction, isPending] = useActionState(
    createInvitation,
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

    // Refresh whenever the invitation row was created, even when the
    // email provider failed. The invitation remains available for retry.
    if (state.created || state.success) {
      router.refresh();
    }
  }, [state, showToast, router]);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label
          htmlFor="email"
          className="mb-1 block text-sm font-medium"
        >
          Email address
        </label>

        <input
          id="email"
          name="email"
          type="email"
          required
          placeholder="person@example.com"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
          disabled={isPending}
        />
      </div>

      <div>
        <label
          htmlFor="role"
          className="mb-1 block text-sm font-medium"
        >
          Workspace role
        </label>

        <select
          id="role"
          name="role"
          required
          defaultValue="member"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
          disabled={isPending}
        >
          <option value="member">Member</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        <span className="inline-flex items-center justify-center gap-2">{isPending && <InlineSpinner />}{isPending ? "Creating invitation" : "Create invitation"}</span>
      </button>
    </form>
  );
}
