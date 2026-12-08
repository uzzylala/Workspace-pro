import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import SignUpForm from "@/components/auth/sign-up-form";
import { auth } from "@/lib/auth/server";

export default function SignUpPage() {
  return (
    <Suspense fallback={null}>
      <SignUpContent />
    </Suspense>
  );
}

async function SignUpContent() {
  await connection();

  const { data: session } = await auth.getSession();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <SignUpForm />
    </main>
  );
}
