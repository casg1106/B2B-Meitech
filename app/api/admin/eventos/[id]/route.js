import { NextResponse } from "next/server";
import { requireAdminGuard } from "@/lib/auth/guard";
import { prisma } from "@/lib/clients/prisma";
import { regenerateSlotsForEvent } from "@/lib/scheduling/generateSlots";

export async function PATCH(req, { params }) {
    const guard = await requireAdminGuard();
    if (!guard.ok) {
        return NextResponse.json(
            { error: guard.error },
            { status: guard.status }
        );
    }

    const { id } = await params;
    const body = await req.json();

    const updateData = {};
    const datesChanged = body.startDate !== undefined || body.endDate !== undefined;

    if (body.name !== undefined) updateData.name = body.name;
    if (body.slug !== undefined) updateData.slug = body.slug;
    if (body.startDate !== undefined)
        updateData.startDate = new Date(body.startDate);
    if (body.endDate !== undefined) updateData.endDate = new Date(body.endDate);
    if (body.location !== undefined) updateData.location = body.location;
    if (body.description !== undefined) updateData.description = body.description;

    updateData.updatedAt = new Date();

    const event = await prisma.event.update({
        where: { id },
        data: updateData,
    });

    // 🔄 Si cambió las fechas Y el evento está activo, regenerar slots
    if (datesChanged && event.isActive) {
        try {
            await regenerateSlotsForEvent(event.id);
            console.log(`✅ Slots regenerados por cambio de fechas: ${event.name}`);
        } catch (error) {
            console.error("Error regenerando slots:", error);
            // No bloqueamos la actualización si falla la generación de slots
        }
    }

    return NextResponse.json({ event });
}

export async function DELETE(req, { params }) {
    const guard = await requireAdminGuard();
    if (!guard.ok) {
        return NextResponse.json(
            { error: guard.error },
            { status: guard.status }
        );
    }

    const { id } = await params;

    // Check if event has data
    const event = await prisma.event.findUnique({
        where: { id },
        include: {
            _count: {
                select: {
                    Users: true,
                    VendorOfferings: true,
                    Responses: true,
                    Appointments: true,
                },
            },
        },
    });

    if (!event) {
        return NextResponse.json(
            { error: "Evento no encontrado" },
            { status: 404 }
        );
    }

    const hasData =
        event._count.Users > 0 ||
        event._count.VendorOfferings > 0 ||
        event._count.Responses > 0 ||
        event._count.Appointments > 0;

    if (hasData) {
        return NextResponse.json(
            {
                error:
                    "No se puede eliminar un evento con datos. Archívalo en su lugar.",
            },
            { status: 400 }
        );
    }

    await prisma.event.delete({
        where: { id },
    });

    return NextResponse.json({ success: true });
}

