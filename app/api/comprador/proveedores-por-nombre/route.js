// app/api/comprador/proveedores-por-nombre/route.js
import "server-only";
import { NextResponse } from "next/server";
import { requireSessionGuard } from "@/lib/auth/guard";
import { prisma } from "@/lib/clients/prisma";
import { getActiveEventId } from "@/lib/events/eventHelpers";

export const runtime = "nodejs";

function profileToVendorCard(profile, offerings) {
  if (!offerings?.length) return null;
  const mainOffering = offerings[0];
  const tags = [...new Set(offerings.map((o) => o.catalogTag))];
  return {
    vendorOfferingId: mainOffering.id,
    profileId: profile.id,
    companyName: profile.companyName,
    city: profile.city,
    state: profile.state,
    sector: profile.sector,
    volume: profile.volume ?? undefined,
    phone: profile.phone,
    contactName: mainOffering.contactName,
    contactEmail: mainOffering.contactEmail,
    contactPhone: mainOffering.contactPhone,
    tags,
    score: 0,
  };
}

/** POST { q: string } — proveedores del evento activo cuyo nombre de empresa coincide (mismo universo que match). */
export async function POST(req) {
  const { ok, res } = await requireSessionGuard();
  if (!ok) return res;

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ vendors: [] }, { status: 200 });
  }

  const raw = typeof body?.q === "string" ? body.q.trim() : "";
  if (raw.length < 2 || raw.length > 80) {
    return NextResponse.json({ vendors: [] });
  }

  const eventId = await getActiveEventId();
  if (!eventId) {
    return NextResponse.json({ vendors: [] });
  }

  const profiles = await prisma.companyProfile.findMany({
    where: {
      companyName: { contains: raw, mode: "insensitive" },
      // Sin profileOk: un expositor puede aparecer en admin y en el evento antes de
      // completar verificación; el match principal sigue exigiendo profileOk en /api/match.
      User: {
        OR: [
          { role: "EXHIBITOR" },
          { role: "EXTERNAL_VENDOR", subscribed: true },
        ],
      },
      VendorOffering: {
        some: { eventId },
      },
    },
    include: {
      VendorOffering: {
        where: { eventId },
      },
    },
    take: 30,
    orderBy: { companyName: "asc" },
  });

  const vendors = [];
  for (const p of profiles) {
    const card = profileToVendorCard(p, p.VendorOffering);
    if (card) vendors.push(card);
  }

  return NextResponse.json({ vendors });
}
