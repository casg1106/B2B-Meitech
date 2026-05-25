// lib/repos/perfilesRepo.js
import { prisma } from "@/lib/clients/prisma";
import { getActiveEventId } from "@/lib/events/eventHelpers";

// "Moldes de inyección" -> "moldes_de_inyeccion"
function toTag(str = "") {
  return String(str)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
}

export async function saveCompanyProfileRow({
  email,
  empresa,
  direccion = "",
  cp = "",
  ciudad = "",
  estado = "",
  telefono = "",
  sector, // mantengo tu nombre de campo
  productosServicios = [], // array de strings elegidos en el form
  volumen,
  details,
}) {
  const detailsVal = details != null && String(details).trim() ? String(details).trim().slice(0, 1000) : null;

  // 1) Asegura user
  const user = await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    update: {},
    create: { 
      id: crypto.randomUUID(),
      email: email.toLowerCase(),
      updatedAt: new Date(),
    },
  });

  // 2) Upsert de CompanyProfile (tu esquema usa userId como unique)
  const profile = await prisma.companyProfile.upsert({
    where: { userId: user.id },
    update: {
      companyName: empresa,
      address: direccion,
      postalCode: cp,
      city: ciudad,
      state: estado,
      phone: telefono,
      sector, // OJO: si tu modelo usa "industry" cámbialo aquí
      volume: volumen,
      details: detailsVal,
    },
    create: {
      id: crypto.randomUUID(),
      userId: user.id,
      companyName: empresa,
      address: direccion,
      postalCode: cp,
      city: ciudad,
      state: estado,
      phone: telefono,
      sector,
      volume: volumen,
      details: detailsVal,
    },
  });

  // 3) Sincroniza VendorOffering: estrategia REPLACE
  const profileId = profile.id;
  
  // Get active event
  const eventId = await getActiveEventId();
  if (!eventId) {
    throw new Error("No hay un evento activo");
  }

  // borra ofertas anteriores del perfil para este evento
  await prisma.vendorOffering.deleteMany({ 
    where: { profileId, eventId } 
  });

  // normaliza a tags de catálogo
  const tags = Array.from(
    new Set(productosServicios.map((s) => toTag(s)).filter(Boolean))
  );

  if (tags.length) {
    await prisma.vendorOffering.createMany({
      data: tags.map((catalogTag) => ({ 
        id: crypto.randomUUID(),
        profileId, 
        catalogTag,
        eventId, // Associate with active event
      })),
    });

    // Generar slots automáticamente para los nuevos offerings
    try {
      const { generateSlotsForProfile } = await import("@/lib/scheduling/generateSlots");
      await generateSlotsForProfile(profileId, eventId);
    } catch (e) {
      console.warn("[perfilesRepo] Error generando slots:", e?.message);
      // No bloqueamos el registro si falla la generación de slots
    }
  }

  return profile;
}

// (Opcional) si quieres reconstruir productosServicios leyendo VendorOffering
export async function getCompanyProfileByEmail(email) {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: {
      profile: true,
    },
  });
  if (!user?.profile) return null;

  // Get active event to filter offerings
  const eventId = await getActiveEventId();
  
  const offerings = await prisma.vendorOffering.findMany({
    where: { 
      profileId: user.profile.id,
      eventId: eventId || undefined, // Filter by event if exists
    },
    select: { catalogTag: true },
  });

  return {
    email: user.email,
    empresa: user.profile.companyName,
    direccion: user.profile.address,
    cp: user.profile.postalCode,
    ciudad: user.profile.city,
    estado: user.profile.state,
    telefono: user.profile.phone,
    sector: user.profile.sector, // o industry si así está
    // devolvemos los tags tal cual; si quieres “bonitos”, formatearlos:
    productosServicios: offerings.map((o) => o.catalogTag),
    volumen: user.profile.volume,
  };
}
