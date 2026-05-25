import { prisma } from "@/lib/clients/prisma";
import { normalizeRole } from "@/lib/auth/role";

export async function upsertUser({ email, name, role }) {
  const updateData = { name, updatedAt: new Date() };
  if (typeof role !== "undefined" && role !== null) {
    updateData.role = normalizeRole(role);
  }

  await prisma.user.upsert({
    where: { email },
    update: updateData, // ← ya no fuerza role si no lo mandas
    create: {
      id: crypto.randomUUID(),
      email,
      name,
      role: normalizeRole(role || "BUYER"),
      updatedAt: new Date(),
    },
  });
}

export async function getUserStatus(email) {
  const u = await prisma.user.findUnique({ where: { email } });
  return {
    role: u?.role || "BUYER",
    suscrito: !!u?.subscribed,
    perfil_ok: !!u?.profileOk,
  };
}

export async function markPerfilOK(email) {
  await prisma.user.update({
    where: { email },
    data: { profileOk: true },
  });
}

export async function emailExistsInSheets(email) {
  // ⚠️ Ya no usamos Sheets. Mantengo la firma por compatibilidad.
  const u = await prisma.user.findUnique({ where: { email } });
  return !!u;
}

export async function getAdminEmails() {
  const rows = await prisma.user.findMany({
    where: { role: "ADMIN" }, // ← único criterio
    select: { email: true },
  });
  return rows.map((r) => r.email).filter(Boolean);
}
