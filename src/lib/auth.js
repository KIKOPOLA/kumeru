import "server-only";
import { cache } from "react";
import { redirect, unstable_rethrow } from "next/navigation";
import { isDatabaseUnavailable, prisma } from "@/lib/db";
import { getSession } from "@/lib/session";

// Data Access Layer: every protected page, action and route handler goes through here.
export const getCurrentUser = cache(async () => {
  const session = await getSession();
  if (!session.userId) return null;
  return prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
});

// Safe for public shell headers: falls back to guest if DB or session env is not yet configured.
export async function getOptionalUser() {
  try {
    return await getCurrentUser();
  } catch (error) {
    unstable_rethrow(error);
    if (isDatabaseUnavailable(error) || String(error?.message ?? "").includes("SESSION_SECRET")) {
      return null;
    }
    throw error;
  }
}

export async function requireUser(next = "/dashboard") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireAdmin() {
  const user = await requireUser("/admin");
  if (user.role !== "ADMIN") redirect("/dashboard?denied=1");
  return user;
}

export class AuthError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// For server actions and route handlers: throw instead of redirecting.
export async function assertUser() {
  const user = await getCurrentUser();
  if (!user) throw new AuthError("Silakan login terlebih dahulu.", 401);
  return user;
}

export async function assertAdmin() {
  const user = await assertUser();
  if (user.role !== "ADMIN") throw new AuthError("Akses khusus admin.", 403);
  return user;
}
