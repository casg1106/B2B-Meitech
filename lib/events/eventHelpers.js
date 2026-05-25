import { prisma } from "@/lib/clients/prisma";

export async function getActiveEvent() {
    try {
        const event = await prisma.event.findFirst({
            where: { isActive: true, isArchived: false },
            select: {
                id: true,
                name: true,
                slug: true,
                startDate: true,
                endDate: true,
                location: true,
                description: true,
            },
        });

        return event;
    } catch (error) {
        // Avoid breaking static prerender (e.g. /_not-found) if DB is temporarily unreachable.
        console.warn("[eventHelpers] getActiveEvent fallback to null:", error?.code || error?.name || "unknown_error");
        return null;
    }
}

export async function getActiveEventId() {
    const event = await getActiveEvent();
    return event?.id || null;
}

export async function ensureActiveEvent() {
    const event = await getActiveEvent();
    if (!event) {
        throw new Error("No hay un evento activo configurado");
    }
    return event;
}

export async function getAllEvents(includeArchived = false) {
    const where = includeArchived ? {} : { isArchived: false };
    
    return await prisma.event.findMany({
        where,
        orderBy: [
            { isActive: "desc" },
            { startDate: "desc" },
        ],
    });
}

