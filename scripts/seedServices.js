// scripts/seedServices.js
const { PrismaClient } = require("@prisma/client");
const crypto = require("crypto");
const prisma = new PrismaClient();

const DATA = [
  // --- Automotriz ---
  ["automotriz", "moldes_de_inyeccion"],
  ["automotriz", "maquinaria_y_equipo"],
  ["automotriz", "servicios_especializados"],
  ["automotriz", "productos_especializados"],
  ["automotriz", "sistema_de_moldeo"],
  ["automotriz", "metales"],
  ["automotriz", "aleaciones"],

  // --- Electrónica ---
  ["electronica", "moldes_de_inyeccion"],
  ["electronica", "maquinaria_y_equipo"],
  ["electronica", "servicios_especializados"],
  ["electronica", "productos_especializados"],

  // --- Aeroespacial ---
  ["aeroespacial", "moldes_de_inyeccion"],
  ["aeroespacial", "servicios_especializados"],

  // --- Médico ---
  ["medico", "moldes_de_inyeccion"],
  ["medico", "maquinaria_y_equipo"],
  ["medico", "servicios_especializados"],
  ["medico", "productos_especializados"],

  // --- Energético ---
  ["energetico", "servicios_especializados"],
  ["energetico", "maquinaria_y_equipo"],
];

async function main() {
  for (const [sector, category] of DATA) {
    const slug = `${sector}:${category}`;
    await prisma.service.upsert({
      where: { slug },
      update: { sector, category, active: true },
      create: { id: crypto.randomUUID(), sector, category, slug, active: true },
    });
  }

  console.log("✅ Servicios insertados/actualizados correctamente");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
