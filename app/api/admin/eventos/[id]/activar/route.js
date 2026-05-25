import { NextResponse } from "next/server";
import { requireAdminGuard } from "@/lib/auth/guard";
import { prisma } from "@/lib/clients/prisma";
import { regenerateSlotsForEvent } from "@/lib/scheduling/generateSlots";

export async function POST(req, { params }) {
    const guard = await requireAdminGuard();
    if (!guard.ok) {
        return NextResponse.json(
            { error: guard.error },
            { status: guard.status }
        );
    }

    const { id } = await params;

    // Deactivate all other events
    await prisma.event.updateMany({
        where: { isActive: true },
        data: { isActive: false },
    });

    // Activate this event
    const event = await prisma.event.update({
        where: { id },
        data: {
            isActive: true,
            isArchived: false,
            updatedAt: new Date(),
        },
    });

    // 🔄 Regenerar slots automáticamente para todos los proveedores del evento
    try {
        await regenerateSlotsForEvent(event.id);
        console.log(`✅ Slots regenerados para evento: ${event.name}`);
    } catch (error) {
        console.error("Error regenerando slots:", error);
        // No bloqueamos la activación del evento si falla la generación de slots
    }

    return NextResponse.json({ event });
}

