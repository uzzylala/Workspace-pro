import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import SignInForm from "@/components/auth/sign-in-form";
import { auth } from "@/lib/auth/server";

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <SignInContent />
    </Suspense>
  );
}

async function SignInContent() {
  await connection();

  const { data: session } = await auth.getSession();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <SignInForm />
    </main>
  );
}
