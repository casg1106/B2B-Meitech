// app/api/debug/publish-for-email/route.js
import { NextResponse } from "next/server";
import { prisma } from "@/lib/clients/prisma";
import { publishDefaultSlotsForProfile } from "@/lib/scheduling/slots";

export async function GET(req) {
  const url = new URL(req.url);
  const email = (url.searchParams.get("email") || "").toLowerCase().trim();
  if (!email) {
    return NextResponse.json({ error: "Falta ?email=" }, { status: 400 });
  }

  // 1) busca el usuario y su perfil
  const user = await prisma.user.findUnique({
    where: { email },
    include: { profile: true },
  });
  if (!user?.profile) {
    return NextResponse.json(
      { error: "Perfil no encontrado" },
      { status: 404 }
    );
  }

  // 2) lee los tags desde VendorOffering (si no hay, intenta desde servicios del perfil)
  let tags = [];
  const offs = await prisma.vendorOffering.findMany({
    where: { profileId: user.profile.id },
    select: { catalogTag: true },
  });
  tags = offs.map((o) => o.catalogTag);

  if (!tags.length) {
    // si no tienes VendorOffering, no hay cómo publicar disponibilidad por categoría
    return NextResponse.json(
      { error: "Perfil sin VendorOffering/tags" },
      { status: 409 }
    );
  }

  // 3) publica (maneja duplicados internamente)
  await publishDefaultSlotsForProfile({
    profileId: user.profile.id,
    tags,
    capacity: 1,
  });

  // 4) regresa conteo
  const count = await prisma.availabilitySlot.count({
    where: { vendor: { profileId: user.profile.id } },
  });

  return NextResponse.json({
    ok: true,
    email,
    profileId: user.profile.id,
    tags,
    slotsTotal: count,
  });
}
