import { prisma } from "@/lib/clients/prisma";
import { CATEGORIAS } from "@/lib/constants/categories";

// Mapa value -> label basado en tus constantes
const LABEL_BY_VALUE = Object.fromEntries(
  CATEGORIAS.map((c) => [c.value, c.label])
);

function prettify(s) {
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export async function getServiciosBySector(sector) {
  const rows = await prisma.service.findMany({
    where: { active: true, ...(sector ? { sector } : {}) },
    orderBy: [{ category: "asc" }],
  });

  // Devuelve slug (por si lo quieres), value y label listo para UI
  return rows.map((r) => ({
    slug: r.slug,
    value: r.category,
    label: LABEL_BY_VALUE[r.category] ?? prettify(r.category),
  }));
}
