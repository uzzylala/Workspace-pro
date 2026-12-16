import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import SignUpForm from "@/components/auth/sign-up-form";
import { auth } from "@/lib/auth/server";

export default function SignUpPage({ searchParams }) {
  return (
    <Suspense fallback={null}>
      <SignUpContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SignUpContent({ searchParams }) {
  await connection();

  const params = await searchParams;
  const requestedReturnTo = params?.returnTo;
  const returnTo =
    typeof requestedReturnTo === "string" &&
    /^\/invitations\/[a-f0-9]{64}$/i.test(requestedReturnTo)
      ? requestedReturnTo
      : "/dashboard";

  const { data: session } = await auth.getSession();

  if (session?.user) {
    redirect(returnTo);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <SignUpForm returnTo={returnTo} />
    </main>
  );
}
