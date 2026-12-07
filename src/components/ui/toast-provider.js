"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  Suspense,
} from "react";

import { useSearchParams } from "next/navigation";

import {
  CheckCircle2,
  AlertCircle,
  Info,
  X,
} from "lucide-react";

const ToastContext = createContext(null);

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }

  return context;
}

// Handles notifications arriving through redirect URLs.
function ToastUrlListener({ showToast }) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const toastType = searchParams.get("toast");

    if (!toastType) return;

    const messages = {
      "task-deleted": "Task deleted successfully",
      "project-created": "Project created successfully",
      "project-updated": "Project updated successfully",
      "project-deleted": "Project deleted successfully",
    };

    const message = messages[toastType];

    if (message) {
      showToast(message);
    }

    const params = new URLSearchParams(searchParams.toString());
    params.delete("toast");

    const query = params.toString();

    const newUrl = query
      ? `${window.location.pathname}?${query}${window.location.hash}`
      : `${window.location.pathname}${window.location.hash}`;

    window.history.replaceState(window.history.state, "", newUrl);
  }, [searchParams, showToast]);

  return null;
}

// Automatically removes an individual toast after four seconds.
function ToastItem({ toast, onRemove }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(toast.id);
    }, 4000);

    return () => {
      clearTimeout(timer);
    };
  }, [toast.id, onRemove]);

  let icon;
  let color;

  switch (toast.type) {
    case "error":
      icon = <AlertCircle size={20} />;
      color = "text-red-600";
      break;

    case "info":
      icon = <Info size={20} />;
      color = "text-blue-600";
      break;

    default:
      icon = <CheckCircle2 size={20} />;
      color = "text-green-600";
  }

  return (
    <div
      role="status"
      className="pointer-events-auto flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-lg"
    >
      <span className={color} aria-hidden="true">
        {icon}
      </span>

      <p className="flex-1 text-sm font-medium text-slate-700">
        {toast.message}
      </p>

      <button
        type="button"
        onClick={() => onRemove(toast.id)}
        aria-label={`Dismiss notification: ${toast.message}`}
        className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
      >
        <X size={18} />
      </button>
    </div>
  );
}

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((currentToasts) =>
      currentToasts.filter((toast) => toast.id !== id)
    );
  }, []);

  const showToast = useCallback(
    (message, type = "success") => {
      const id = `${Date.now()}-${Math.random()}`;

      setToasts((currentToasts) => [
        ...currentToasts.slice(-3),
        { id, message, type },
      ]);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      <Suspense fallback={null}>
        <ToastUrlListener showToast={showToast} />
      </Suspense>

      {children}

      <div
        role="region"
        aria-label="Notifications"
        aria-live="polite"
        aria-relevant="additions"
        aria-atomic="false"
        className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3"
      >
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            onRemove={removeToast}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
