import { NextResponse } from "next/server";
import { requireAdminGuard } from "@/lib/auth/guard";
import { prisma } from "@/lib/clients/prisma";

export async function POST(req, { params }) {
    const guard = await requireAdminGuard();
    if (!guard.ok) {
        return NextResponse.json(
            { error: guard.error },
            { status: guard.status }
        );
    }

    const { id } = await params;

    // Can't archive the active event
    const event = await prisma.event.findUnique({
        where: { id },
    });

    if (!event) {
        return NextResponse.json(
            { error: "Evento no encontrado" },
            { status: 404 }
        );
    }

    if (event.isActive) {
        return NextResponse.json(
            { error: "No se puede archivar el evento activo" },
            { status: 400 }
        );
    }

    const updated = await prisma.event.update({
        where: { id },
        data: {
            isArchived: true,
            updatedAt: new Date(),
        },
    });

    return NextResponse.json({ event: updated });
}

