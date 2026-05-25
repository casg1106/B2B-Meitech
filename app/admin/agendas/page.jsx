import { prisma } from "@/lib/clients/prisma";
import { getActiveEventId } from "@/lib/events/eventHelpers";
import AgendasList from "@/components/admin/AgendasList";

export default async function AgendasPage() {
    const eventId = await getActiveEventId();

    if (!eventId) {
        return (
            <div className="px-4 sm:px-0">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">
                        Agendas de Proveedores
                    </h1>
                </div>
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                    <p className="text-yellow-700">
                        No hay un evento activo. Activa un evento primero.
                    </p>
                </div>
            </div>
        );
    }

    // Get all providers with their offerings, slots, and appointments
    const providers = await prisma.companyProfile.findMany({
        where: {
            User: {
                role: { in: ["EXTERNAL_VENDOR", "EXHIBITOR"] },
                profileOk: true,
            },
        },
        include: {
            User: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    subscribed: true,
                },
            },
            VendorOffering: {
                where: { eventId },
                include: {
                    AvailabilitySlot: {
                        orderBy: { startsAt: "asc" },
                        include: {
                            Appointment: true,
                        },
                    },
                },
            },
        },
        orderBy: { companyName: "asc" },
    });

    // Calculate stats for each provider
    const providersWithStats = providers.map((provider) => {
        let totalSlots = 0;
        let bookedSlots = 0;
        let appointments = [];
        let slots = [];

        provider.VendorOffering.forEach((offering) => {
            offering.AvailabilitySlot.forEach((slot) => {
                totalSlots++;
                const isBooked = slot.booked > 0;
                if (isBooked) bookedSlots++;
                
                // Add slot to the slots array
                slots.push({
                    id: slot.id,
                    startsAt: slot.startsAt.toISOString(),
                    endsAt: slot.endsAt.toISOString(),
                    capacity: slot.capacity,
                    booked: slot.booked,
                    isBooked,
                    catalogTag: offering.catalogTag,
                });
                
                slot.Appointment.forEach((apt) => {
                    appointments.push({
                        id: apt.id,
                        slotId: slot.id,
                        buyerEmail: apt.buyerEmail,
                        buyerName: apt.buyerName,
                        tableNumber: apt.tableNumber,
                        note: apt.note,
                        createdAt: apt.createdAt.toISOString(),
                        slotStartsAt: slot.startsAt.toISOString(),
                        slotEndsAt: slot.endsAt.toISOString(),
                        catalogTag: offering.catalogTag,
                    });
                });
            });
        });

        return {
            id: provider.id,
            companyName: provider.companyName,
            user: provider.User,
            details: provider.details ?? undefined,
            totalSlots,
            bookedSlots,
            availableSlots: totalSlots - bookedSlots,
            slots: slots.sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt)),
            appointments: appointments.sort(
                (a, b) => new Date(a.slotStartsAt) - new Date(b.slotStartsAt)
            ),
        };
    });

    // Global stats
    const totalAppointments = providersWithStats.reduce(
        (sum, p) => sum + p.appointments.length,
        0
    );
    const totalSlots = providersWithStats.reduce((sum, p) => sum + p.totalSlots, 0);
    const totalBooked = providersWithStats.reduce((sum, p) => sum + p.bookedSlots, 0);

    return (
        <div className="px-4 sm:px-0">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">
                    Agendas de Proveedores
                </h1>
                <p className="mt-2 text-sm text-gray-600">
                    Visualiza las citas agendadas y disponibilidad de todos los proveedores
                </p>
            </div>

            <AgendasList
                providers={providersWithStats}
                totalAppointments={totalAppointments}
                totalSlots={totalSlots}
                totalBooked={totalBooked}
            />
        </div>
    );
}

