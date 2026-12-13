import { connection } from "next/server";
import { auth } from "@/lib/auth/server";

export async function getCurrentUser() {
  await connection();

  const { data: session } = await auth.getSession();

  return session?.user ?? null;
}
