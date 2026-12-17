"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  updateMemberProfile,
  removeMemberProfilePicture,
} from "@/app/(dashboard)/members/[userId]/actions";

import { useToast } from "@/components/providers/toast-provider";

const initialState = { success: false, message: "" };

export default function MemberProfileForm({ userId, name, bio, avatarUrl = null }) {
  const [state, formAction, isPending] = useActionState(
    updateMemberProfile,
    initialState
  );

  const [removeState, removeFormAction, isRemoving] = useActionState(
    removeMemberProfilePicture,
    initialState
  );

  const [preview, setPreview] = useState(null);

  const router = useRouter();
  const { showToast } = useToast();

  useEffect(() => {
    if (!state.message) return;

    showToast(state.message, state.success ? "success" : "error");

    if (state.success) {
      router.refresh();
    }
  }, [state, showToast, router]);

  useEffect(() => {
    if (!removeState.message) return;

    showToast(
      removeState.message,
      removeState.success ? "success" : "error"
    );

    if (removeState.success) {
      router.refresh();
    }
  }, [removeState, showToast, router]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleAvatarChange(event) {
    const file = event.target.files?.[0];

    if (!file) {
      setPreview(null);
      return;
    }

    setPreview(URL.createObjectURL(file));
  }

  return (
    <div className="space-y-4">
      <form
        action={formAction}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-6"
      >
        <input type="hidden" name="userId" value={userId} />

        <div>
          <h2 className="font-semibold text-slate-900">Edit Profile</h2>
          <p className="mt-1 text-sm text-slate-500">
            Update your personal information.
          </p>
        </div>

        <div>
          <label
            htmlFor="name"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Full Name
          </label>

          <input
            id="name"
            name="name"
            type="text"
            defaultValue={name}
            maxLength={80}
            required
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label
            htmlFor="avatar"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Profile Picture
          </label>

          {(preview || avatarUrl) && (
            <img
              src={preview || avatarUrl}
              alt={preview ? "Selected profile picture preview" : "Current profile picture"}
              className="mb-3 h-20 w-20 rounded-full object-cover"
            />
          )}

          <input
            id="avatar"
            name="avatar"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleAvatarChange}
            className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:font-medium file:text-slate-700 hover:file:bg-slate-200"
          />

          <p className="mt-2 text-xs text-slate-500">
            PNG, JPG or WEBP. Maximum size: 2 MB.
          </p>
        </div>

        <div>
          <label
            htmlFor="bio"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            About
          </label>

          <textarea
            id="bio"
            name="bio"
            defaultValue={bio || ""}
            maxLength={500}
            rows={4}
            placeholder="Tell your teammates a little about yourself..."
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <p className="mt-2 text-xs text-slate-500">
            Maximum 500 characters.
          </p>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="inline-flex items-center justify-center gap-2">{isPending && <InlineSpinner />}{isPending ? "Saving" : "Save Changes"}</span>
        </button>
      </form>

      <form
        action={removeFormAction}
        className="flex justify-end"
      >
        <input type="hidden" name="userId" value={userId} />

        <button
          type="submit"
          disabled={isRemoving}
          className="text-sm font-medium text-red-600 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="inline-flex items-center justify-center gap-2">{isRemoving && <InlineSpinner />}{isRemoving ? "Removing" : "Remove Profile Picture"}</span>
        </button>
      </form>
    </div>
  );
}