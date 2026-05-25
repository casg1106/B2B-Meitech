// scripts/seedVendors.js
const { PrismaClient } = require("@prisma/client");
const crypto = require("crypto");
const prisma = new PrismaClient();

const VENDORS = [
  {
    email: "contacto@moldesindustriales.com",
    name: "Moldes Industriales SA",
    companyName: "Moldes Industriales SA de CV",
    address: "Av. Industrial 234",
    postalCode: "66050",
    city: "Monterrey",
    state: "Nuevo León",
    phone: "+52 81 8888 1234",
    sector: "automotriz",
    volume: "alto",
    catalogTags: ["moldes_de_inyeccion", "maquinaria_y_equipo"],
  },
  {
    email: "ventas@precisionsystems.mx",
    name: "Precision Systems",
    companyName: "Precision Systems de México",
    address: "Parque Industrial Norte 456",
    postalCode: "76220",
    city: "Querétaro",
    state: "Querétaro",
    phone: "+52 442 555 6789",
    sector: "electronica",
    volume: "medio",
    catalogTags: ["moldes_de_inyeccion", "servicios_especializados"],
  },
  {
    email: "info@aeromaq.com",
    name: "AeroMaq Componentes",
    companyName: "AeroMaq Componentes Aeroespaciales",
    address: "Blvd. Aeroespacial 789",
    postalCode: "66600",
    city: "Apodaca",
    state: "Nuevo León",
    phone: "+52 81 8333 4567",
    sector: "aeroespacial",
    volume: "alto",
    catalogTags: ["moldes_de_inyeccion", "servicios_especializados"],
  },
  {
    email: "contacto@meditech.mx",
    name: "MediTech Solutions",
    companyName: "MediTech Solutions México",
    address: "Parque Tecnológico 123",
    postalCode: "45019",
    city: "Zapopan",
    state: "Jalisco",
    phone: "+52 33 3888 9012",
    sector: "medico",
    volume: "medio",
    catalogTags: ["moldes_de_inyeccion", "maquinaria_y_equipo", "servicios_especializados"],
  },
  {
    email: "ventas@equipoindustrial.com",
    name: "Equipo Industrial del Bajío",
    companyName: "Equipo Industrial del Bajío SA",
    address: "Zona Industrial 567",
    postalCode: "37290",
    city: "León",
    state: "Guanajuato",
    phone: "+52 477 777 3456",
    sector: "automotriz",
    volume: "alto",
    catalogTags: ["maquinaria_y_equipo", "servicios_especializados"],
  },
  {
    email: "contacto@plasticomoldes.mx",
    name: "Plasticomoldes del Norte",
    companyName: "Plasticomoldes del Norte SA de CV",
    address: "Parque Industrial La Silla 890",
    postalCode: "66000",
    city: "Monterrey",
    state: "Nuevo León",
    phone: "+52 81 8222 5678",
    sector: "automotriz",
    volume: "medio",
    catalogTags: ["moldes_de_inyeccion"],
  },
  {
    email: "info@energyservices.mx",
    name: "Energy Services MX",
    companyName: "Energy Services México",
    address: "Av. Industria Energética 345",
    postalCode: "89339",
    city: "Tampico",
    state: "Tamaulipas",
    phone: "+52 833 222 8901",
    sector: "energetico",
    volume: "alto",
    catalogTags: ["servicios_especializados", "maquinaria_y_equipo"],
  },
  {
    email: "ventas@electronicsplus.com",
    name: "Electronics Plus",
    companyName: "Electronics Plus de México",
    address: "Parque Electrónico 678",
    postalCode: "45645",
    city: "Tlajomulco",
    state: "Jalisco",
    phone: "+52 33 3777 2345",
    sector: "electronica",
    volume: "medio",
    catalogTags: ["maquinaria_y_equipo", "servicios_especializados"],
  },
];

