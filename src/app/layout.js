import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import ToastProvider from "@/components/providers/toast-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: "WorkSpace Pro",
    template: "%s | WorkSpace Pro",
  },
  description:
    "A collaborative workspace for managing projects, teams, and tasks.",
};

function PageLoadingFallback() {
  return (
    <main
      className="min-h-screen bg-slate-50"
      aria-busy="true"
      aria-label="Loading page"
    >
      <div className="sr-only">Loading page...</div>
    </main>
  );
}

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-slate-50 text-slate-900">
        <ToastProvider>
          <Suspense fallback={<PageLoadingFallback />}>
            {children}
          </Suspense>
        </ToastProvider>
      </body>
    </html>
  );
}
