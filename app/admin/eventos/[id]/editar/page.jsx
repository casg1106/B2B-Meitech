import { redirect } from "next/navigation";
import { prisma } from "@/lib/clients/prisma";
import EventEditForm from "@/components/admin/EventEditForm";

export default async function EditarEventoPage({ params }) {
    const { id } = await params;

    const event = await prisma.event.findUnique({
        where: { id },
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

    if (!event) {
        redirect("/admin/eventos");
    }

    return (
        <div className="px-4 sm:px-0">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">
                    Editar Evento
                </h1>
                <p className="mt-2 text-sm text-gray-600">
                    Modificar información del evento
                </p>
            </div>

            {event.isActive && (
                <div className="mb-6 bg-blue-50 border-l-4 border-blue-400 p-4">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg
                                className="h-5 w-5 text-blue-400"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                                    clipRule="evenodd"
                                />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-blue-700">
                                <strong>Evento Activo:</strong> Este es el evento activo actualmente.
                                Si cambias las fechas, los slots de disponibilidad se regenerarán automáticamente.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <EventEditForm event={event} />
                </div>
            </div>

            <div className="mt-6 bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
                        Estadísticas del Evento
                    </h3>
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
                        <div>
                            <dt className="text-sm font-medium text-gray-500">
                                Usuarios
                            </dt>
                            <dd className="mt-1 text-2xl font-semibold text-gray-900">
                                {event._count.Users}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">
                                Ofertas de Vendedores
                            </dt>
                            <dd className="mt-1 text-2xl font-semibold text-gray-900">
                                {event._count.VendorOfferings}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">
                                Respuestas
                            </dt>
                            <dd className="mt-1 text-2xl font-semibold text-gray-900">
                                {event._count.Responses}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-sm font-medium text-gray-500">
                                Citas Agendadas
                            </dt>
                            <dd className="mt-1 text-2xl font-semibold text-gray-900">
                                {event._count.Appointments}
                            </dd>
                        </div>
                    </dl>
                </div>
            </div>
        </div>
    );
}

