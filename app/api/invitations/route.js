// app/api/invitations/route.js
import "server-only";
import { NextResponse } from "next/server";
import { requireSessionGuard } from "@/lib/auth/guard";
import { prisma } from "@/lib/clients/prisma";
import { getActiveEventId } from "@/lib/events/eventHelpers";

export const runtime = "nodejs";

// GET - Obtener invitaciones pendientes para el comprador logueado
export async function GET() {
    const { ok, session, res } = await requireSessionGuard();
    if (!ok) return res;

    const email = session.user.email.toLowerCase();

    // Get user
    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        return NextResponse.json({ invitations: [] });
    }

    const eventId = await getActiveEventId();
    if (!eventId) {
        return NextResponse.json({ invitations: [] });
    }

    // Get pending invitations for this buyer
    const invitations = await prisma.invitation.findMany({
        where: {
            buyerId: user.id,
            eventId,
            status: "PENDING",
        },
        include: {
            CompanyProfile: {
                select: {
                    id: true,
                    companyName: true,
                    city: true,
                    state: true,
                    sector: true,
                    User: {
                        select: {
                            name: true,
                            email: true,
                        },
                    },
                },
            },
            AvailabilitySlot: {
                select: {
                    id: true,
                    startsAt: true,
                    endsAt: true,
                    VendorOffering: {
                        select: {
                            catalogTag: true,
                        },
                    },
                },
            },
        },
        orderBy: { createdAt: "desc" },
    });

    // Format the response
    const formattedInvitations = invitations.map((inv) => ({
        id: inv.id,
        message: inv.message,
        createdAt: inv.createdAt,
        vendor: {
            id: inv.CompanyProfile.id,
            companyName: inv.CompanyProfile.companyName,
            city: inv.CompanyProfile.city,
            state: inv.CompanyProfile.state,
            sector: inv.CompanyProfile.sector,
            contactName: inv.CompanyProfile.User?.name,
            contactEmail: inv.CompanyProfile.User?.email,
        },
        slot: {
            id: inv.AvailabilitySlot.id,
            startsAt: inv.AvailabilitySlot.startsAt,
            endsAt: inv.AvailabilitySlot.endsAt,
            catalogTag: inv.AvailabilitySlot.VendorOffering?.catalogTag,
        },
    }));

    return NextResponse.json({ invitations: formattedInvitations });
}

