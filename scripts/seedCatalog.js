// scripts/seedCatalog.js
const { PrismaClient } = require("@prisma/client");
const crypto = require("crypto");
const prisma = new PrismaClient();

async function main() {
  const items = [
    {
      tag: "moldes_de_inyeccion",
      name: "Moldes de inyección",
      description:
        "Fabricación y diseño de moldes para inyección de plástico y otros materiales.",
      priority: 1,
    },
    {
      tag: "maquinaria_y_equipo",
      name: "Maquinaria y equipo",
      description:
        "Equipos industriales, maquinaria de precisión y automatización para manufactura.",
      priority: 2,
    },
    {
      tag: "servicios_especializados",
      name: "Servicios especializados",
      description:
        "Servicios técnicos e industriales de alta especialización para distintos sectores.",
      priority: 3,
    },
  ];

  for (const it of items) {
    await prisma.catalogItem.upsert({
      where: { tag: it.tag },
      update: {
        name: it.name,
        description: it.description,
        priority: it.priority,
        active: true,
      },
      create: {
        id: crypto.randomUUID(),
        tag: it.tag,
        name: it.name,
        description: it.description,
        priority: it.priority,
        active: true,
      },
    });
  }

  console.log("✅ Catálogo inicial insertado/actualizado con éxito");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