// Helper para crear slots de disponibilidad durante el evento
function generateSlots(vendorOfferingId, eventStartDate, eventEndDate) {
  const slots = [];
  
  const start = new Date(eventStartDate);
  const end = new Date(eventEndDate);
  
  // Iterar por cada día del evento
  const currentDate = new Date(start);
  currentDate.setHours(0, 0, 0, 0);
  
  while (currentDate <= end) {
    // Horarios de 9:00 a 17:00, slots de 1 hora
    for (let hour = 9; hour <= 16; hour++) {
      const startsAt = new Date(currentDate);
      startsAt.setHours(hour, 0, 0, 0);
      
      // Verificar que el slot esté dentro del rango del evento
      if (startsAt >= start && startsAt <= end) {
        const endsAt = new Date(startsAt);
        endsAt.setHours(hour + 1, 0, 0, 0);
        
        slots.push({
          id: crypto.randomUUID(),
          vendorId: vendorOfferingId,
          startsAt,
          endsAt,
          capacity: 1, // 1 lugar por horario
          booked: 0,
          isOpen: true,
        });
      }
    }
    
    // Siguiente día
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return slots;
}

async function main() {
  // 1. Asegurar que existe un evento activo
  let event = await prisma.event.findFirst({
    where: { isActive: true, isArchived: false },
  });

  if (!event) {
    console.log("📅 Creando evento de prueba...");
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 1); // Empezó ayer
    
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + 2); // Termina en 2 meses
    
    event = await prisma.event.create({
      data: {
        id: crypto.randomUUID(),
        name: "Expo Industrial 2025",
        slug: "expo-industrial-2025",
        startDate,
        endDate,
        location: "Centro de Convenciones Monterrey",
        description: "La expo industrial más importante del año",
        isActive: true,
        isArchived: false,
      },
    });
    console.log(`✅ Evento creado: ${event.name}`);
  } else {
    console.log(`📅 Usando evento existente: ${event.name}`);
  }

  // 2. Crear vendors
  console.log("\n👥 Creando empresas proveedoras...");
  
  for (const vendor of VENDORS) {
    // Crear usuario
    const user = await prisma.user.upsert({
      where: { email: vendor.email },
      update: {
        name: vendor.name,
        role: "EXHIBITOR",
        roleChosen: true,
        emailVerified: new Date(),
        subscribed: true,
        profileOk: true,
        eventId: event.id,
        updatedAt: new Date(),
      },
      create: {
        id: crypto.randomUUID(),
        email: vendor.email,
        name: vendor.name,
        role: "EXHIBITOR",
        roleChosen: true,
        emailVerified: new Date(),
        subscribed: true,
        profileOk: true,
        eventId: event.id,
        updatedAt: new Date(),
      },
    });

    // Crear perfil de empresa
    const profile = await prisma.companyProfile.upsert({
      where: { userId: user.id },
      update: {
        companyName: vendor.companyName,
        address: vendor.address,
        postalCode: vendor.postalCode,
        city: vendor.city,
        state: vendor.state,
        phone: vendor.phone,
        sector: vendor.sector,
        volume: vendor.volume,
      },
      create: {
        id: crypto.randomUUID(),
        userId: user.id,
        companyName: vendor.companyName,
        address: vendor.address,
        postalCode: vendor.postalCode,
        city: vendor.city,
        state: vendor.state,
        phone: vendor.phone,
        sector: vendor.sector,
        volume: vendor.volume,
      },
    });

    // Crear offerings y slots
    for (const catalogTag of vendor.catalogTags) {
      const offering = await prisma.vendorOffering.upsert({
        where: {
          eventId_profileId_catalogTag: {
            eventId: event.id,
            profileId: profile.id,
            catalogTag,
          },
        },
        update: {
          contactName: vendor.name,
          contactEmail: vendor.email,
          contactPhone: vendor.phone,
        },
        create: {
          id: crypto.randomUUID(),
          eventId: event.id,
          profileId: profile.id,
          catalogTag,
          contactName: vendor.name,
          contactEmail: vendor.email,
          contactPhone: vendor.phone,
        },
      });

      // Generar slots de disponibilidad durante las fechas del evento
      const slots = generateSlots(offering.id, event.startDate, event.endDate);
      
      // Eliminar slots existentes para este offering
      await prisma.availabilitySlot.deleteMany({
        where: { vendorId: offering.id },
      });
      
      // Crear nuevos slots
      if (slots.length > 0) {
        await prisma.availabilitySlot.createMany({
          data: slots,
        });
      }
      
      console.log(`  ✓ ${vendor.companyName} - ${catalogTag} (${slots.length} slots)`);
    }
  }

  console.log("\n✅ Seed completado exitosamente!");
  console.log(`\n📊 Resumen:`);
  console.log(`   - ${VENDORS.length} empresas creadas`);
  console.log(`   - Evento: ${event.name}`);
  console.log(`   - Fechas: ${event.startDate.toLocaleDateString("es-MX")} - ${event.endDate.toLocaleDateString("es-MX")}`);
  console.log(`   - Slots: Durante las fechas del evento, 9:00-17:00`);
}

main()
  .catch((e) => {
    console.error("❌ Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

