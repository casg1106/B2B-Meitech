import { NextResponse } from "next/server";
import { prisma } from "@/lib/clients/prisma";

export const runtime = "nodejs";

export async function GET(req, { params }) {
  const id = params?.id;
  if (!id)
    return NextResponse.json({ error: "Falta vendorId" }, { status: 400 });

  const url = new URL(req.url);
  const limit = Math.max(
    1,
    Math.min(Number(url.searchParams.get("limit")) || 50, 200)
  );

  // Solo slots del evento (2026-04-14 y 2026-04-15)
  const from = new Date("2026-04-14T00:00:00");
  const to = new Date("2026-04-16T00:00:00"); // exclusivo

  const slots = await prisma.availabilitySlot.findMany({
    where: {
      vendorId: id,
      isOpen: true,
      startsAt: { gte: from, lt: to },
    },
    orderBy: { startsAt: "asc" },
    take: limit,
  });

  const data = slots.map((s) => ({
    id: s.id,
    startsAt: s.startsAt,
    endsAt: s.endsAt,
    capacity: s.capacity,
    booked: s.booked,
    available: Math.max(0, s.capacity - s.booked),
  }));

  return NextResponse.json({ ok: true, slots: data });
}
