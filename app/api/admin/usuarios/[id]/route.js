import { NextResponse } from "next/server";
import { requireAdminGuard } from "@/lib/auth/guard";
import { prisma } from "@/lib/clients/prisma";
import { normalizeRole } from "@/lib/auth/role";
import { normalizeRegistrationSegment } from "@/lib/auth/registrationSegment";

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

    if (body.name !== undefined) updateData.name = body.name;
    if (body.email !== undefined) updateData.email = body.email.toLowerCase().trim();
    if (body.role !== undefined) updateData.role = normalizeRole(body.role);
    if (body.subscribed !== undefined) updateData.subscribed = !!body.subscribed;
    if (body.profileOk !== undefined) updateData.profileOk = !!body.profileOk;
    if (body.emailVerified !== undefined) {
        updateData.emailVerified = body.emailVerified ? new Date() : null;
    }
    if (body.registrationSegment !== undefined) {
        const raw = body.registrationSegment;
        if (raw === "" || raw === null) {
            updateData.registrationSegment = null;
        } else {
            const seg = normalizeRegistrationSegment(raw);
            if (!seg) {
                return NextResponse.json(
                    { error: "Segmento inválido" },
                    { status: 400 }
                );
            }
            updateData.registrationSegment = seg;
        }
    }

    updateData.updatedAt = new Date();

    const user = await prisma.user.update({
        where: { id },
        data: updateData,
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            subscribed: true,
            emailVerified: true,
            profileOk: true,
            registrationSegment: true,
            createdAt: true,
        },
    });

    return NextResponse.json({ user });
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

    const user = await prisma.user.findUnique({
        where: { id },
        select: {
            id: true,
            email: true,
            role: true,
            CompanyProfile: {
                select: {
                    id: true,
                },
            },
        },
    });

    if (!user) {
        return NextResponse.json(
            { error: "Usuario no encontrado" },
            { status: 404 }
        );
    }

    if (user.role === "ADMIN") {
        return NextResponse.json(
            { error: "No se puede eliminar un usuario administrador" },
            { status: 400 }
        );
    }

    // Eliminar relaciones en orden
    if (user.CompanyProfile) {
        // Eliminar AvailabilitySlots primero
        const vendorOfferings = await prisma.vendorOffering.findMany({
            where: { profileId: user.CompanyProfile.id },
            select: { id: true },
        });

        for (const offering of vendorOfferings) {
            await prisma.availabilitySlot.deleteMany({
                where: { vendorId: offering.id },
            });
        }

        // Eliminar VendorOfferings
        await prisma.vendorOffering.deleteMany({
            where: { profileId: user.CompanyProfile.id },
        });

        // Eliminar CompanyProfile
        await prisma.companyProfile.delete({
            where: { id: user.CompanyProfile.id },
        });
    }

    // Eliminar Responses y ResponseTops
    const responses = await prisma.response.findMany({
        where: { userId: id },
        select: { id: true },
    });

    for (const response of responses) {
        await prisma.responseTop.deleteMany({
            where: { responseId: response.id },
        });
    }

    await prisma.response.deleteMany({
        where: { userId: id },
    });

    // Finalmente eliminar el usuario
    await prisma.user.delete({
        where: { id },
    });

    return NextResponse.json({ ok: true, email: user.email });
}

