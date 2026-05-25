import { prisma } from "@/lib/clients/prisma";
import Link from "next/link";
import EventsList from "@/components/admin/EventsList";

export default async function EventosPage() {
    const events = await prisma.event.findMany({
        where: { isArchived: false },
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

    const activeEvent = events.find((e) => e.isActive);

    return (
        <div className="px-4 sm:px-0">
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        Gestión de Eventos
                    </h1>
                    <p className="mt-2 text-sm text-gray-600">
                        Crea y administra eventos de matchmaking
                    </p>
                </div>
                <Link
                    href="/admin/eventos/nuevo"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                >
                    + Crear Evento
                </Link>
            </div>

            {activeEvent && (
                <div className="mb-8 bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-200 rounded-lg p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center space-x-3">
                                <span className="text-2xl">🎯</span>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">
                                        Evento Activo: {activeEvent.name}
                                    </h2>
                                    <p className="text-sm text-gray-600 mt-1">
                                        {activeEvent.location} •{" "}
                                        {new Date(activeEvent.startDate).toLocaleDateString("es-MX")} -{" "}
                                        {new Date(activeEvent.endDate).toLocaleDateString("es-MX")}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-sm text-gray-500">Usuarios registrados</div>
                            <div className="text-3xl font-bold text-green-600">
                                {activeEvent._count.Users}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <EventsList initialEvents={events} />
                </div>
            </div>
        </div>
    );
}

