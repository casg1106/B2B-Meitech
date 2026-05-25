// app/api/vendor/leads/route.js
import "server-only";
import { requireProviderGuard } from "@/lib/auth/role";
import { json, serverError } from "@/lib/core/http";
import { prisma } from "@/lib/clients/prisma";
import { getActiveEventId } from "@/lib/events/eventHelpers";

export const runtime = "nodejs";

export async function GET() {
  try {
    // 1) Require provider role (EXTERNAL_VENDOR or EXHIBITOR)
    const guard = await requireProviderGuard();
    if (!guard.ok) {
      return json({ error: guard.error }, { status: guard.status });
    }

    const user = guard.user;

    // 2) Get active event
    const eventId = await getActiveEventId();
    if (!eventId) {
      return json({ leads: [], message: "No hay evento activo" });
    }

    // 3) Get the vendor's company profile and offerings
    const profile = await prisma.companyProfile.findUnique({
      where: { userId: user.id },
      include: {
        VendorOffering: {
          where: { eventId },
        },
      },
    });

    if (!profile || profile.VendorOffering.length === 0) {
      return json({ 
        leads: [], 
        message: "No tienes servicios registrados para el evento actual" 
      });
    }

    // 4) Get the tags from vendor offerings
    const vendorTags = profile.VendorOffering.map((o) => o.catalogTag);

    // 5) Find Responses from buyers that match these tags
    // Match by process field (which corresponds to catalogTag)
    const responses = await prisma.response.findMany({
      where: {
        eventId,
        process: { in: vendorTags },
        userId: { not: null },
        User: {
          role: "BUYER",
        },
      },
      include: {
        User: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
        ResponseTop: {
          orderBy: { rank: "asc" },
          take: 3,
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50, // Limit results
    });

    // 6) Group by user to avoid duplicates and aggregate info
    const leadsMap = new Map();

    for (const response of responses) {
      const userId = response.userId;
      
      if (!leadsMap.has(userId)) {
        leadsMap.set(userId, {
          id: userId,
          name: response.User?.name || "Comprador anónimo",
          industry: response.industry,
          process: response.process,
          volume: response.volume,
          location: response.location,
          certified: response.certified,
          details: response.details ?? undefined,
          matchCount: 1,
          lastInteraction: response.createdAt,
          matchingTags: [response.process],
        });
      } else {
        const lead = leadsMap.get(userId);
        lead.matchCount += 1;
        if (response.createdAt > lead.lastInteraction) {
          lead.lastInteraction = response.createdAt;
          lead.details = response.details ?? undefined;
        }
        if (!lead.matchingTags.includes(response.process)) {
          lead.matchingTags.push(response.process);
        }
      }
    }

    // 7) Convert to array and sort by match count
    const leads = Array.from(leadsMap.values())
      .sort((a, b) => b.matchCount - a.matchCount)
      .slice(0, 20); // Top 20 leads

    return json({
      leads,
      vendorTags,
      totalResponses: responses.length,
    });
  } catch (e) {
    return serverError(e);
  }
}

