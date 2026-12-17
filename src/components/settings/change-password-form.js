"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

import { useState } from "react";
import { authClient } from "@/lib/auth/client";
import { useToast } from "@/components/providers/toast-provider";

export default function ChangePasswordForm() {
  const { showToast } = useToast();
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setIsSaving(true);
    setMessage("");

    try {
      const { error } = await authClient.changePassword({
        currentPassword: data.get("currentPassword"),
        newPassword: data.get("newPassword"),
        revokeOtherSessions: true,
      });
      if (error) throw new Error(error.message);
      form.reset();
      showToast("Password changed successfully", "success");
    } catch (error) {
      setMessage(error.message || "Unable to change your password.");
    } finally {
      setIsSaving(false);
    }
  }

  const input = "block w-full max-w-sm rounded-lg border border-slate-300 px-4 py-2 text-sm";

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-slate-900">Change password</h2>
      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <input name="currentPassword" type="password" required autoComplete="current-password" aria-label="Current password" placeholder="Current password" className={input} />
        <input name="newPassword" type="password" required minLength={8} autoComplete="new-password" aria-label="New password" placeholder="New password" className={input} />
        <button type="submit" disabled={isSaving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
          <span className="inline-flex items-center justify-center gap-2">{isSaving && <InlineSpinner />}{isSaving ? "Saving" : "Change password"}</span>
        </button>
      </form>
      {message && <p role="status" className="mt-3 text-sm text-slate-600">{message}</p>}
    </section>
  );
}