// app/api/vendor/invitations/route.js
import "server-only";
import { NextResponse } from "next/server";
import { requireProviderGuard } from "@/lib/auth/role";
import { prisma } from "@/lib/clients/prisma";
import { getActiveEventId } from "@/lib/events/eventHelpers";
import { sendInvitationEmail } from "@/lib/email/invitation";

export const runtime = "nodejs";

// GET - Obtener slots disponibles del proveedor para invitar
export async function GET(req) {
    const guard = await requireProviderGuard();
    if (!guard.ok) {
        return NextResponse.json({ error: guard.error }, { status: guard.status });
    }

    const user = guard.user;
    const eventId = await getActiveEventId();

    if (!eventId) {
        return NextResponse.json({ slots: [], message: "No hay evento activo" });
    }

    // Get provider's profile
    const profile = await prisma.companyProfile.findUnique({
        where: { userId: user.id },
    });

    if (!profile) {
        return NextResponse.json({ slots: [], message: "Perfil no encontrado" });
    }

    // Get ALL slots for this provider (available and occupied)
    const offerings = await prisma.vendorOffering.findMany({
        where: { profileId: profile.id, eventId },
        include: {
            AvailabilitySlot: {
                where: {
                    isOpen: true,
                    startsAt: { gte: new Date() },
                },
                orderBy: { startsAt: "asc" },
            },
        },
    });

    // Flatten all slots with availability info
    const slots = offerings.flatMap((o) =>
        o.AvailabilitySlot.map((s) => ({
            id: s.id,
            startsAt: s.startsAt,
            endsAt: s.endsAt,
            catalogTag: o.catalogTag,
            capacity: s.capacity,
            booked: s.booked,
            isAvailable: s.booked === 0,
        }))
    ).sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));

    return NextResponse.json({ slots, profileId: profile.id });
}

// POST - Enviar invitación a un comprador
export async function POST(req) {
    const guard = await requireProviderGuard();
    if (!guard.ok) {
        return NextResponse.json({ error: guard.error }, { status: guard.status });
    }

    const user = guard.user;
    const body = await req.json();
    const { buyerId, slotId, message } = body;

    if (!buyerId || !slotId) {
        return NextResponse.json(
            { error: "Faltan campos requeridos" },
            { status: 400 }
        );
    }

    const eventId = await getActiveEventId();
    if (!eventId) {
        return NextResponse.json(
            { error: "No hay evento activo" },
            { status: 400 }
        );
    }

    // Get provider's profile
    const profile = await prisma.companyProfile.findUnique({
        where: { userId: user.id },
    });

    if (!profile) {
        return NextResponse.json(
            { error: "Perfil de proveedor no encontrado" },
            { status: 404 }
        );
    }

    // Validate the buyer exists and is a BUYER
    const buyer = await prisma.user.findUnique({
        where: { id: buyerId },
    });

    if (!buyer || buyer.role !== "BUYER") {
        return NextResponse.json(
            { error: "Comprador no encontrado" },
            { status: 404 }
        );
    }

    // Validate the slot exists and is available
    const slot = await prisma.availabilitySlot.findUnique({
        where: { id: slotId },
        include: {
            VendorOffering: true,
        },
    });

    if (!slot) {
        return NextResponse.json(
            { error: "Slot no encontrado" },
            { status: 404 }
        );
    }

    if (!slot.isOpen || slot.booked > 0) {
        return NextResponse.json(
            { error: "Este horario ya no está disponible" },
            { status: 409 }
        );
    }

    // Check if slot belongs to this provider
    if (slot.VendorOffering.profileId !== profile.id) {
        return NextResponse.json(
            { error: "Este horario no te pertenece" },
            { status: 403 }
        );
    }

    // Check if there's already a pending invitation for this buyer+slot
    const existingInvitation = await prisma.invitation.findFirst({
        where: {
            buyerId,
            slotId,
            status: "PENDING",
        },
    });

    if (existingInvitation) {
        return NextResponse.json(
            { error: "Ya existe una invitación pendiente para este comprador y horario" },
            { status: 409 }
        );
    }

    // Create the invitation
    const invitation = await prisma.invitation.create({
        data: {
            id: crypto.randomUUID(),
            eventId,
            vendorId: profile.id,
            buyerId,
            slotId,
            message: message || null,
            status: "PENDING",
        },
    });

    // Send email notification to the buyer
    try {
        await sendInvitationEmail({
            buyerEmail: buyer.email,
            buyerName: buyer.name,
            companyName: profile.companyName,
            slotStartsAt: slot.startsAt,
            slotEndsAt: slot.endsAt,
            message,
            invitationId: invitation.id,
        });
    } catch (emailErr) {
        console.error("Error sending invitation email:", emailErr);
        // Don't fail the request if email fails
    }

    return NextResponse.json({
        success: true,
        invitation: {
            id: invitation.id,
            status: invitation.status,
            createdAt: invitation.createdAt,
        },
    });
}

