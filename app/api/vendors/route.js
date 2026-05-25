import { NextResponse } from "next/server";
import { prisma } from "@/lib/clients/prisma";

export const runtime = "nodejs";

export async function GET(req) {
  const tag = new URL(req.url).searchParams.get("tag");
  if (!tag) return NextResponse.json({ error: "Falta tag" }, { status: 400 });

  const offerings = await prisma.vendorOffering.findMany({
    where: {
      catalogTag: tag,
      profile: {
        user: {
          // expositores siempre, proveedores externos solo si pagan
          OR: [
            { role: "EXHIBITOR" },
            { role: "EXTERNAL_VENDOR", subscribed: true },
          ],
          profileOk: true, // si quieres exigir perfil completo
        },
      },
    },
    include: { profile: { include: { user: true } } },
    orderBy: { id: "asc" },
  });

  const vendors = offerings.map((o) => ({
    id: o.id,
    company: o.profile.companyName,
    contactName: o.contactName,
    contactEmail: o.contactEmail,
    contactPhone: o.contactPhone,
  }));

  return NextResponse.json({ ok: true, vendors });
}
