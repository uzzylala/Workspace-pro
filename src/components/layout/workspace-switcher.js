"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { Check, ChevronsUpDown, Loader2, Plus } from "lucide-react";

import { selectWorkspace } from "@/app/select-workspace/actions";

function Avatar({ workspace }) {
  if (workspace.logoUrl) {
    return (
      <Image
        src={workspace.logoUrl}
        alt=""
        width={36}
        height={36}
        unoptimized
        className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 bg-white object-contain"
      />
    );
  }

  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-sm font-bold text-indigo-700">
      {workspace.name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

function Details({ workspace }) {
  return (
    <span className="min-w-0 flex-1 text-left">
      <span className="block truncate text-sm font-semibold text-slate-900">{workspace.name}</span>
      <span className="block text-xs capitalize text-slate-500">{workspace.role}</span>
    </span>
  );
}

function WorkspaceSubmitButton({ workspace, activeId }) {
  const { pending } = useFormStatus();
  const isCurrent = workspace.id === activeId;

  return (
    <button
      type="submit"
      disabled={isCurrent || pending}
      aria-live="polite"
      className="flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-slate-100 disabled:cursor-default disabled:opacity-70"
    >
      <Avatar workspace={workspace} />
      <Details workspace={workspace} />
      {pending && !isCurrent ? (
        <Loader2
          size={16}
          aria-label="Switching workspace"
          className="shrink-0 animate-spin text-indigo-600"
        />
      ) : isCurrent ? (
        <Check size={16} aria-label="Current workspace" className="shrink-0 text-indigo-600" />
      ) : null}
    </button>
  );
}

export default function WorkspaceSwitcher({ workspaces, activeId }) {
  const [isOpen, setIsOpen] = useState(false);
  const active = workspaces.find((item) => item.id === activeId);

  if (!active) return null;

  return (
    <div
      className="relative"
      onKeyDown={(event) => event.key === "Escape" && setIsOpen(false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-label={`Switch workspace, current: ${active.name}`}
        onClick={() => setIsOpen((open) => !open)}
        className="flex w-full items-center gap-3 rounded-lg border border-slate-200 p-3 transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
      >
        <Avatar workspace={active} />
        <Details workspace={active} />
        <ChevronsUpDown size={16} className="shrink-0 text-slate-400" />
      </button>

      {isOpen && (
        // Keeps focus inside, so Safari does not close the list before the click.
        <ul
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-50 mt-2 max-h-80 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-sm"
        >
          {workspaces.map((workspace) => (
            <li key={workspace.id}>
              <form action={selectWorkspace}>
                <input type="hidden" name="workspaceId" value={workspace.id} />
                <WorkspaceSubmitButton
                  workspace={workspace}
                  activeId={activeId}
                />
              </form>
            </li>
          ))}

          <li className="mt-1 border-t border-slate-100 pt-1">
            {workspaces.length < 3 ? (
              <Link
                href="/welcome?create=1"
                onClick={() => setIsOpen(false)}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-indigo-600 transition-colors hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-dashed border-indigo-200 bg-indigo-50">
                  <Plus size={17} />
                </span>
                <span className="min-w-0 flex-1 text-left">Create new workspace</span>
              </Link>
            ) : (
              <p className="px-3 py-2.5 text-xs text-slate-500">
                Workspace limit reached (3 of 3)
              </p>
            )}
          </li>
        </ul>
      )}
    </div>
  );
}