import { NextResponse } from "next/server";
import { requireAdminGuard } from "@/lib/auth/guard";
import { prisma } from "@/lib/clients/prisma";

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

    const user = await prisma.user.findUnique({
        where: { id },
        select: { id: true },
    });

    if (!user) {
        return NextResponse.json(
            { error: "Usuario no encontrado" },
            { status: 404 }
        );
    }

    const companyData = {
        companyName: body.companyName,
        address: body.address || null,
        postalCode: body.postalCode || null,
        city: body.city || null,
        state: body.state || null,
        phone: body.phone || null,
        sector: body.sector || null,
        volume: body.volume || null,
    };

    const profile = await prisma.companyProfile.upsert({
        where: { userId: id },
        update: companyData,
        create: {
            id: crypto.randomUUID(),
            userId: id,
            ...companyData,
        },
    });

    return NextResponse.json({ profile });
}

