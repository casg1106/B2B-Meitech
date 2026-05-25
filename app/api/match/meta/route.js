// app/api/match/meta/route.js
import "server-only";
import { requireSessionGuard } from "@/lib/auth/guard";
import { json, serverError } from "@/lib/core/http";
import { prisma } from "@/lib/clients/prisma";
import { getActiveEventId } from "@/lib/events/eventHelpers";

export const runtime = "nodejs";

/**
 * Conteos por catalogTag: proveedores distintos (mismo filtro que /api/match).
 */
export async function GET() {
  try {
    const { ok, res } = await requireSessionGuard();
    if (!ok) return res;

    const eventId = await getActiveEventId();
    if (!eventId) {
      return json({ tagCounts: {}, totalVendors: 0 });
    }

    const rows = await prisma.$queryRaw`
      SELECT vo."catalogTag" AS tag, COUNT(DISTINCT vo."profileId")::int AS cnt
      FROM "VendorOffering" vo
      INNER JOIN "CompanyProfile" cp ON cp.id = vo."profileId"
      INNER JOIN "User" u ON u.id = cp."userId"
      WHERE vo."eventId" = ${eventId}
        AND (
          u.role = 'EXHIBITOR'
          OR (u.role = 'EXTERNAL_VENDOR' AND u.subscribed = true)
        )
        AND u."profileOk" = true
      GROUP BY vo."catalogTag"
    `;

    const tagCounts = {};
    for (const row of rows) {
      if (row.tag) tagCounts[row.tag] = row.cnt;
    }

    const totalVendors = await prisma.companyProfile.count({
      where: {
        VendorOffering: { some: { eventId } },
        User: {
          OR: [
            { role: "EXHIBITOR" },
            { role: "EXTERNAL_VENDOR", subscribed: true },
          ],
          profileOk: true,
        },
      },
    });

    return json({ tagCounts, totalVendors });
  } catch (e) {
    return serverError(e);
  }
}
