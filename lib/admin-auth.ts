import "server-only";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/server";

export type AdminSession = {
  userId: string;
  email: string | null;
};

/**
 * Call this first in every admin page and every admin server action. The admin
 * layout is not a gate: Next renders pages alongside it, can skip it on client
 * navigations, and runs server actions without it.
 */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getSession();

  if (!session?.user) redirect("/admin/login");

  if (session.user.role !== "admin") {
    redirect(`/admin/login?error=${encodeURIComponent("That account doesn't have admin access.")}`);
  }

  return { userId: session.user.id, email: session.user.email ?? null };
}
