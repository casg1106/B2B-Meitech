// lib/auth/role.js
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/options";
import { prisma } from "@/lib/clients/prisma";

// --- NUEVO: helper para normalizar roles ---
export const ROLES = ["ADMIN", "BUYER", "EXTERNAL_VENDOR", "EXHIBITOR"];

export function normalizeRole(input) {
  const v = String(input || "")
    .trim()
    .toUpperCase();
  const map = {
    ADMIN: "ADMIN",
    BUYER: "BUYER",
    COMPRADOR: "BUYER",
    EXTERNAL_VENDOR: "EXTERNAL_VENDOR",
    "EXTERNAL-VENDOR": "EXTERNAL_VENDOR",
    VENDOR: "EXTERNAL_VENDOR",
    PROVEEDOR: "EXTERNAL_VENDOR",
    "PROVEEDOR EXTERNO": "EXTERNAL_VENDOR",
    EXHIBITOR: "EXHIBITOR",
    EXPOSITOR: "EXHIBITOR",
  };
  return map[v] || "BUYER";
}

export function isProviderRole(role) {
  const r = normalizeRole(role);
  return r === "EXTERNAL_VENDOR" || r === "EXHIBITOR";
}

// --- Tu guard existente ---
export async function requireProviderGuard() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.toLowerCase();
  if (!email) return { ok: false, status: 401, error: "No autenticado" };

  const u = await prisma.user.findUnique({ where: { email } });

  const isProvider = u?.role === "EXTERNAL_VENDOR" || u?.role === "EXHIBITOR";
  if (!isProvider) return { ok: false, status: 403, error: "No autorizado" };

  if (u.role === "EXTERNAL_VENDOR" && !u.subscribed) {
    return { ok: false, status: 402, error: "Suscripción requerida" };
  }

  return { ok: true, user: u };
}
