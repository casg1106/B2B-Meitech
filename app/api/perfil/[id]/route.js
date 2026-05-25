import { NextResponse } from "next/server";
import { prisma } from "@/lib/clients/prisma";
import { getActiveEventId } from "@/lib/events/eventHelpers";

export const runtime = "nodejs";

export async function GET(req, { params }) {
    const { id } = params;

    if (!id) {
        return NextResponse.json({ error: "Falta ID" }, { status: 400 });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { id },
            include: {
                CompanyProfile: true,
            },
        });

        if (!user || !user.CompanyProfile) {
            return NextResponse.json(
                { error: "Perfil no encontrado" },
                { status: 404 }
            );
        }

        // Get active event to filter offerings
        const eventId = await getActiveEventId();

        // Obtener VendorOfferings para servicios
        const offerings = await prisma.vendorOffering.findMany({
            where: {
                profileId: user.CompanyProfile.id,
                eventId: eventId || undefined,
            },
            select: { 
                id: true,
                catalogTag: true,
                contactName: true,
                contactEmail: true,
                contactPhone: true,
            },
        });

        const profile = user.CompanyProfile;
        const perfil = {
            id: user.id,
            email: user.email,
            role: user.role,
            empresa: profile.companyName,
            direccion: profile.address,
            cp: profile.postalCode,
            ciudad: profile.city,
            estado: profile.state,
            telefono: profile.phone,
            sector: profile.sector,
            productosServicios: offerings.map((o) => o.catalogTag),
            volumen: profile.volume,
            details: profile.details ?? undefined,
            offerings: offerings,
        };

        return NextResponse.json({ ok: true, perfil });
    } catch (e) {
        console.error(e);
        return NextResponse.json(
            { error: "Error interno" },
            { status: 500 }
        );
    }
}

