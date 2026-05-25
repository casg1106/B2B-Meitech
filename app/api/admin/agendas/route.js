import { NextResponse } from "next/server";
import { requireAdminGuard } from "@/lib/auth/guard";
import { prisma } from "@/lib/clients/prisma";
import { getActiveEventId } from "@/lib/events/eventHelpers";
import { regenerateSlotsForEvent } from "@/lib/scheduling/generateSlots";

export async function GET() {
    const guard = await requireAdminGuard();
    if (!guard.ok) {
        return NextResponse.json(
            { error: guard.error },
            { status: guard.status }
        );
    }

    const eventId = await getActiveEventId();
    if (!eventId) {
        return NextResponse.json({ 
            providers: [],
            message: "No hay evento activo" 
        });
    }

    // Get all providers with their offerings, slots, and appointments
    const providers = await prisma.companyProfile.findMany({
        where: {
            User: {
                role: { in: ["EXTERNAL_VENDOR", "EXHIBITOR"] },
                profileOk: true,
            },
        },
        include: {
            User: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    subscribed: true,
                },
            },
            VendorOffering: {
                where: { eventId },
                include: {
                    AvailabilitySlot: {
                        orderBy: { startsAt: "asc" },
                        include: {
                            Appointment: true,
                        },
                    },
                },
            },
        },
        orderBy: { companyName: "asc" },
    });

    // Calculate stats for each provider
    const providersWithStats = providers.map((provider) => {
        let totalSlots = 0;
        let bookedSlots = 0;
        let appointments = [];
        let slots = [];

        provider.VendorOffering.forEach((offering) => {
            offering.AvailabilitySlot.forEach((slot) => {
                totalSlots++;
                const isBooked = slot.booked > 0;
                if (isBooked) bookedSlots++;
                
                // Add slot to the slots array
                slots.push({
                    id: slot.id,
                    startsAt: slot.startsAt,
                    endsAt: slot.endsAt,
                    capacity: slot.capacity,
                    booked: slot.booked,
                    isBooked,
                    catalogTag: offering.catalogTag,
                });
                
                slot.Appointment.forEach((apt) => {
                    appointments.push({
                        ...apt,
                        slotId: slot.id,
                        slotStartsAt: slot.startsAt,
                        slotEndsAt: slot.endsAt,
                        catalogTag: offering.catalogTag,
                    });
                });
            });
        });

        return {
            id: provider.id,
            companyName: provider.companyName,
            user: provider.User,
            totalSlots,
            bookedSlots,
            availableSlots: totalSlots - bookedSlots,
            slots: slots.sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt)),
            appointments: appointments.sort(
                (a, b) => new Date(a.slotStartsAt) - new Date(b.slotStartsAt)
            ),
        };
    });

    return NextResponse.json({ providers: providersWithStats, eventId });
}

// POST - Reset all availability (delete appointments and regenerate slots)
export async function POST(req) {
    const guard = await requireAdminGuard();
    if (!guard.ok) {
        return NextResponse.json(
            { error: guard.error },
            { status: guard.status }
        );
    }

    const body = await req.json();
    const { action } = body;

    if (action !== "reset") {
        return NextResponse.json(
            { error: "Acción no válida" },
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

    try {
        // 1. Delete all appointments for the active event
        const deletedAppointments = await prisma.appointment.deleteMany({
            where: { eventId },
        });

        // 2. Delete all invitations for the active event
        const deletedInvitations = await prisma.invitation.deleteMany({
            where: { eventId },
        });

        // 3. Delete all slots for offerings in this event
        const offerings = await prisma.vendorOffering.findMany({
            where: { eventId },
            select: { id: true },
        });
        const offeringIds = offerings.map((o) => o.id);

        const deletedSlots = await prisma.availabilitySlot.deleteMany({
            where: { vendorId: { in: offeringIds } },
        });

        // 4. Regenerate all slots
        const regeneratedCount = await regenerateSlotsForEvent(eventId);

        return NextResponse.json({
            success: true,
            deletedAppointments: deletedAppointments.count,
            deletedInvitations: deletedInvitations.count,
            deletedSlots: deletedSlots.count,
            regeneratedOfferings: regeneratedCount,
        });
    } catch (error) {
        console.error("Error resetting availability:", error);
        return NextResponse.json(
            { error: "Error al reiniciar disponibilidad" },
            { status: 500 }
        );
    }
}

