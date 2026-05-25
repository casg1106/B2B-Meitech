// app/api/vendors/[id]/slots/route.js
import { NextResponse } from "next/server";
import { prisma } from "@/lib/clients/prisma";

export const runtime = "nodejs";

export async function GET(_req, ctx) {
  const { id } = await ctx.params;

  if (!id) {
    return NextResponse.json({ error: "Falta vendorId" }, { status: 400 });
  }

  const now = new Date();
  
  // Devolver TODOS los slots (futuros), incluyendo ocupados
  const slots = await prisma.availabilitySlot.findMany({
    where: { 
      vendorId: id, 
      isOpen: true, 
      startsAt: { gt: now } 
    },
    orderBy: { startsAt: "asc" },
    take: 100,
  });

  const data = slots.map((s) => ({
    id: s.id,
    startsAt: s.startsAt,
    endsAt: s.endsAt,
    capacity: s.capacity,
    booked: s.booked,
    available: Math.max(0, s.capacity - s.booked),
    isAvailable: s.capacity - s.booked > 0,
  }));

  return NextResponse.json({ ok: true, slots: data });
}
