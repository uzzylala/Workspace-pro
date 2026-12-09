"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { updateMemberRole } from "@/app/actions/team-actions";

export default function MemberRoleSelect({ member }) {
  const router = useRouter();

  const [role, setRole] = useState(member.role);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  function handleRoleChange(event) {
    const newRole = event.target.value;

    setMessage("");

    startTransition(async function () {
      const formData = new FormData();

      formData.set("userId", member.user_id);
      formData.set("role", newRole);

      const result = await updateMemberRole(null, formData);

      if (!result.success) {
        setMessage(result.message);
        return;
      }

      setRole(newRole);
      setMessage(result.message);

      router.refresh();
    });
  }

  return (
    <div className="space-y-1">
      <select
        value={role}
        onChange={handleRoleChange}
        disabled={isPending}
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm capitalize text-slate-700 outline-none transition-colors hover:border-indigo-300 focus:border-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <option value="member">Member</option>
        <option value="admin">Admin</option>
      </select>

      {isPending && (
        <p className="text-xs text-slate-500">
          Updating role...
        </p>
      )}

      {message && (
        <p className="text-xs text-slate-500">
          {message}
        </p>
      )}
    </div>
  );
}
