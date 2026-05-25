import { prisma } from "@/lib/clients/prisma";
import { redirect } from "next/navigation";
import MigrationForm from "@/components/admin/MigrationForm";

export default async function MigrarEventoPage({ params }) {
    const { id } = await params;

    const [targetEvent, otherEvents] = await Promise.all([
        prisma.event.findUnique({
            where: { id },
            include: {
                _count: {
                    select: {
                        Users: true,
                        VendorOfferings: true,
                    },
                },
            },
        }),
        prisma.event.findMany({
            where: {
                id: { not: id },
                isArchived: false,
            },
            orderBy: { startDate: "desc" },
            include: {
                _count: {
                    select: {
                        Users: true,
                        VendorOfferings: true,
                    },
                },
            },
        }),
    ]);

    if (!targetEvent) {
        redirect("/admin/eventos");
    }

    return (
        <div className="px-4 sm:px-0">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">
                    Migrar Datos a: {targetEvent.name}
                </h1>
                <p className="mt-2 text-sm text-gray-600">
                    Copia usuarios y/o ofertas de vendedores desde otro evento
                </p>
            </div>

            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
                <div className="flex">
                    <div className="flex-shrink-0">
                        <svg
                            className="h-5 w-5 text-yellow-400"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                        >
                            <path
                                fillRule="evenodd"
                                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                clipRule="evenodd"
                            />
                        </svg>
                    </div>
                    <div className="ml-3">
                        <p className="text-sm text-yellow-700">
                            <strong>Importante:</strong> Migrar usuarios moverá TODOS los usuarios del evento origen al destino. 
                            Las ofertas de vendedores se copiarán (no se mueven).
                        </p>
                    </div>
                </div>
            </div>

            <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <MigrationForm
                        targetEvent={targetEvent}
                        sourceEvents={otherEvents}
                    />
                </div>
            </div>
        </div>
    );
}

