import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import SignInForm from "@/components/auth/sign-in-form";
import { auth } from "@/lib/auth/server";

export default function SignInPage({ searchParams }) {
  return (
    <Suspense fallback={null}>
      <SignInContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SignInContent({ searchParams }) {
  await connection();

  const params = await searchParams;

  const requestedReturnTo = params?.returnTo;

  // Preserve invitation redirects.
  // All normal sign-ins go through workspace routing.
  const returnTo =
    typeof requestedReturnTo === "string" &&
    requestedReturnTo.startsWith("/invitations/") &&
    !requestedReturnTo.startsWith("//")
      ? requestedReturnTo
      : "/workspace-entry";

  const { data: session } = await auth.getSession();

  if (session?.user) {
    redirect(returnTo);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <SignInForm returnTo={returnTo} />
    </main>
  );
}
