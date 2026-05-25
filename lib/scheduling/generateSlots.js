// lib/scheduling/generateSlots.js
import { prisma } from "@/lib/clients/prisma";
import crypto from "crypto";

// Configuración de slots
const SLOT_INTERVAL_MIN = 30; // Slots cada 30 minutos
const APPOINTMENT_DURATION_MIN = 25; // Duración de cada cita: 25 minutos
const DAY_START_HOUR = 9; // Hora de inicio (hora México)
const DAY_END_HOUR = 17; // Hora de fin (hora México, último slot a las 16:30)
const MEXICO_UTC_OFFSET = 6; // México Central = UTC-6

/**
 * Convierte una fecha y hora local de México a UTC
 * @param {Date} date - Fecha base
 * @param {number} hour - Hora en tiempo México (0-23)
 * @param {number} minute - Minutos
 * @returns {Date} - Fecha en UTC
 */
function toUTCFromMexicoTime(date, hour, minute = 0) {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();
  // Sumar el offset de México para convertir a UTC
  return new Date(Date.UTC(year, month, day, hour + MEXICO_UTC_OFFSET, minute, 0, 0));
}

/**
 * Genera slots de disponibilidad para un VendorOffering durante las fechas de un evento
 * - Slots cada 30 minutos
 * - Citas de 25 minutos (5 min de gracia entre citas)
 * - Horarios en zona horaria de México (UTC-6)
 */
export async function generateSlotsForOffering(offeringId, eventStartDate, eventEndDate) {
  const slots = [];
  
  const start = new Date(eventStartDate);
  const end = new Date(eventEndDate);
  
  // Iterar por cada día del evento
  const currentDate = new Date(start);
  currentDate.setUTCHours(0, 0, 0, 0);
  
  const endDateNormalized = new Date(end);
  endDateNormalized.setUTCHours(23, 59, 59, 999);
  
  while (currentDate <= endDateNormalized) {
    // Generar slots desde DAY_START_HOUR hasta DAY_END_HOUR (hora México)
    const dayStart = toUTCFromMexicoTime(currentDate, DAY_START_HOUR);
    const dayEnd = toUTCFromMexicoTime(currentDate, DAY_END_HOUR);
    
    let slotTime = new Date(dayStart);
    
    while (slotTime < dayEnd) {
      // Verificar que el slot esté dentro del rango del evento
      if (slotTime >= start && slotTime <= end) {
        const startsAt = new Date(slotTime);
        const endsAt = new Date(slotTime.getTime() + APPOINTMENT_DURATION_MIN * 60 * 1000);
        
        slots.push({
          id: crypto.randomUUID(),
          vendorId: offeringId,
          startsAt,
          endsAt,
          capacity: 1,
          booked: 0,
          isOpen: true,
        });
      }
      
      // Siguiente slot (cada 30 minutos)
      slotTime = new Date(slotTime.getTime() + SLOT_INTERVAL_MIN * 60 * 1000);
    }
    
    // Siguiente día
    currentDate.setUTCDate(currentDate.getUTCDate() + 1);
  }
  
  return slots;
}

/**
 * Regenera todos los slots para todos los offerings de un evento
 */
export async function regenerateSlotsForEvent(eventId) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    throw new Error("Evento no encontrado");
  }

  const offerings = await prisma.vendorOffering.findMany({
    where: { eventId },
  });

  console.log(`🔄 Regenerando slots para ${offerings.length} offerings...`);

  for (const offering of offerings) {
    // Eliminar slots existentes
    await prisma.availabilitySlot.deleteMany({
      where: { vendorId: offering.id },
    });

    // Generar nuevos slots
    const slots = await generateSlotsForOffering(
      offering.id,
      event.startDate,
      event.endDate
    );

    if (slots.length > 0) {
      await prisma.availabilitySlot.createMany({
        data: slots,
      });
    }
  }

  console.log(`✅ ${offerings.length} offerings actualizados con slots`);
  return offerings.length;
}

/**
 * Genera slots para los offerings de un perfil específico
 */
export async function generateSlotsForProfile(profileId, eventId) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    throw new Error("Evento no encontrado");
  }

  const offerings = await prisma.vendorOffering.findMany({
    where: { profileId, eventId },
  });

  for (const offering of offerings) {
    // Eliminar slots existentes para este offering
    await prisma.availabilitySlot.deleteMany({
      where: { vendorId: offering.id },
    });

    // Generar nuevos slots
    const slots = await generateSlotsForOffering(
      offering.id,
      event.startDate,
      event.endDate
    );

    if (slots.length > 0) {
      await prisma.availabilitySlot.createMany({
        data: slots,
      });
    }
  }

  return offerings.length;
}

