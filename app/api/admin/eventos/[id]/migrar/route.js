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

    const { id } = await params; // Target event ID
    const body = await req.json();
    const { sourceEventId, includeUsers, includeOfferings } = body;

    if (!sourceEventId) {
        return NextResponse.json(
            { error: "sourceEventId es requerido" },
            { status: 400 }
        );
    }

    const targetEvent = await prisma.event.findUnique({ where: { id } });
    const sourceEvent = await prisma.event.findUnique({
        where: { id: sourceEventId },
    });

    if (!targetEvent || !sourceEvent) {
        return NextResponse.json(
            { error: "Evento no encontrado" },
            { status: 404 }
        );
    }

    const results = {
        usersMigrated: 0,
        offeringsCopied: 0,
    };

    try {
        // Migrate users if requested
        if (includeUsers) {
            const usersUpdate = await prisma.user.updateMany({
                where: { eventId: sourceEventId },
                data: { eventId: id },
            });
            results.usersMigrated = usersUpdate.count;
        }

        // Copy vendor offerings if requested
        if (includeOfferings) {
            const sourceOfferings = await prisma.vendorOffering.findMany({
                where: { eventId: sourceEventId },
                include: {
                    CompanyProfile: true,
                },
            });

            for (const offering of sourceOfferings) {
                // Check if user is in target event
                const user = await prisma.user.findUnique({
                    where: { id: offering.CompanyProfile.userId },
                });

                if (user && user.eventId === id) {
                    // User is in target event, check if offering already exists
                    const existing = await prisma.vendorOffering.findFirst({
                        where: {
                            eventId: id,
                            profileId: offering.profileId,
                            catalogTag: offering.catalogTag,
                        },
                    });

                    if (!existing) {
                        await prisma.vendorOffering.create({
                            data: {
                                id: crypto.randomUUID(),
                                eventId: id,
                                profileId: offering.profileId,
                                catalogTag: offering.catalogTag,
                                contactName: offering.contactName,
                                contactEmail: offering.contactEmail,
                                contactPhone: offering.contactPhone,
                                notes: offering.notes,
                            },
                        });
                        results.offeringsCopied++;
                    }
                }
            }
        }

        return NextResponse.json({
            success: true,
            message: `Migración completada: ${results.usersMigrated} usuarios, ${results.offeringsCopied} ofertas copiadas`,
            results,
        });
    } catch (error) {
        console.error("Migration error:", error);
        return NextResponse.json(
            { error: "Error en la migración" },
            { status: 500 }
        );
    }
}

