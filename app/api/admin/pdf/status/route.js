import { NextResponse } from "next/server";
import { requireAdminGuard } from "@/lib/auth/guard";
import { prisma } from "@/lib/clients/prisma";

export const runtime = "nodejs";

export async function GET() {
    const guard = await requireAdminGuard();
    if (!guard.ok) {
        return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    // Usuarios listos para PDF (perfil completo + suscripción si es EXTERNAL_VENDOR)
    const readyUsers = await prisma.user.findMany({
        where: {
            role: { in: ["EXHIBITOR", "EXTERNAL_VENDOR"] },
            profileOk: true,
            OR: [
                { role: "EXHIBITOR" },
                { role: "EXTERNAL_VENDOR", subscribed: true },
            ],
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            CompanyProfile: {
                select: { companyName: true },
            },
        },
        orderBy: { createdAt: "asc" },
    });

    // Proveedores externos suscritos pero sin perfil completo
    const pendingProfile = await prisma.user.findMany({
        where: {
            role: "EXTERNAL_VENDOR",
            subscribed: true,
            profileOk: false,
        },
        select: {
            id: true,
            name: true,
            email: true,
            createdAt: true,
        },
        orderBy: { createdAt: "desc" },
    });

    // Proveedores externos sin suscripción
    const pendingSubscription = await prisma.user.findMany({
        where: {
            role: "EXTERNAL_VENDOR",
            subscribed: false,
        },
        select: {
            id: true,
            name: true,
            email: true,
            createdAt: true,
        },
        orderBy: { createdAt: "desc" },
    });

    // Exhibidores sin perfil completo
    const exhibitorsPending = await prisma.user.findMany({
        where: {
            role: "EXHIBITOR",
            profileOk: false,
        },
        select: {
            id: true,
            name: true,
            email: true,
            createdAt: true,
        },
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
        ready: {
            count: readyUsers.length,
            users: readyUsers.map((u) => ({
                id: u.id,
                name: u.name,
                email: u.email,
                role: u.role,
                companyName: u.CompanyProfile?.companyName,
            })),
        },
        pendingProfile: {
            count: pendingProfile.length,
            users: pendingProfile,
            description: "Proveedores suscritos sin perfil de empresa",
        },
        pendingSubscription: {
            count: pendingSubscription.length,
            users: pendingSubscription,
            description: "Proveedores sin suscripción activa",
        },
        exhibitorsPending: {
            count: exhibitorsPending.length,
            users: exhibitorsPending,
            description: "Exhibidores sin perfil completo",
        },
    });
}

