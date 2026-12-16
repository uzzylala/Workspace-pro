"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Compass, House, Search } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-5 py-16 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-40 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl dark:bg-indigo-500/10" />
        <div className="absolute -bottom-48 -right-24 h-[30rem] w-[30rem] rounded-full bg-violet-200/40 blur-3xl dark:bg-violet-500/10" />
        <div className="absolute inset-0 bg-[radial-gradient(#94a3b8_0.7px,transparent_0.7px)] [background-size:24px_24px] opacity-20 dark:opacity-10" />
      </div>

      <section className="relative w-full max-w-xl text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20">
          <Compass size={30} strokeWidth={1.8} />
        </div>

        <p className="mt-8 text-sm font-semibold uppercase tracking-[0.24em] text-indigo-600 dark:text-indigo-400">
          Page not found
        </p>

        <h1 className="mt-3 text-7xl font-bold tracking-tight text-slate-900 sm:text-8xl dark:text-white">
          404
        </h1>

        <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
          Looks like you’re off track.
        </h2>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-400">
          The page or link you’re looking for doesn’t exist, may have moved, or
          you may not have the right address. Let’s get you back to your workspace.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            <House size={17} />
            Back to dashboard
            <ArrowRight size={16} />
          </Link>

          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft size={16} />
            Go back
          </button>
        </div>

        <div className="mt-10 inline-flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
          <Search size={14} />
          <span>Check the URL for typos or return to your dashboard.</span>
        </div>

        <p className="mt-12 text-xs font-medium tracking-wide text-slate-400 dark:text-slate-600">
          WORKSPACE PRO
        </p>
      </section>
    </main>
  );
}
