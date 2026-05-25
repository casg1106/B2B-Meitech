// app/api/vendor/slots/bulk/route.js
import { NextResponse } from "next/server";
import { prisma } from "@/lib/clients/prisma";
import { requireProviderGuard } from "@/lib/auth/role"; // <- ojo: singular

export const runtime = "nodejs";

function* timeSlices(start, end, stepMin, breakStart = null, breakEnd = null) {
  const ms = (min) => min * 60 * 1000;
  let t = new Date(start);
  while (t < end) {
    const sliceStart = new Date(t);
    const sliceEnd = new Date(t.getTime() + ms(stepMin));
    if (sliceEnd > end) break;

    const inBreak =
      breakStart &&
      breakEnd &&
      ((sliceStart >= breakStart && sliceStart < breakEnd) ||
        (sliceEnd > breakStart && sliceEnd <= breakEnd));
    if (!inBreak) yield [sliceStart, sliceEnd];
    t = sliceEnd;
  }
}

export async function POST(req) {
  const guard = await requireProviderGuard();
  if (!guard.ok)
    return NextResponse.json({ error: guard.error }, { status: guard.status });

  const {
    days,
    stepMinutes = 20,
    breakHour,
    breakMinutes = 60,
    capacity = 1,
    tags = [],
  } = await req.json().catch(() => ({}));

  // Validaciones mínimas
  if (!Array.isArray(days) || days.length === 0)
    return NextResponse.json({ error: "days requerido" }, { status: 400 });
  if (!Array.isArray(tags) || tags.length === 0)
    return NextResponse.json({ error: "tags requerido" }, { status: 400 });

  // Perfil del proveedor
  const profile = await prisma.companyProfile.findUnique({
    where: { userId: guard.user.id },
  });
  if (!profile)
    return NextResponse.json(
      { error: "Perfil no encontrado" },
      { status: 409 }
    );

  // Upsert offerings para cada tag
  const offerings = [];
  for (const catalogTag of tags) {
    const o = await prisma.vendorOffering.upsert({
      where: { profile_catalog_unique: { profileId: profile.id, catalogTag } },
      update: {},
      create: { profileId: profile.id, catalogTag },
    });
    offerings.push(o);
  }

  // Construye slots para cada día y offering
  const created = [];
  for (const d of days) {
    const day = new Date(d.date); // "2026-04-14"
    const [sh, sm] = d.start.split(":").map(Number); // "10:30"
    const [eh, em] = d.end.split(":").map(Number); // "18:00"
    const start = new Date(day);
    start.setHours(sh, sm, 0, 0);
    const end = new Date(day);
    end.setHours(eh, em, 0, 0);

    let bStart = null,
      bEnd = null;
    if (breakHour) {
      const [bh, bm = 0] = breakHour.split(":").map(Number); // ej "14:00"
      bStart = new Date(day);
      bStart.setHours(bh, bm, 0, 0);
      bEnd = new Date(bStart.getTime() + breakMinutes * 60 * 1000);
    }

    for (const off of offerings) {
      for (const [s, e] of timeSlices(start, end, stepMinutes, bStart, bEnd)) {
        const slot = await prisma.availabilitySlot.create({
          data: {
            vendorId: off.id,
            startsAt: s,
            endsAt: e,
            capacity: Math.max(1, capacity),
          },
        });
        created.push(slot.id);
      }
    }
  }

  return NextResponse.json({ ok: true, count: created.length });
}
