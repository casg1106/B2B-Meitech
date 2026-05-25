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

    const { searchParams } = new URL(req.url);
    const includeArchived = searchParams.get("includeArchived") === "true";

    const where = includeArchived ? {} : { isArchived: false };

    const events = await prisma.event.findMany({
        where,
        orderBy: [
            { isActive: "desc" },
            { startDate: "desc" },
        ],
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

    return NextResponse.json({ events });
}

export async function POST(req) {
    const guard = await requireAdminGuard();
    if (!guard.ok) {
        return NextResponse.json(
            { error: guard.error },
            { status: guard.status }
        );
    }

    const body = await req.json();
    const { name, slug, startDate, endDate, location, description, userIds } = body;

    if (!name || !slug || !startDate || !endDate) {
        return NextResponse.json(
            { error: "Faltan campos requeridos" },
            { status: 400 }
        );
    }

    const existingSlug = await prisma.event.findUnique({
        where: { slug },
    });

    if (existingSlug) {
        return NextResponse.json(
            { error: "El slug ya existe" },
            { status: 409 }
        );
    }

    const eventId = crypto.randomUUID();

    const event = await prisma.event.create({
        data: {
            id: eventId,
            name,
            slug,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            location,
            description,
            isActive: false,
            isArchived: false,
        },
    });

    // Assign selected users to the new event
    if (userIds && userIds.length > 0) {
        await prisma.user.updateMany({
            where: {
                id: { in: userIds },
            },
            data: {
                eventId: eventId,
            },
        });
    }

    return NextResponse.json({ event });
}

