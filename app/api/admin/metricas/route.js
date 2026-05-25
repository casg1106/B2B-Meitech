import { NextResponse } from "next/server";
import { requireAdminGuard } from "@/lib/auth/guard";
import { prisma } from "@/lib/clients/prisma";

export async function GET(req) {
    const guard = await requireAdminGuard();
    if (!guard.ok) {
        return NextResponse.json(
            { error: guard.error },
            { status: guard.status }
        );
    }

    const [
        totalUsers,
        buyers,
        exhibitors,
        externalVendors,
        admins,
        subscribedExhibitors,
        subscribedVendors,
        totalAppointments,
        recentUsers,
    ] = await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { role: "BUYER" } }),
        prisma.user.count({ where: { role: "EXHIBITOR" } }),
        prisma.user.count({ where: { role: "EXTERNAL_VENDOR" } }),
        prisma.user.count({ where: { role: "ADMIN" } }),
        prisma.user.count({
            where: { role: "EXHIBITOR", subscribed: true },
        }),
        prisma.user.count({
            where: { role: "EXTERNAL_VENDOR", subscribed: true },
        }),
        prisma.appointment.count(),
        prisma.user.findMany({
            take: 10,
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
            },
        }),
    ]);

    const totalProviders = exhibitors + externalVendors;
    const subscribedProviders = subscribedExhibitors + subscribedVendors;

    return NextResponse.json({
        totalUsers,
        usersByRole: {
            buyers,
            exhibitors,
            externalVendors,
            admins,
        },
        subscriptions: {
            exhibitors: subscribedExhibitors,
            externalVendors: subscribedVendors,
            total: subscribedProviders,
            totalProviders,
            percentage:
                totalProviders > 0
                    ? Math.round((subscribedProviders / totalProviders) * 100)
                    : 0,
        },
        appointments: {
            total: totalAppointments,
        },
        recentUsers,
    });
}

