"use client";

import InlineSpinner from "@/components/ui/inline-spinner";

import { useActionState, useEffect, useRef, useState } from "react";

import {
  updateWorkspaceName,
  uploadWorkspaceLogo,
  removeWorkspaceLogo,
} from "@/app/(dashboard)/settings/actions";

import { useToast } from "@/components/providers/toast-provider";

const initialState = {
  success: false,
  message: "",
};

export default function WorkspaceNameForm({
  workspace,
  initialLogoUrl,
}) {
  // Workspace name
  const [nameState, nameFormAction, isNamePending] = useActionState(
    updateWorkspaceName,
    initialState
  );

  const [name, setName] = useState(workspace.name);
  const [savedName, setSavedName] = useState(workspace.name);

  // Logo upload
  const [uploadState, uploadFormAction, isUploadPending] = useActionState(
    uploadWorkspaceLogo,
    initialState
  );

  // Logo removal
  const [removeState, removeFormAction, isRemovePending] = useActionState(
    removeWorkspaceLogo,
    initialState
  );

  const [logoUrl, setLogoUrl] = useState(initialLogoUrl);
  const [selectedFile, setSelectedFile] = useState(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState(null);

  const fileInputRef = useRef(null);

  const { showToast } = useToast();

  // Update the logo URL when the server provides a new one.
  useEffect(() => {
    setLogoUrl(initialLogoUrl);
  }, [initialLogoUrl]);

  // Create and clean up the local image preview.
  useEffect(() => {
    if (!selectedFile) {
      setLocalPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);

    setLocalPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  // Workspace name feedback
  useEffect(() => {
    if (!nameState.message) return;

    if (nameState.success) {
      setSavedName(nameState.name);
      setName(nameState.name);
      showToast(nameState.message, "success");
    } else {
      showToast(nameState.message, "error");
    }
  }, [nameState, showToast]);

  // Logo upload feedback
  useEffect(() => {
    if (!uploadState.message) return;

    if (uploadState.success) {
      setLogoUrl(uploadState.logoUrl);
      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      showToast(uploadState.message, "success");
    } else {
      showToast(uploadState.message, "error");
    }
  }, [uploadState, showToast]);

  // Logo removal feedback
  useEffect(() => {
    if (!removeState.message) return;

    if (removeState.success) {
      setLogoUrl(null);
      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      showToast(removeState.message, "success");
    } else {
      showToast(removeState.message, "error");
    }
  }, [removeState, showToast]);

  function handleFileChange(event) {
    const file = event.target.files?.[0];

    if (!file) {
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  }

  const initials =
    workspace.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("") || "W";

  const displayLogoUrl = localPreviewUrl || logoUrl;

  return (
    <div className="space-y-8">
      {/* Workspace Name */}
      <form action={nameFormAction} className="space-y-3">
        <div>
          <label
            htmlFor="workspace-name"
            className="block text-sm font-medium text-slate-700"
          >
            Workspace Name
          </label>

          <p className="mt-1 text-xs text-slate-500">
            Choose a name for your workspace. Maximum 50 characters.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            disabled={isNamePending || isUploadPending}
            id="workspace-name"
            name="name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={50}
            required
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
          />

          <button
            type="submit"
            disabled={isNamePending || !name.trim() || name === savedName}
            className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="inline-flex items-center justify-center gap-2">{isNamePending && <InlineSpinner />}{isNamePending ? "Saving" : "Save Changes"}</span>
          </button>
        </div>
      </form>

      <div className="border-t border-slate-200" />

      {/* Workspace Logo */}
      <div className="space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Workspace Logo
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Upload a logo to represent your workspace throughout the app.
            PNG, JPG or WEBP. Maximum size: 2 MB.
          </p>
        </div>

        {/* Logo Preview */}
        <div className="flex items-center gap-4">
          {displayLogoUrl ? (
            <img
              src={displayLogoUrl}
              alt={`${workspace.name} logo`}
              className="h-20 w-20 rounded-xl border border-slate-200 bg-white object-contain"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-slate-100 text-2xl font-semibold text-slate-600">
              {initials}
            </div>
          )}

          <div>
            <p className="text-sm font-medium text-slate-900">
              {logoUrl ? "Current workspace logo" : "No logo uploaded"}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {selectedFile
                ? `Previewing: ${selectedFile.name}`
                : "Your logo will appear in the workspace sidebar."}
            </p>
          </div>
        </div>

        {/* Logo Upload */}
        <form action={uploadFormAction} className="space-y-4">
          <div>
            <label
              htmlFor="workspace-logo"
              className="block text-sm font-medium text-slate-700"
            >
              Choose Logo
            </label>

            <input
             disabled={isUploadPending || isNamePending}
              ref={fileInputRef}
              id="workspace-logo"
              name="logo"
              type="file"
              accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="mt-2 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:font-medium file:text-slate-700 hover:file:bg-slate-200"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={!selectedFile || isUploadPending || isRemovePending}
              className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className="inline-flex items-center justify-center gap-2">{isUploadPending && <InlineSpinner />}{isUploadPending ? "Uploading" : "Upload Logo"}</span>
            </button>

            {logoUrl && (
              <button
                type="button"
                disabled={isRemovePending || isUploadPending}
                onClick={() => {
                  if (
                    window.confirm(
                      "Are you sure you want to remove the workspace logo?"
                    )
                  ) {
                    const formData = new FormData();
                    removeFormAction(formData);
                  }
                }}
                className="rounded-lg border border-red-200 px-5 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="inline-flex items-center justify-center gap-2">{isRemovePending && <InlineSpinner />}{isRemovePending ? "Removing" : "Remove Logo"}</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
