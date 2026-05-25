// lib/scheduling/slots.js
import { prisma } from "@/lib/clients/prisma";
import crypto from "crypto";

const SLOT_INTERVAL_MIN = 30; // Slots cada 30 minutos
const APPOINTMENT_DURATION_MIN = 25; // Duración de cita: 25 minutos (5 min gracia)
const BREAK_START = { h: 14, m: 0 }; // 14:00
const BREAK_MIN = 60; // 60 minutos de pausa

// Convierte una fecha/hora local de CDMX a UTC
function toUTCFromMX(dateStr, hh, mm) {
  const [Y, M, D] = dateStr.split("-").map(Number);
  // MX (CDMX) fijo a UTC-6 para este evento
  const utcMs = Date.UTC(Y, M - 1, D, hh + 6, mm, 0, 0);
  return new Date(utcMs);
}

function* timeSlices({ dateStr, startHHMM, endHHMM }) {
  const [sh, sm] = startHHMM.split(":").map(Number);
  const [eh, em] = endHHMM.split(":").map(Number);

  // Construye bordes del día en UTC a partir de hora local MX
  const start = toUTCFromMX(dateStr, sh, sm);
  const end = toUTCFromMX(dateStr, eh, em);

  const breakStart = toUTCFromMX(dateStr, BREAK_START.h, BREAK_START.m);
  const breakEnd = new Date(breakStart.getTime() + BREAK_MIN * 60 * 1000);

  for (let t = new Date(start); ; ) {
    const s = new Date(t);
    // Duración de la cita: 25 minutos
    const e = new Date(t.getTime() + APPOINTMENT_DURATION_MIN * 60 * 1000);
    
    // Verificar que el slot no exceda el horario de fin
    if (s.getTime() + SLOT_INTERVAL_MIN * 60 * 1000 > end.getTime()) break;

    const inBreak = s < breakEnd && e > breakStart;
    if (!inBreak) yield { startsAt: s, endsAt: e };

    // Siguiente slot cada 30 minutos
    t = new Date(t.getTime() + SLOT_INTERVAL_MIN * 60 * 1000);
  }
}

/**
 * Publica slots para cada tag/oferta de un perfil:
 * - 14 abril: 10:30–18:00 (pausa 14:00–15:00)
 * - 15 abril: 10:00–18:00 (pausa 14:00–15:00)
 * - Slots cada 30 minutos, citas de 25 minutos (5 min gracia)
 */
export async function publishDefaultSlotsForProfile({
  profileId,
  tags,
  capacity = 1,
}) {
  // Asegura VendorOffering por tag
  const offerings = [];
  for (const catalogTag of tags) {
    const off = await prisma.vendorOffering.upsert({
      where: { profileId_catalogTag: { profileId, catalogTag } },
      update: {},
      create: { 
        id: crypto.randomUUID(),
        profileId, 
        catalogTag,
      },
    });
    offerings.push(off);
  }

  const windows = [
    { dateStr: "2026-04-14", startHHMM: "10:30", endHHMM: "18:00" },
    { dateStr: "2026-04-15", startHHMM: "10:00", endHHMM: "18:00" },
  ];

  for (const off of offerings) {
    const data = [];
    for (const w of windows) {
      for (const s of timeSlices(w)) {
        data.push({
          id: crypto.randomUUID(),
          vendorId: off.id,
          startsAt: s.startsAt,
          endsAt: s.endsAt,
          capacity: Math.max(1, capacity),
          isOpen: true,
        });
      }
    }
    if (data.length) {
      try {
        await prisma.availabilitySlot.createMany({ data }); // sin skipDuplicates (SQLite)
      } catch (e) {
        // P2002 = unique constraint failed (ya existían) -> ignoramos
        if (e.code !== "P2002") throw e;
      }
    }
  }
}
