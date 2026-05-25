import { prisma } from "@/lib/clients/prisma";

export async function getCatalog() {
  const items = await prisma.catalogItem.findMany({
    where: { active: true },
    orderBy: [{ priority: "desc" }, { tag: "asc" }],
  });

  return items.map((i) => ({
    tag: i.tag,
    nombre: i.name,
    prioridad: i.priority,
    // keywords: [] // <- si quieres conservar la propiedad vacía
    descripcion: i.description,
    imagen: i.imageUrl,
    activo: i.active,
  }));
}
