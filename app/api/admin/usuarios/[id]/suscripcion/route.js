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

    const user = await prisma.user.findUnique({
        where: { id },
        select: { subscribed: true, role: true },
    });

    if (!user) {
        return NextResponse.json(
            { error: "Usuario no encontrado" },
            { status: 404 }
        );
    }

    const updated = await prisma.user.update({
        where: { id },
        data: {
            subscribed: !user.subscribed,
            updatedAt: new Date(),
        },
        select: {
            id: true,
            subscribed: true,
        },
    });

    return NextResponse.json({ user: updated });
}

