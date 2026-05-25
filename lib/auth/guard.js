// lib/auth/guard.js
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/options";
import { unauthorized } from "@/lib/core/http";
import { prisma } from "@/lib/clients/prisma";

export async function requireSessionGuard() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return { ok: false, res: unauthorized() };
  return { ok: true, session };
}

export async function requireAdminGuard() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.toLowerCase();
  if (!email) return { ok: false, status: 401, error: "No autenticado" };

  const u = await prisma.user.findUnique({ where: { email } });

  if (u?.role !== "ADMIN") {
    return { ok: false, status: 403, error: "No autorizado" };
  }

  return { ok: true, user: u };
}
